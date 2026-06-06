import prisma from '../../config/database.js';
import { geminiModel } from '../../config/llm.js';
import { NotFoundError, ConflictError, AppError } from '../../errors/index.js';
import { logger } from '../../utils/logger.js';
import type { TranscriptLine } from '../../dto/meeting.dto.js';

type TransactionClient = Omit<typeof prisma, '$connect' | '$disconnect' | '$on' | '$transaction' | '$use' | '$extends'>;

/**
 * The JSON schema we instruct the LLM to follow.
 */
interface LLMAnalysisOutput {
  summary: {
    overview: string;
    keyPoints: Array<{
      point: string;
      citations: Array<{ timestamp: string; speaker: string }>;
    }>;
  };
  decisions: Array<{
    decision: string;
    citations: Array<{ timestamp: string; speaker: string }>;
  }>;
  actionItems: Array<{
    task: string;
    assignee: string;
    dueDate?: string;
    citations: Array<{ timestamp: string; speaker: string }>;
  }>;
  followUps: Array<{
    topic: string;
    citations: Array<{ timestamp: string; speaker: string }>;
  }>;
}

export class AnalysisService {
  /**
   * Analyze a meeting transcript using LLM.
   *
   * Flow:
   * 1. Load meeting + transcript
   * 2. Build grounded prompt
   * 3. Call Gemini with JSON mode
   * 4. Validate citations against actual transcript
   * 5. Persist analysis, citations, and auto-create action items
   */
  async analyze(meetingId: string, userId: string) {
    // 1. Load meeting
    const meeting = await prisma.meeting.findUnique({
      where: { id: meetingId },
    });

    if (!meeting || meeting.userId !== userId) {
      throw new NotFoundError('Meeting not found');
    }

    // Check if analysis already exists
    const existingAnalysis = await prisma.analysis.findUnique({
      where: { meetingId },
    });

    if (existingAnalysis) {
      throw new ConflictError('Analysis already exists for this meeting. Delete it first to re-analyze.');
    }

    const transcript = meeting.transcript as unknown as TranscriptLine[];

    // 2. Build prompt
    const prompt = this.buildPrompt(transcript);

    // 3. Call LLM
    let llmOutput: LLMAnalysisOutput;
    try {
      const result = await geminiModel.generateContent(prompt);
      const responseText = result.response.text();
      llmOutput = JSON.parse(responseText) as LLMAnalysisOutput;
    } catch (err: any) {
      logger.error('LLM call failed', { error: err.message, meetingId });
      throw new AppError('AI analysis failed — please try again later', 502, 'LLM_ERROR');
    }

    // 4. Validate citations
    const validTimestamps = new Set(transcript.map((t) => t.timestamp));
    const validSpeakers = new Set(transcript.map((t) => t.speaker));
    const validated = this.validateAndFilter(llmOutput, validTimestamps, validSpeakers);

    // 5. Persist everything in a transaction
    const analysis = await prisma.$transaction(async (tx: TransactionClient) => {
      // Create analysis
      const analysisRecord = await tx.analysis.create({
        data: {
          meetingId,
          summary: validated.summary as any,
          decisions: validated.decisions as any,
          followUps: validated.followUps as any,
        },
      });

      // Create citations
      const citationData = this.extractCitations(validated, analysisRecord.id);
      if (citationData.length > 0) {
        await tx.citation.createMany({ data: citationData });
      }

      // Auto-create action items from LLM output
      if (validated.actionItems.length > 0) {
        await tx.actionItem.createMany({
          data: validated.actionItems.map((item) => ({
            meetingId,
            analysisId: analysisRecord.id,
            task: item.task,
            assignee: item.assignee,
            dueDate: item.dueDate ? new Date(item.dueDate) : null,
            status: 'PENDING' as const,
          })),
        });
      }

      // Return with relations
      return tx.analysis.findUnique({
        where: { id: analysisRecord.id },
        include: {
          citations: true,
          actionItems: true,
        },
      });
    });

    logger.info(`Analysis completed for meeting ${meetingId}`, {
      citationsCount: analysis?.citations.length,
      actionItemsCount: analysis?.actionItems.length,
    });

    return analysis;
  }

