# HomeworkAI -- API Documentation

Base URL: `http://localhost:3001/api` (development) or `https://your-domain.com/api` (production)

All endpoints (except auth) require a valid JWT in the `Authorization` header:

```
Authorization: Bearer <access_token>
```

---

## Authentication

### POST /api/auth/google

Exchange a Google OAuth authorization code for JWT tokens.

**Request:**
```json
{
  "code": "4/0AY0e-g7...",
  "redirectUri": "http://localhost:3000/auth/callback"
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 900,
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "student@example.com",
    "name": "Jane Smith",
    "avatarUrl": "https://lh3.googleusercontent.com/...",
    "timezone": "America/New_York",
    "gradeLevel": 11,
    "school": "Lincoln High School"
  }
}
```

### POST /api/auth/refresh

Refresh an expired access token.

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "expiresIn": 900
}
```

### POST /api/auth/logout

Invalidate the current refresh token.

**Request:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIs..."
}
```

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

## Assignments

### GET /api/assignments

List all assignments for the authenticated user.

**Query Parameters:**
| Parameter | Type | Description |
|---|---|---|
| `status` | string | Filter by status: `PENDING`, `IN_PROGRESS`, `AI_GENERATING`, `REVIEW`, `SUBMITTED`, `GRADED`, `OVERDUE` |
| `type` | string | Filter by type: `ESSAY`, `MATH`, `SCIENCE`, `RESEARCH`, `CODE`, `READING`, `OTHER` |
| `source` | string | Filter by source: `GMAIL`, `DRIVE`, `CLASSROOM`, `MANUAL` |
| `courseId` | string | Filter by course ID |
| `dueBefore` | ISO 8601 | Assignments due before this date |
| `dueAfter` | ISO 8601 | Assignments due after this date |
| `sortBy` | string | Sort field: `dueDate`, `priority`, `createdAt`, `title` |
| `sortOrder` | string | `asc` or `desc` |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20, max: 100) |

**Response (200):**
```json
{
  "assignments": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440001",
      "title": "Essay on The Great Gatsby",
      "description": "Write a 5-page analytical essay...",
      "instructions": "Focus on the theme of the American Dream...",
      "type": "ESSAY",
      "source": "CLASSROOM",
      "sourceId": "classroom-12345",
      "sourceUrl": "https://classroom.google.com/...",
      "courseName": "AP English Literature",
      "courseId": "course-001",
      "dueDate": "2025-02-15T23:59:00.000Z",
      "estimatedTime": 180,
      "difficulty": 7,
      "priority": 8,
      "status": "PENDING",
      "aiMode": null,
      "tags": ["essay", "literature", "AP"],
      "attachments": [],
      "createdAt": "2025-02-01T10:00:00.000Z",
      "updatedAt": "2025-02-01T10:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

### GET /api/assignments/:id

Get a single assignment by ID.

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440001",
  "title": "Essay on The Great Gatsby",
  "description": "Write a 5-page analytical essay...",
  "instructions": "Focus on the theme of the American Dream...",
  "type": "ESSAY",
  "source": "CLASSROOM",
  "courseName": "AP English Literature",
  "dueDate": "2025-02-15T23:59:00.000Z",
  "estimatedTime": 180,
  "difficulty": 7,
  "priority": 8,
  "status": "PENDING",
  "tags": ["essay", "literature", "AP"],
  "attachments": [],
  "submissions": [],
  "grades": [],
  "feedbacks": [],
  "createdAt": "2025-02-01T10:00:00.000Z",
  "updatedAt": "2025-02-01T10:00:00.000Z"
}
```

### POST /api/assignments

Create a new assignment manually.

**Request:**
```json
{
  "title": "Calculus Problem Set 5",
  "description": "Complete problems 1-20 from Chapter 7",
  "type": "MATH",
  "courseName": "AP Calculus BC",
  "dueDate": "2025-02-20T23:59:00.000Z",
  "estimatedTime": 120,
  "difficulty": 6,
  "priority": 7,
  "tags": ["calculus", "integration"]
}
```

**Response (201):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440002",
  "title": "Calculus Problem Set 5",
  "status": "PENDING",
  "source": "MANUAL",
  "createdAt": "2025-02-10T14:30:00.000Z"
}
```

### PUT /api/assignments/:id

Update an existing assignment.

**Request:**
```json
{
  "status": "IN_PROGRESS",
  "priority": 9,
  "estimatedTime": 150
}
```

**Response (200):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440002",
  "title": "Calculus Problem Set 5",
  "status": "IN_PROGRESS",
  "priority": 9,
  "updatedAt": "2025-02-10T15:00:00.000Z"
}
```

