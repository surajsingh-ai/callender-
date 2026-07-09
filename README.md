# Shared Sales Meeting & Google Calendar Management System

A responsive scheduling prototype for sales and technical teams. It includes a static React + Material UI + FullCalendar frontend and a FastAPI backend skeleton with conflict detection, slot finding, reports, notifications, and Google Calendar integration hooks.

## What is included

- Dashboard with today's meetings, upcoming work, resource availability, activity, and stats.
- Shared calendar with day/week/month views, filters, search, color coding, and drag/drop rescheduling.
- Meeting creation and manual event creation with conflict prevention and admin override.
- Admin login and user login with role-aware navigation.
- Admin-created users can create meetings after login.
- Meeting forms support pasting Google Meet, Zoom, Teams, or any meeting link.
- Admin dashboard shows every meeting with creator name and full meeting details.
- Available slot finder for technical resources.
- Reports by sales executive, technical person, status, and conflict count.
- Monthly meeting report download as CSV from the Reports section.
- Backend endpoints for meetings, conflicts, availability, notifications, and reports.
- PostgreSQL table schema in `backend/schema.sql`.
- Placeholder Google Calendar sync function for OAuth-backed create/update/delete behavior.

## Login accounts

- Admin: `admin@gmail.com` / `admin123`
- Sales and technical users can login only after the admin assigns their user ID and password from the `User Access` page.
- Admin can also update a non-admin user's password from the same `User Access` page.

## Run the frontend

Open `frontend/index.html` in a browser. The prototype stores events in `localStorage`.

## Run the backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip.exe install -r requirements.txt
.\.venv\Scripts\uvicorn.exe main:app --reload --port 8000
```

API docs will be available at `http://127.0.0.1:8000/docs`.

## Load PostgreSQL data

The VS Code SQLTools connection in this workspace points to database `meeting` on `localhost:5432` as user `postgres`.

```powershell
cd backend
python load_database.py
```

The schema creates the project tables for users, role permissions, sessions, Google OAuth tokens, meetings, attendees, attachments, calendar events, conflict reports, notifications, email outbox, and activity logs.

Backend user creation/password assignment is protected through `/auth/register`; call it with an admin bearer token returned from `/auth/login`.

If your PostgreSQL user needs a password, set `DATABASE_URL` first:

```powershell
$env:DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/meeting"
python load_database.py
```

## Production integration notes

- Replace the in-memory `meetings` and `notifications` stores with PostgreSQL tables: users, meetings, meeting_attendees, calendar_events, notifications, and activity_logs.
- Wire `sync_google_calendar` to Google Calendar API with stored OAuth tokens per user or service-account domain delegation.
- Add Google OAuth and email/password authentication, then enforce role checks on endpoints.
- Connect frontend API calls to the FastAPI endpoints instead of `localStorage` once auth and database persistence are configured.