  /**
   * Build a grounded prompt with strict instructions to prevent hallucination.
   */
  private buildPrompt(transcript: TranscriptLine[]): string {
    const transcriptText = transcript
      .map((t) => `[${t.timestamp}] ${t.speaker}: ${t.text}`)
      .join('\n');

    return `You are a professional meeting analyst. Analyze ONLY the transcript below.

CRITICAL RULES:
1. Do NOT invent any attendees, decisions, action items, or topics not explicitly stated in the transcript.
2. For EVERY insight (key point, decision, action item, follow-up), you MUST include at least one citation with the EXACT timestamp from the transcript.
3. Only use timestamps that actually appear in the transcript below.
4. Only attribute statements to speakers who actually appear in the transcript.
5. If you are unsure about something, omit it rather than guess.

TRANSCRIPT:
${transcriptText}

Respond with a JSON object matching this exact structure:
{
  "summary": {
    "overview": "A 2-3 sentence overview of the meeting",
    "keyPoints": [
      {
        "point": "Key point description",
        "citations": [{ "timestamp": "exact timestamp from transcript", "speaker": "speaker name" }]
      }
    ]
  },
  "decisions": [
    {
      "decision": "Decision description",
      "citations": [{ "timestamp": "exact timestamp from transcript", "speaker": "speaker name" }]
    }
  ],
  "actionItems": [
    {
      "task": "Task description",
      "assignee": "Person assigned (must be from transcript)",
      "dueDate": "ISO date if mentioned, null otherwise",
      "citations": [{ "timestamp": "exact timestamp from transcript", "speaker": "speaker name" }]
    }
  ],
  "followUps": [
    {
      "topic": "Follow-up topic",
      "citations": [{ "timestamp": "exact timestamp from transcript", "speaker": "speaker name" }]
    }
  ]
}`;
  }

  /**
   * Validate citations against actual transcript.
   * Remove items with no valid citations (hallucination guard).
   */
  private validateAndFilter(
    output: LLMAnalysisOutput,
    validTimestamps: Set<string>,
    validSpeakers: Set<string>,
  ): LLMAnalysisOutput {
    const filterCitations = (citations: Array<{ timestamp: string; speaker: string }>) =>
      citations.filter((c) => validTimestamps.has(c.timestamp) && validSpeakers.has(c.speaker));

    // Filter key points — keep only those with at least one valid citation
    const keyPoints = output.summary.keyPoints
      .map((kp) => ({ ...kp, citations: filterCitations(kp.citations) }))
      .filter((kp) => kp.citations.length > 0);

    const decisions = output.decisions
      .map((d) => ({ ...d, citations: filterCitations(d.citations) }))
      .filter((d) => d.citations.length > 0);

    const actionItems = output.actionItems
      .map((ai) => ({ ...ai, citations: filterCitations(ai.citations) }))
      .filter((ai) => ai.citations.length > 0);

    const followUps = output.followUps
      .map((fu) => ({ ...fu, citations: filterCitations(fu.citations) }))
      .filter((fu) => fu.citations.length > 0);

    const removed = {
      keyPoints: output.summary.keyPoints.length - keyPoints.length,
      decisions: output.decisions.length - decisions.length,
      actionItems: output.actionItems.length - actionItems.length,
      followUps: output.followUps.length - followUps.length,
    };

    if (Object.values(removed).some((v) => v > 0)) {
      logger.warn('Removed items with invalid citations (hallucination guard)', removed);
    }

    return {
      summary: { overview: output.summary.overview, keyPoints },
      decisions,
      actionItems,
      followUps,
    };
  }

  /**
   * Extract all citations from the validated output into flat rows.
   */
  private extractCitations(
    output: LLMAnalysisOutput,
    analysisId: string,
  ): Array<{
    analysisId: string;
    insightType: string;
    insightRefId: string;
    timestamp: string;
    speaker: string;
  }> {
    const citations: Array<{
      analysisId: string;
      insightType: string;
      insightRefId: string;
      timestamp: string;
      speaker: string;
    }> = [];

    output.summary.keyPoints.forEach((kp, i) => {
      kp.citations.forEach((c) => {
        citations.push({
          analysisId,
          insightType: 'KEY_POINT',
          insightRefId: `kp-${i}`,
          timestamp: c.timestamp,
          speaker: c.speaker,
        });
      });
    });

    output.decisions.forEach((d, i) => {
      d.citations.forEach((c) => {
        citations.push({
          analysisId,
          insightType: 'DECISION',
          insightRefId: `dec-${i}`,
          timestamp: c.timestamp,
          speaker: c.speaker,
        });
      });
    });

    output.actionItems.forEach((ai, i) => {
      ai.citations.forEach((c) => {
        citations.push({
          analysisId,
          insightType: 'ACTION_ITEM',
          insightRefId: `ai-${i}`,
          timestamp: c.timestamp,
          speaker: c.speaker,
        });
      });
    });

    output.followUps.forEach((fu, i) => {
      fu.citations.forEach((c) => {
        citations.push({
          analysisId,
          insightType: 'FOLLOW_UP',
          insightRefId: `fu-${i}`,
          timestamp: c.timestamp,
          speaker: c.speaker,
        });
      });
    });

    return citations;
  }
}

export const analysisService = new AnalysisService();