### DELETE /api/assignments/:id

Delete an assignment. Only manually created assignments can be deleted.

**Response (200):**
```json
{
  "message": "Assignment deleted successfully"
}
```

---

## AI Generation

### POST /api/ai/generate

Generate AI content for an assignment.

**Request:**
```json
{
  "assignmentId": "550e8400-e29b-41d4-a716-446655440001",
  "mode": "DRAFT",
  "additionalContext": "I want to focus on symbolism and color imagery",
  "targetLength": 2000,
  "style": "academic"
}
```

**Response (200):**
```json
{
  "id": "gen-550e8400-e29b-41d4-a716-446655440010",
  "assignmentId": "550e8400-e29b-41d4-a716-446655440001",
  "mode": "DRAFT",
  "content": "## The Illusion of the American Dream in The Great Gatsby\n\nF. Scott Fitzgerald's *The Great Gatsby* presents...",
  "modelUsed": "claude-opus-4-6",
  "tokensUsed": 2847,
  "version": 1,
  "qualityScore": null,
  "originalityScore": null,
  "createdAt": "2025-02-10T16:00:00.000Z"
}
```

Modes:
- `TUTOR` -- Provides guided explanations, hints, and step-by-step help without giving the full answer.
- `DRAFT` -- Generates a starting draft that the student should revise and personalize.
- `FULL_SOLUTION` -- Generates a complete solution (use responsibly).

### GET /api/ai/versions/:assignmentId

Get all AI-generated versions for an assignment.

**Response (200):**
```json
{
  "versions": [
    {
      "id": "gen-550e8400-e29b-41d4-a716-446655440010",
      "version": 1,
      "mode": "DRAFT",
      "content": "## The Illusion of the American Dream...",
      "modelUsed": "claude-opus-4-6",
      "tokensUsed": 2847,
      "qualityScore": 82.5,
      "originalityScore": 71.3,
      "createdAt": "2025-02-10T16:00:00.000Z"
    },
    {
      "id": "gen-550e8400-e29b-41d4-a716-446655440011",
      "version": 2,
      "mode": "DRAFT",
      "content": "## Dreams and Disillusionment...",
      "modelUsed": "claude-opus-4-6",
      "tokensUsed": 3102,
      "qualityScore": 88.1,
      "originalityScore": 76.9,
      "createdAt": "2025-02-10T17:30:00.000Z"
    }
  ]
}
```

### POST /api/ai/score

Score AI-generated content for quality and originality.

**Request:**
```json
{
  "generationId": "gen-550e8400-e29b-41d4-a716-446655440010",
  "content": "## The Illusion of the American Dream..."
}
```

**Response (200):**
```json
{
  "generationId": "gen-550e8400-e29b-41d4-a716-446655440010",
  "qualityScore": 82.5,
  "originalityScore": 71.3,
  "feedback": {
    "strengths": [
      "Strong thesis statement",
      "Good use of textual evidence",
      "Logical paragraph structure"
    ],
    "improvements": [
      "Add more analysis of color symbolism",
      "Expand the conclusion section",
      "Include counterarguments"
    ],
    "readabilityLevel": "college",
    "estimatedGrade": "B+"
  }
}
```

---

## Submissions

### POST /api/submissions/submit

Submit completed work to a target platform.

**Request:**
```json
{
  "assignmentId": "550e8400-e29b-41d4-a716-446655440001",
  "content": "## The Illusion of the American Dream...",
  "target": "CLASSROOM",
  "aiGenerated": true,
  "aiMode": "DRAFT"
}
```

**Response (202):**
```json
{
  "submissionId": "sub-550e8400-e29b-41d4-a716-446655440020",
  "status": "UPLOADING",
  "target": "CLASSROOM",
  "message": "Submission is being uploaded to Google Classroom"
}
```

### GET /api/submissions/status/:submissionId

Check the status of a submission.

**Response (200):**
```json
{
  "id": "sub-550e8400-e29b-41d4-a716-446655440020",
  "assignmentId": "550e8400-e29b-41d4-a716-446655440001",
  "status": "SUBMITTED",
  "target": "CLASSROOM",
  "targetId": "classroom-submission-789",
  "version": 1,
  "aiGenerated": true,
  "aiMode": "DRAFT",
  "qualityScore": 82.5,
  "originalityScore": 71.3,
  "submittedAt": "2025-02-10T18:00:00.000Z",
  "createdAt": "2025-02-10T17:59:30.000Z"
}
```

