import hashlib
import secrets
from datetime import date, datetime, time, timedelta
from enum import Enum
from typing import Dict, List, Optional
from uuid import UUID, uuid4

from fastapi import FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr, Field, field_validator


app = FastAPI(title="Shared Sales Calendar API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class Role(str, Enum):
    admin = "Admin"
    sales = "Sales Team"
    technical = "Technical Team"


class Status(str, Enum):
    upcoming = "Upcoming"
    completed = "Completed"
    rescheduled = "Rescheduled"
    conflict = "Conflict"
    cancelled = "Cancelled"


class MeetingMode(str, Enum):
    online = "Online"
    offline = "Offline"


class User(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    name: str
    email: EmailStr
    role: Role
    active: bool = True


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=6)
    role: Role


class LoginRequest(BaseModel):
    email: EmailStr
    password: str
    login_type: str = "User"


class LoginResponse(BaseModel):
    access_token: str
    user: User


class MeetingBase(BaseModel):
    title: str
    customer_name: Optional[str] = None
    company_name: Optional[str] = None
    meeting_type: str
    meeting_date: date
    start_time: time
    end_time: time
    time_zone: str = "Asia/Kolkata"
    sales_executive: str
    technical_person: str
    customer_emails: List[EmailStr] = []
    meeting_mode: MeetingMode = MeetingMode.online
    meeting_location: Optional[str] = None
    google_meet_link: Optional[str] = None
    notes: Optional[str] = None
    attachments: List[str] = []
    priority: str = "Medium"
    status: Status = Status.upcoming
    manual_event: bool = False
    google_calendar_event_id: Optional[str] = None

    @field_validator("end_time")
    @classmethod
    def end_must_be_after_start(cls, value: time, values):
        start = values.data.get("start_time")
        if start and value <= start:
            raise ValueError("end_time must be later than start_time")
        return value


class MeetingCreate(MeetingBase):
    admin_override: bool = False


class Meeting(MeetingBase):
    id: UUID = Field(default_factory=uuid4)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)


class Conflict(BaseModel):
    meeting_id: UUID
    title: str
    assigned_person: str
    meeting_date: date
    start_time: time
    end_time: time
    reason: str


class ConflictResponse(BaseModel):
    conflicts: List[Conflict]
    suggested_slots: List[str]


class Notification(BaseModel):
    id: UUID = Field(default_factory=uuid4)
    message: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    read: bool = False


meetings: Dict[UUID, Meeting] = {}
notifications: List[Notification] = []
users: Dict[str, User] = {}
password_hashes: Dict[str, str] = {}
sessions: Dict[str, str] = {}


def hash_password(password: str) -> str:
    return hashlib.sha256(password.encode("utf-8")).hexdigest()


def seed_user(name: str, email: str, password: str, role: Role) -> None:
    normalized_email = email.lower()
    users[normalized_email] = User(name=name, email=email, role=role)
    password_hashes[normalized_email] = hash_password(password)


seed_user("Admin", "admin@gmail.com", "admin123", Role.admin)


def require_admin(authorization: Optional[str]) -> User:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Admin token required")
    token = authorization.removeprefix("Bearer ").strip()
    email = sessions.get(token)
    user = users.get(email or "")
    if not user or user.role != Role.admin:
        raise HTTPException(status_code=403, detail="Only admin can create user logins")
    return user


def overlaps(candidate: MeetingBase, existing: MeetingBase) -> bool:
    return (
        candidate.meeting_date == existing.meeting_date
        and candidate.start_time < existing.end_time
        and existing.start_time < candidate.end_time
    )


