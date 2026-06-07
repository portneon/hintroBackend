# Testing Guide

## Manual Testing Flow

### 1. Health Check
```bash
curl http://localhost:3000/health
# Expected: { "status": "UP", "timestamp": "..." }
```

### 2. Register User
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
# Expected: 201 { "success": true, "data": { "userId": "..." } }
```

### 3. Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "test@example.com", "password": "password123"}'
# Expected: 200 { "success": true, "data": { "token": "...", "userId": "..." } }
```

### 4. Create Meeting
```bash
TOKEN="<your-jwt-token>"
curl -X POST http://localhost:3000/api/meetings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Sprint Planning",
    "participants": ["Alice", "Bob", "Carol"],
    "meetingDate": "2025-01-15T10:00:00Z",
    "transcript": [
      {"timestamp": "00:00:15", "speaker": "Alice", "text": "Let us start with the sprint goals."},
      {"timestamp": "00:01:30", "speaker": "Bob", "text": "I think we should focus on the auth module."},
      {"timestamp": "00:02:45", "speaker": "Carol", "text": "I agree. I can take the login page by Friday."},
      {"timestamp": "00:04:00", "speaker": "Alice", "text": "Great. Bob, can you handle the API endpoints?"},
      {"timestamp": "00:04:30", "speaker": "Bob", "text": "Yes, I will have them done by next Wednesday."},
      {"timestamp": "00:05:15", "speaker": "Alice", "text": "Perfect. Let us also schedule a follow-up next week to check progress."}
    ]
  }'
# Expected: 201 with meeting data
```

### 5. Analyze Meeting
```bash
MEETING_ID="<meeting-id-from-step-4>"
curl -X POST http://localhost:3000/api/meetings/$MEETING_ID/analyze \
  -H "Authorization: Bearer $TOKEN"
# Expected: 200 with analysis, citations, and auto-created action items
```

### 6. List Action Items
```bash
curl http://localhost:3000/api/action-items \
  -H "Authorization: Bearer $TOKEN"
# Expected: 200 with paginated action items
```

### 7. Update Status
```bash
ACTION_ITEM_ID="<action-item-id>"
curl -X PATCH http://localhost:3000/api/action-items/$ACTION_ITEM_ID/status \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"status": "IN_PROGRESS"}'
# Expected: 200 with updated action item
```

### 8. Check Overdue Items
```bash
curl http://localhost:3000/api/action-items/overdue \
  -H "Authorization: Bearer $TOKEN"
# Expected: 200 with list of overdue items (items where dueDate < now and status != COMPLETED)
```

## Error Path Testing

### Missing JWT
```bash
curl http://localhost:3000/api/meetings
# Expected: 401 { "error": { "code": "UNAUTHORIZED", "message": "..." } }
```

### Invalid Request Body
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email": "not-an-email"}'
# Expected: 400 { "error": { "code": "VALIDATION_ERROR", "details": [...] } }
```

### Non-existent Resource
```bash
curl http://localhost:3000/api/meetings/nonexistent-id \
  -H "Authorization: Bearer $TOKEN"
# Expected: 404 { "error": { "code": "NOT_FOUND" } }
```

### Duplicate Analysis
```bash
# Try analyzing the same meeting twice
curl -X POST http://localhost:3000/api/meetings/$MEETING_ID/analyze \
  -H "Authorization: Bearer $TOKEN"
# Expected: 409 { "error": { "code": "CONFLICT" } }
```

## Edge Cases

| Scenario | Expected Behavior |
|---|---|
| Empty transcript | 400 Validation error |
| Very long transcript | Should work (10MB body limit) |
| Expired JWT | 401 Unauthorized |
| Meeting owned by another user | 404 Not Found (not 403, to prevent enumeration) |
| Invalid status enum | 400 Validation error |
| Action item without dueDate | Overdue endpoint ignores it (null dueDate ≠ overdue) |
| OVERDUE status in PATCH body | 400 — only PENDING, IN_PROGRESS, COMPLETED are valid |
