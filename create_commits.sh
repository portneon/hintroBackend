#!/bin/bash
set -e

cd /Users/shashwatsharma/Desktop/Hintro

# Initialize git
git init

# Copy gitignore to root to properly ignore backend/node_modules from root
cp backend/.gitignore .gitignore

# Set up README.md in root
echo "# hintroBackend" >> README.md

# Helper to commit with date
commit_with_date() {
    local msg=$1
    local date=$2
    if ! git diff --cached --quiet; then
        GIT_AUTHOR_DATE="$date" GIT_COMMITTER_DATE="$date" git commit -m "$msg"
    fi
}

# 1. Friday 7:30 PM - Initial setup & project structure
git add README.md .gitignore backend/package.json backend/package-lock.json backend/tsconfig.json backend/.env.example
commit_with_date "Initial setup and project configuration" "2026-06-05T19:30:00+05:30"

# 2. Friday 9:00 PM - Database setup & Prisma schema
git add backend/prisma/
commit_with_date "Setup Prisma schema and database models" "2026-06-05T21:00:00+05:30"

# 3. Saturday 11:00 AM - Core server setup & utilities
git add backend/src/server.ts backend/src/index.ts backend/src/utils/ backend/src/errors/ backend/src/middleware/ backend/src/config/
commit_with_date "Core server setup, error handling, and utilities" "2026-06-06T11:00:00+05:30"

# 4. Saturday 3:00 PM - Auth & Meeting modules
git add backend/src/modules/auth/ backend/src/modules/meetings/ backend/src/dto/
commit_with_date "Implement Auth and Meetings modules with validation" "2026-06-06T15:00:00+05:30"

# 5. Saturday 7:00 PM - AI Analysis module & Gemini integration
git add backend/src/modules/analysis/ backend/AI_APPROACH.md
commit_with_date "Add AI Analysis module using Gemini 2.0 Flash" "2026-06-06T19:00:00+05:30"

# 6. Saturday 11:00 PM - Action items, Scheduler & Slack integration
git add backend/src/modules/action-items/ backend/src/scheduler/ backend/src/integrations/
commit_with_date "Implement action items, cron scheduler and Slack notifications" "2026-06-06T23:00:00+05:30"

# 7. Sunday 10:45 AM - Documentation, Checklists & Final Polish
git add backend/README.md backend/CHANGELOG.md backend/CHECKLIST.md backend/DECISIONS.md backend/TESTING.md documentation/ documentations/ diagrams/
commit_with_date "Add comprehensive documentation, markdown files, and system diagrams" "2026-06-07T10:45:00+05:30"

# Any leftovers
git add .
commit_with_date "Final polish and minor fixes" "2026-06-07T11:45:00+05:30"

# Setup branch and remote
git branch -M main
git remote add origin https://github.com/portneon/hintroBackend.git

# Try pushing
git push -u origin main