def detect_conflicts(candidate: MeetingBase, ignore_id: Optional[UUID] = None) -> List[Conflict]:
    found: List[Conflict] = []
    for meeting_id, existing in meetings.items():
        if ignore_id and meeting_id == ignore_id:
            continue
        if not overlaps(candidate, existing):
            continue
        if candidate.technical_person == existing.technical_person:
            found.append(
                Conflict(
                    meeting_id=meeting_id,
                    title=existing.title,
                    assigned_person=existing.technical_person,
                    meeting_date=existing.meeting_date,
                    start_time=existing.start_time,
                    end_time=existing.end_time,
                    reason="Technical person already booked",
                )
            )
        if candidate.sales_executive == existing.sales_executive:
            found.append(
                Conflict(
                    meeting_id=meeting_id,
                    title=existing.title,
                    assigned_person=existing.sales_executive,
                    meeting_date=existing.meeting_date,
                    start_time=existing.start_time,
                    end_time=existing.end_time,
                    reason="Sales executive already booked",
                )
            )
    return found


def suggested_slots(candidate: MeetingBase) -> List[str]:
    duration = datetime.combine(candidate.meeting_date, candidate.end_time) - datetime.combine(candidate.meeting_date, candidate.start_time)
    cursor = datetime.combine(candidate.meeting_date, time(hour=9))
    close = datetime.combine(candidate.meeting_date, time(hour=18))
    suggestions: List[str] = []
    while cursor + duration <= close and len(suggestions) < 5:
        probe = candidate.model_copy(
            update={
                "start_time": cursor.time(),
                "end_time": (cursor + duration).time(),
            }
        )
        if not detect_conflicts(probe):
            suggestions.append(f"{probe.start_time.strftime('%H:%M')}-{probe.end_time.strftime('%H:%M')}")
        cursor += timedelta(minutes=30)
    return suggestions


def queue_notification(message: str) -> None:
    notifications.insert(0, Notification(message=message))
    del notifications[25:]


