# Hintro System Diagrams

This document contains the core architectural diagrams for the Hintro Meeting Intelligence Service.

## Entity-Relationship (ER) Diagram

This diagram represents the database schema modeled using Prisma.

```mermaid
erDiagram
    User {
        String id PK
        String email UK
        String passwordHash
        DateTime createdAt
        DateTime updatedAt
    }
    Meeting {
        String id PK
        String userId FK
        String title
        Json participants
        Json transcript
        DateTime meetingDate
        DateTime createdAt
    }
    Analysis {
        String id PK
        String meetingId FK "UK"
        Json summary
        Json decisions
        Json followUps
        DateTime createdAt
    }
    ActionItem {
        String id PK
        String meetingId FK
        String analysisId FK
        String task
        String assignee
        ActionItemStatus status
        DateTime dueDate
        DateTime createdAt
    }
    Citation {
        String id PK
        String analysisId FK
        String insightType
        String insightRefId
        String timestamp
        String speaker
    }
    ReminderHistory {
        String id PK
        String actionItemId FK
        String channel
        String status
        DateTime sentAt
    }

    User ||--o{ Meeting : "has"
    Meeting ||--o| Analysis : "analyzed into"
    Meeting ||--o{ ActionItem : "generates"
    Analysis ||--o{ ActionItem : "contains"
    Analysis ||--o{ Citation : "supported by"
    ActionItem ||--o{ ReminderHistory : "has reminders"
```

## Class Diagram

This diagram outlines the core services, controllers, and integrations in the backend application.

```mermaid
classDiagram
    class Server {
        +start()
    }
    class MeetingController {
        +createMeeting(req, res)
        +listMeetings(req, res)
        +getMeeting(req, res)
        +analyzeMeeting(req, res)
    }
    class MeetingService {
        +create(data)
        +findAll()
        +findById(id)
        +analyze(id)
    }
    class AnalysisService {
        +saveAnalysis(meetingId, data)
        +validateCitations(transcript, citations)
    }
    class ActionItemController {
        +create(req, res)
        +list(req, res)
        +updateStatus(req, res)
        +listOverdue(req, res)
    }
    class ActionItemService {
        +create(data)
        +updateStatus(id, status)
        +findOverdue()
    }
    class SchedulerService {
        +runCronJob()
        +processOverdueReminders()
    }
    class SlackIntegration {
        +sendReminder(actionItem)
    }
    class GeminiService {
        +analyzeTranscript(transcript)
    }
    class PrismaClient {
        +Meeting
        +User
        +Analysis
        +ActionItem
        +Citation
        +ReminderHistory
    }

    Server --> MeetingController
    Server --> ActionItemController
    Server --> SchedulerService

    MeetingController --> MeetingService
    ActionItemController --> ActionItemService

    MeetingService --> GeminiService : Uses
    MeetingService --> AnalysisService : Uses
    MeetingService --> PrismaClient : Uses

    AnalysisService --> PrismaClient : Uses
    ActionItemService --> PrismaClient : Uses

    SchedulerService --> ActionItemService : Uses
    SchedulerService --> SlackIntegration : Uses
```

## Sequence Diagram: Meeting AI Analysis

This sequence diagram illustrates the flow when a user requests an AI analysis of a meeting transcript.

```mermaid
sequenceDiagram
    participant Client
    participant MeetingController
    participant MeetingService
    participant GeminiService
    participant Database

    Client->>MeetingController: POST /api/meetings/:id/analyze
    MeetingController->>MeetingService: analyze(id)
    MeetingService->>Database: Fetch Meeting & Transcript
    Database-->>MeetingService: meeting details
    MeetingService->>GeminiService: analyzeTranscript(transcript)
    GeminiService->>Gemini API: Send prompt with transcript
    Gemini API-->>GeminiService: Return JSON (summary, decisions, citations)
    GeminiService-->>MeetingService: analysisResult
    MeetingService->>MeetingService: validateCitations()
    MeetingService->>Database: Save Analysis, Citations & ActionItems
    Database-->>MeetingService: Saved successfully
    MeetingService-->>MeetingController: Return analysis details
    MeetingController-->>Client: 200 OK (analysis)
```