---

## Analytics

### GET /api/analytics/trends

Get grade trends and performance analytics.

**Query Parameters:**
| Parameter | Type | Description |
|---|---|---|
| `period` | string | `week`, `month`, `semester`, `year` |
| `courseId` | string | Filter by course |

**Response (200):**
```json
{
  "overall": {
    "averageGrade": 87.3,
    "totalAssignments": 45,
    "completedAssignments": 38,
    "completionRate": 84.4,
    "gradeChange": 2.1
  },
  "byCourse": [
    {
      "courseId": "course-001",
      "courseName": "AP English Literature",
      "averageGrade": 91.2,
      "assignmentCount": 12,
      "trend": "improving"
    },
    {
      "courseId": "course-002",
      "courseName": "AP Calculus BC",
      "averageGrade": 83.7,
      "assignmentCount": 15,
      "trend": "stable"
    }
  ],
  "timeline": [
    {
      "date": "2025-01-06",
      "averageGrade": 85.0,
      "assignmentsCompleted": 3
    },
    {
      "date": "2025-01-13",
      "averageGrade": 87.5,
      "assignmentsCompleted": 4
    }
  ]
}
```

### GET /api/analytics/predictions

Get AI-powered grade predictions.

**Response (200):**
```json
{
  "predictions": [
    {
      "courseId": "course-001",
      "courseName": "AP English Literature",
      "currentGrade": 91.2,
      "predictedFinalGrade": 92.5,
      "confidence": 0.85,
      "factors": [
        "Consistent upward trend over last 4 weeks",
        "High completion rate (95%)",
        "Strong performance on essays"
      ],
      "recommendations": [
        "Maintain current study schedule",
        "Focus on analytical writing for final exam"
      ]
    }
  ]
}
```

---

## Sync

### POST /api/sync/trigger

Trigger a manual sync with Google Workspace services.

**Request:**
```json
{
  "services": ["classroom", "gmail", "drive", "calendar"]
}
```

**Response (202):**
```json
{
  "syncId": "sync-550e8400-e29b-41d4-a716-446655440030",
  "status": "IN_PROGRESS",
  "services": ["classroom", "gmail", "drive", "calendar"],
  "startedAt": "2025-02-10T19:00:00.000Z"
}
```

### GET /api/sync/status

Get the status of the most recent sync operation.

**Response (200):**
```json
{
  "syncId": "sync-550e8400-e29b-41d4-a716-446655440030",
  "status": "COMPLETED",
  "services": {
    "classroom": {
      "status": "SUCCESS",
      "newAssignments": 3,
      "updatedAssignments": 1,
      "newGrades": 2,
      "syncedAt": "2025-02-10T19:00:15.000Z"
    },
    "gmail": {
      "status": "SUCCESS",
      "emailsScanned": 25,
      "assignmentsFound": 1,
      "syncedAt": "2025-02-10T19:00:18.000Z"
    },
    "drive": {
      "status": "SUCCESS",
      "filesScanned": 10,
      "attachmentsLinked": 2,
      "syncedAt": "2025-02-10T19:00:20.000Z"
    },
    "calendar": {
      "status": "SUCCESS",
      "eventsCreated": 5,
      "eventsUpdated": 0,
      "syncedAt": "2025-02-10T19:00:22.000Z"
    }
  },
  "startedAt": "2025-02-10T19:00:00.000Z",
  "completedAt": "2025-02-10T19:00:22.000Z"
}
```

---

## Study Materials

### POST /api/study/flashcards

Generate flashcards from assignment content.

**Request:**
```json
{
  "assignmentId": "550e8400-e29b-41d4-a716-446655440001",
  "count": 15,
  "difficulty": "medium"
}
```

**Response (200):**
```json
{
  "id": "study-550e8400-e29b-41d4-a716-446655440040",
  "type": "flashcards",
  "title": "The Great Gatsby - Key Concepts",
  "cards": [
    {
      "front": "What does the green light at the end of Daisy's dock symbolize?",
      "back": "The green light symbolizes Gatsby's hopes and dreams for the future, particularly his desire to reunite with Daisy and achieve the American Dream."
    },
    {
      "front": "How does the Valley of Ashes function as a symbol?",
      "back": "The Valley of Ashes represents the moral and social decay resulting from the uninhibited pursuit of wealth. It symbolizes the plight of the poor who live among the dumping grounds of the wealthy."
    }
  ],
  "createdAt": "2025-02-10T20:00:00.000Z"
}
```