async def sync_google_calendar(meeting: Meeting, action: str) -> None:
    """Replace with Google Calendar API calls after OAuth credentials are configured."""
    queue_notification(f"{action.title()} queued for Google Calendar: {meeting.title}")


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/auth/login", response_model=LoginResponse)
def login(payload: LoginRequest):
    email = payload.email.lower()
    user = users.get(email)
    expected_password = password_hashes.get(email)
    if not user or expected_password != hash_password(payload.password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    if payload.login_type == "Admin" and user.role != Role.admin:
        raise HTTPException(status_code=403, detail="Admin login requires an admin account")
    if payload.login_type == "User" and user.role == Role.admin:
        raise HTTPException(status_code=403, detail="Use admin login for admin accounts")
    token = secrets.token_urlsafe(32)
    sessions[token] = email
    queue_notification(f"{user.name} signed in")
    return LoginResponse(access_token=token, user=user)


@app.post("/auth/register", response_model=User)
def register_user(payload: UserCreate, authorization: Optional[str] = Header(default=None)):
    require_admin(authorization)
    if payload.role == Role.admin:
        raise HTTPException(status_code=403, detail="Additional admin accounts cannot be created from user registration")
    email = payload.email.lower()
    if email in users and users[email].role == Role.admin:
        raise HTTPException(status_code=403, detail="The default admin account cannot be changed here")
    user = User(name=payload.name, email=payload.email, role=payload.role)
    users[email] = user
    password_hashes[email] = hash_password(payload.password)
    queue_notification(f"User login assigned: {user.name}")
    return user


@app.get("/users", response_model=List[User])
def list_users():
    return sorted(users.values(), key=lambda user: user.name)


@app.get("/meetings", response_model=List[Meeting])
def list_meetings(
    sales_executive: Optional[str] = None,
    technical_person: Optional[str] = None,
    meeting_type: Optional[str] = None,
    status: Optional[Status] = None,
    search: Optional[str] = None,
):
    items = list(meetings.values())
    if sales_executive:
        items = [item for item in items if item.sales_executive == sales_executive]
    if technical_person:
        items = [item for item in items if item.technical_person == technical_person]
    if meeting_type:
        items = [item for item in items if item.meeting_type == meeting_type]
    if status:
        items = [item for item in items if item.status == status]
    if search:
        needle = search.lower()
        items = [
            item
            for item in items
            if needle in item.title.lower()
            or needle in (item.customer_name or "").lower()
            or needle in (item.company_name or "").lower()
        ]
    return sorted(items, key=lambda item: (item.meeting_date, item.start_time))


@app.post("/meetings", response_model=Meeting)
async def create_meeting(payload: MeetingCreate):
    conflicts = detect_conflicts(payload)
    if conflicts and not payload.admin_override:
        raise HTTPException(
            status_code=409,
            detail=ConflictResponse(conflicts=conflicts, suggested_slots=suggested_slots(payload)).model_dump(mode="json"),
        )
    meeting = Meeting(**payload.model_dump(exclude={"admin_override"}))
    meetings[meeting.id] = meeting
    queue_notification(f"Meeting created: {meeting.title}")
    await sync_google_calendar(meeting, "create")
    return meeting


@app.put("/meetings/{meeting_id}", response_model=Meeting)
async def update_meeting(meeting_id: UUID, payload: MeetingCreate):
    if meeting_id not in meetings:
        raise HTTPException(status_code=404, detail="Meeting not found")
    conflicts = detect_conflicts(payload, ignore_id=meeting_id)
    if conflicts and not payload.admin_override:
        raise HTTPException(
            status_code=409,
            detail=ConflictResponse(conflicts=conflicts, suggested_slots=suggested_slots(payload)).model_dump(mode="json"),
        )
    existing = meetings[meeting_id]
    updated = Meeting(
        id=meeting_id,
        created_at=existing.created_at,
        updated_at=datetime.utcnow(),
        **payload.model_dump(exclude={"admin_override"}),
    )
    meetings[meeting_id] = updated
    queue_notification(f"Meeting updated: {updated.title}")
    await sync_google_calendar(updated, "update")
    return updated


@app.delete("/meetings/{meeting_id}")
async def delete_meeting(meeting_id: UUID):
    meeting = meetings.pop(meeting_id, None)
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")
    queue_notification(f"Meeting cancelled: {meeting.title}")
    await sync_google_calendar(meeting, "delete")
    return {"deleted": True}


@app.post("/conflicts", response_model=ConflictResponse)
def preview_conflicts(payload: MeetingBase):
    return ConflictResponse(conflicts=detect_conflicts(payload), suggested_slots=suggested_slots(payload))


@app.get("/availability/{technical_person}")
def availability(technical_person: str, meeting_date: date):
    probe = MeetingBase(
        title="Availability probe",
        meeting_type="Availability",
        meeting_date=meeting_date,
        start_time=time(hour=9),
        end_time=time(hour=10),
        sales_executive="",
        technical_person=technical_person,
    )
    busy = [
        meeting
        for meeting in meetings.values()
        if meeting.technical_person == technical_person
        and meeting.meeting_date == meeting_date
        and meeting.status != Status.cancelled
    ]
    return {"technical_person": technical_person, "date": meeting_date, "busy": busy, "available_slots": suggested_slots(probe)}


@app.get("/notifications", response_model=List[Notification])
def list_notifications():
    return notifications


@app.get("/reports")
def reports():
    by_sales: Dict[str, int] = {}
    by_technical: Dict[str, int] = {}
    for meeting in meetings.values():
        by_sales[meeting.sales_executive] = by_sales.get(meeting.sales_executive, 0) + 1
        by_technical[meeting.technical_person] = by_technical.get(meeting.technical_person, 0) + 1
    return {
        "total_meetings": len(meetings),
        "completed_meetings": sum(1 for meeting in meetings.values() if meeting.status == Status.completed),
        "pending_meetings": sum(1 for meeting in meetings.values() if meeting.status == Status.upcoming),
        "cancelled_meetings": sum(1 for meeting in meetings.values() if meeting.status == Status.cancelled),
        "conflict_reports": sum(1 for meeting in meetings.values() if meeting.status == Status.conflict),
        "meetings_by_sales_executive": by_sales,
        "meetings_by_technical_person": by_technical,
    }
