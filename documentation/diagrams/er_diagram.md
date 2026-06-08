# Entity-Relationship (ER) Diagram

This diagram represents the up-to-date database schema modeled using Prisma.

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
        String message
        DateTime sentAt
    }

    User ||--o{ Meeting : "has"
    Meeting ||--o| Analysis : "analyzed into"
    Meeting ||--o{ ActionItem : "generates"
    Analysis ||--o{ ActionItem : "contains"
    Analysis ||--o{ Citation : "supported by"
    ActionItem ||--o{ ReminderHistory : "has reminders"
```