### POST /api/study/quiz

Generate a practice quiz from assignment content.

**Request:**
```json
{
  "assignmentId": "550e8400-e29b-41d4-a716-446655440001",
  "questionCount": 10,
  "questionTypes": ["multiple_choice", "short_answer", "true_false"]
}
```

**Response (200):**
```json
{
  "id": "study-550e8400-e29b-41d4-a716-446655440041",
  "type": "quiz",
  "title": "The Great Gatsby - Practice Quiz",
  "questions": [
    {
      "id": 1,
      "type": "multiple_choice",
      "question": "Who narrates The Great Gatsby?",
      "options": ["Jay Gatsby", "Nick Carraway", "Tom Buchanan", "Jordan Baker"],
      "correctAnswer": "Nick Carraway",
      "explanation": "Nick Carraway is the first-person narrator who moves to West Egg and becomes Gatsby's neighbor."
    },
    {
      "id": 2,
      "type": "true_false",
      "question": "Gatsby made his fortune through legitimate business ventures.",
      "correctAnswer": false,
      "explanation": "Gatsby accumulated his wealth through bootlegging and other illegal activities during Prohibition."
    },
    {
      "id": 3,
      "type": "short_answer",
      "question": "Describe the significance of the eyes of Doctor T.J. Eckleburg.",
      "sampleAnswer": "The eyes on the billboard in the Valley of Ashes represent the eyes of God watching over the moral wasteland of American society, symbolizing the loss of spiritual values in the pursuit of material wealth."
    }
  ],
  "createdAt": "2025-02-10T20:15:00.000Z"
}
```

### POST /api/study/guide

Generate a comprehensive study guide.

**Request:**
```json
{
  "assignmentId": "550e8400-e29b-41d4-a716-446655440001",
  "format": "detailed",
  "sections": ["summary", "key_concepts", "vocabulary", "practice_questions"]
}
```

**Response (200):**
```json
{
  "id": "study-550e8400-e29b-41d4-a716-446655440042",
  "type": "study_guide",
  "title": "The Great Gatsby - Study Guide",
  "content": "# The Great Gatsby - Comprehensive Study Guide\n\n## Summary\n\nSet in the summer of 1922...\n\n## Key Concepts\n\n### The American Dream\n...\n\n### Social Class and Wealth\n...\n\n## Vocabulary\n\n- **Conspicuous**: easily seen; attracting attention...\n\n## Practice Questions\n\n1. Analyze the role of geography...",
  "sections": [
    {
      "title": "Summary",
      "content": "Set in the summer of 1922..."
    },
    {
      "title": "Key Concepts",
      "content": "### The American Dream\n..."
    },
    {
      "title": "Vocabulary",
      "content": "- **Conspicuous**: easily seen..."
    },
    {
      "title": "Practice Questions",
      "content": "1. Analyze the role of geography..."
    }
  ],
  "createdAt": "2025-02-10T20:30:00.000Z"
}
```

---

## Schedule

### GET /api/schedule/suggestions

Get AI-generated scheduling suggestions for pending assignments.

**Query Parameters:**
| Parameter | Type | Description |
|---|---|---|
| `startDate` | ISO 8601 | Start of scheduling window (default: today) |
| `endDate` | ISO 8601 | End of scheduling window (default: 2 weeks out) |

**Response (200):**
```json
{
  "suggestions": [
    {
      "assignmentId": "550e8400-e29b-41d4-a716-446655440001",
      "title": "Essay on The Great Gatsby",
      "slots": [
        {
          "startTime": "2025-02-11T16:00:00.000Z",
          "endTime": "2025-02-11T17:30:00.000Z",
          "activity": "Research and outline"
        },
        {
          "startTime": "2025-02-12T16:00:00.000Z",
          "endTime": "2025-02-12T18:00:00.000Z",
          "activity": "Write first draft"
        },
        {
          "startTime": "2025-02-14T15:00:00.000Z",
          "endTime": "2025-02-14T16:00:00.000Z",
          "activity": "Revise and finalize"
        }
      ],
      "totalTime": 270,
      "reasoning": "Broken into 3 sessions to avoid fatigue. Scheduled with a buffer day before the deadline for unexpected revisions."
    }
  ]
}
```

### GET /api/schedule/calendar

Get the user's study schedule as calendar events.

