# Class Diagram

This diagram outlines the core backend architecture including controllers, services, and external integrations.

```mermaid
classDiagram
    class Server {
        +start()
    }
    class AuthController {
        +register(req, res)
        +login(req, res)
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
    }
    class AnalysisService {
        +analyze(meetingId, userId)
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
        +findAll()
        +findOverdue()
    }
    class SchedulerService {
        +start()
        +processOverdueItems()
    }
    class NotificationService {
        +send(payload)
        +recordHistory(id, status, message)
    }
    class SlackIntegration {
        +send(payload)
    }
    class GeminiService {
        +analyzeTranscript(transcript)
    }

    Server --> AuthController
    Server --> MeetingController
    Server --> ActionItemController
    Server --> SchedulerService

    MeetingController --> MeetingService
    MeetingController --> AnalysisService

    ActionItemController --> ActionItemService

    AnalysisService --> GeminiService : Uses
    AnalysisService --> PrismaClient : Uses
    MeetingService --> PrismaClient : Uses
    ActionItemService --> PrismaClient : Uses

    SchedulerService --> ActionItemService : Uses
    SchedulerService --> NotificationService : Uses

    NotificationService --> SlackIntegration : Uses
    NotificationService --> PrismaClient : Uses
```
