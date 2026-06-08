# Sequence Diagram: Meeting AI Analysis

This sequence diagram illustrates the flow when a user requests an AI analysis of a meeting transcript.

```mermaid
sequenceDiagram
    participant Client
    participant MeetingController
    participant AnalysisService
    participant GeminiService
    participant Database

    Client->>MeetingController: POST /api/meetings/:id/analyze
    MeetingController->>AnalysisService: analyze(meetingId, userId)
    AnalysisService->>Database: Fetch Meeting & Transcript
    Database-->>AnalysisService: meeting details
    AnalysisService->>GeminiService: analyzeTranscript(transcript)
    GeminiService->>Gemini API: Send prompt with transcript
    Gemini API-->>GeminiService: Return JSON (summary, decisions, followups, citations)
    GeminiService-->>AnalysisService: raw analysisResult
    AnalysisService->>AnalysisService: validateCitations()
    AnalysisService->>Database: Save Analysis, Citations & ActionItems
    Database-->>AnalysisService: Saved successfully
    AnalysisService-->>MeetingController: Return full analysis
    MeetingController-->>Client: 200 OK (analysis)
```