**Query Parameters:**
| Parameter | Type | Description |
|---|---|---|
| `startDate` | ISO 8601 | Start of range |
| `endDate` | ISO 8601 | End of range |

**Response (200):**
```json
{
  "events": [
    {
      "id": "sched-550e8400-e29b-41d4-a716-446655440050",
      "title": "Essay on The Great Gatsby - Research and outline",
      "assignmentId": "550e8400-e29b-41d4-a716-446655440001",
      "startTime": "2025-02-11T16:00:00.000Z",
      "endTime": "2025-02-11T17:30:00.000Z",
      "isAutoScheduled": true,
      "calendarEventId": "google-cal-event-123",
      "completed": false
    }
  ]
}
```

---

## Collaboration

### GET /api/groups

List study groups the user belongs to.

**Response (200):**
```json
{
  "groups": [
    {
      "id": "grp-550e8400-e29b-41d4-a716-446655440060",
      "name": "AP English Study Group",
      "description": "Collaborative study group for AP English Lit",
      "inviteCode": "APENG2025",
      "memberCount": 5,
      "maxMembers": 10,
      "role": "OWNER",
      "createdAt": "2025-01-15T10:00:00.000Z"
    }
  ]
}
```

### POST /api/groups

Create a new study group.

**Request:**
```json
{
  "name": "Calculus Study Squad",
  "description": "Weekly calculus problem-solving sessions",
  "maxMembers": 8
}
```

**Response (201):**
```json
{
  "id": "grp-550e8400-e29b-41d4-a716-446655440061",
  "name": "Calculus Study Squad",
  "description": "Weekly calculus problem-solving sessions",
  "inviteCode": "CALC4X7Q",
  "maxMembers": 8,
  "role": "OWNER",
  "createdAt": "2025-02-10T21:00:00.000Z"
}
```

### POST /api/groups/:id/share

Share a resource (assignment, study material, or note) with a study group.

**Request:**
```json
{
  "resourceType": "study_material",
  "resourceId": "study-550e8400-e29b-41d4-a716-446655440040",
  "message": "Here are my flashcards for The Great Gatsby"
}
```

**Response (200):**
```json
{
  "message": "Resource shared with AP English Study Group",
  "sharedAt": "2025-02-10T21:30:00.000Z"
}
```

---

## Settings

### GET /api/settings

Get all settings for the authenticated user.

**Response (200):**
```json
{
  "settings": {
    "theme": "dark",
    "notifications": {
      "email": true,
      "push": true,
      "dueDateReminder": 24,
      "gradePosted": true,
      "syncComplete": false
    },
    "ai": {
      "defaultMode": "DRAFT",
      "autoScore": true,
      "preferredStyle": "academic"
    },
    "sync": {
      "autoSync": true,
      "syncInterval": 30,
      "services": ["classroom", "gmail", "drive", "calendar"]
    },
    "schedule": {
      "studyStartTime": "15:00",
      "studyEndTime": "21:00",
      "maxSessionLength": 120,
      "breakLength": 15,
      "preferredDays": ["monday", "tuesday", "wednesday", "thursday", "friday"]
    }
  }
}
```

### PUT /api/settings

Update user settings. Supports partial updates.

**Request:**
```json
{
  "theme": "light",
  "notifications": {
    "dueDateReminder": 48
  },
  "ai": {
    "defaultMode": "TUTOR"
  }
}
```

**Response (200):**
```json
{
  "message": "Settings updated successfully",
  "updatedAt": "2025-02-10T22:00:00.000Z"
}
```

---

## Error Responses

All endpoints return errors in a consistent format:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "details": [
      {
        "field": "title",
        "message": "Title is required"
      }
    ]
  }
}
```

### HTTP Status Codes

| Code | Description |
|---|---|
| 200 | Success |
| 201 | Created |
| 202 | Accepted (async processing started) |
| 400 | Bad Request -- validation error or malformed input |
| 401 | Unauthorized -- missing or invalid JWT |
| 403 | Forbidden -- insufficient permissions |
| 404 | Not Found -- resource does not exist |
| 409 | Conflict -- duplicate resource |
| 429 | Too Many Requests -- rate limit exceeded |
| 500 | Internal Server Error |

### Rate Limiting Headers

All responses include rate limit headers:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1707588000
```

AI endpoints have stricter limits:

```
X-RateLimit-Limit: 10
X-RateLimit-Remaining: 8
X-RateLimit-Reset: 1707588000
```
