# AI Approach — Prompt Design & Hallucination Prevention

This document details the AI analysis pipeline, prompt engineering strategy, and multi-layer hallucination prevention system.

---

## Overview

The AI analysis pipeline transforms meeting transcripts into structured intelligence:
- **Summary** with key points
- **Decisions** made during the meeting
- **Action Items** with assignees and due dates
- **Follow-ups** for future meetings

Each insight is grounded with **citations** — references to specific transcript timestamps and speakers.

---

## Prompt Design

### System Instruction

The prompt opens with a strict role definition:

> "You are a professional meeting analyst. Analyze ONLY the transcript below."

### Anti-Hallucination Rules (Embedded in Prompt)

Five critical rules are explicitly stated:

1. **No invention**: "Do NOT invent any attendees, decisions, action items, or topics not explicitly stated in the transcript"
2. **Mandatory citations**: "For EVERY insight, you MUST include at least one citation with the EXACT timestamp"
3. **Timestamp validation**: "Only use timestamps that actually appear in the transcript"
4. **Speaker validation**: "Only attribute statements to speakers who actually appear"
5. **Omission over guessing**: "If you are unsure about something, omit it rather than guess"

### Structured Output

The prompt specifies an exact JSON schema for the response, ensuring consistent parsing:

```json
{
  "summary": { "overview": "...", "keyPoints": [{ "point": "...", "citations": [...] }] },
  "decisions": [{ "decision": "...", "citations": [...] }],
  "actionItems": [{ "task": "...", "assignee": "...", "dueDate": "...", "citations": [...] }],
  "followUps": [{ "topic": "...", "citations": [...] }]
}
```

### Model Configuration

- **Model**: Gemini 2.0 Flash — fast inference, good at structured output
- **Temperature**: 0.2 — low randomness for factual analysis
- **Output format**: `application/json` — enforced JSON mode
- **No system prompt**: Instructions embedded directly in the user prompt for simplicity

---

## Citation Validation (Post-Generation)

Even with strong prompts, LLMs can hallucinate timestamps or speakers. The **post-generation validation** layer catches these:

### Step 1: Extract Valid Data

```typescript
const validTimestamps = new Set(transcript.map(t => t.timestamp));
const validSpeakers = new Set(transcript.map(t => t.speaker));
```

### Step 2: Filter Citations

Every citation is checked against the actual transcript:
- `citation.timestamp` must exist in the transcript
- `citation.speaker` must exist in the transcript
- Both must pass for the citation to be kept

### Step 3: Remove Invalid Items

Items (key points, decisions, action items, follow-ups) with **zero valid citations** are removed entirely. This is the strictest approach — an insight with no grounding in the transcript is treated as a hallucination.

### Step 4: Audit Logging

Removed items are logged with counts:
```
WARN: Removed items with invalid citations (hallucination guard)
  { keyPoints: 0, decisions: 1, actionItems: 0, followUps: 0 }
```

---

## Defense-in-Depth Summary

| Layer | Mechanism | Purpose |
|---|---|---|
| **Prompt** | Explicit anti-hallucination rules | Instruct the model to stay grounded |
| **Model config** | Low temperature (0.2) | Reduce randomness |
| **Output format** | JSON mode enforced | Prevent free-form responses |
| **Post-processing** | Citation timestamp validation | Catch fabricated references |
| **Post-processing** | Citation speaker validation | Catch invented speakers |
| **Post-processing** | Zero-citation removal | Strip ungrounded insights |
| **Database** | Transaction with citations | Ensure atomicity of validated data |

---

## Limitations & Future Improvements

1. **Semantic validation**: Currently only checks timestamp/speaker existence. Could also verify that the cited transcript text actually supports the insight.
2. **Confidence scoring**: Add a confidence field to each insight based on citation density.
3. **Re-analysis**: Allow deleting an existing analysis and re-running with improved prompts.
4. **Multi-model**: Fall back to a different LLM provider if Gemini fails.
5. **Batch processing**: Chunk very long transcripts to stay within context limits.
