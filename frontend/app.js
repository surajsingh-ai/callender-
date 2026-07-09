const muiFallback = {
  Checkbox: ({ checked, onChange }) => <input type="checkbox" checked={checked} onChange={onChange} />,
  CssBaseline: () => null,
  FormControlLabel: ({ control, label }) => <label style={{ display: "flex", gap: 8, alignItems: "center" }}>{control}{label}</label>,
  Switch: ({ checked, onChange }) => <input type="checkbox" checked={checked} onChange={onChange} />,
  ThemeProvider: ({ children }) => <>{children}</>,
  createTheme: () => ({}),
};

const {
  Checkbox,
  CssBaseline,
  FormControlLabel,
  Switch,
  ThemeProvider,
  createTheme,
} = window.MaterialUI || muiFallback;

const meetingTypes = [
  "Demo Presentation",
  "Product Demo",
  "Installation",
  "Training Session",
  "Customer Follow-up",
  "Internal Meeting",
  "Support Call",
  "Site Visit",
  "Review Meeting",
  "Other",
];

const statuses = ["Upcoming", "Completed", "Rescheduled", "Conflict", "Cancelled"];
const priorities = ["Low", "Medium", "High", "Critical"];
const salesTeam = ["Asha Menon", "Rohan Shah", "Maya Iyer", "Vikram Rao"];
const technicalTeam = ["Neel Patel", "Kavya Nair", "Ibrahim Khan", "Tara Singh"];
const defaultUsers = [
  { name: "Admin", email: "admin@gmail.com", password: "admin123", role: "Admin" },
];

const statusColors = {
  Upcoming: "#2563eb",
  Completed: "#16a34a",
  Rescheduled: "#f97316",
  Conflict: "#dc2626",
  Cancelled: "#6b7280",
  "Internal Meeting": "#7c3aed",
  Manual: "#eab308",
};

const initialMeetings = [
  {
    id: crypto.randomUUID(),
    title: "Acme CRM Product Demo",
    customerName: "Priya Thomas",
    companyName: "Acme Retail",
    type: "Product Demo",
    date: new Date().toISOString().slice(0, 10),
    startTime: "10:00",
    endTime: "11:00",
    timeZone: "Asia/Kolkata",
    salesExecutive: "Asha Menon",
    technicalPerson: "Neel Patel",
    emails: "priya@acme.example",
    mode: "Online",
    location: "Google Meet",
    meetLink: "https://meet.google.com/demo-acme",
    notes: "Focus on inventory module and reporting.",
    attachments: "",
    priority: "High",
    status: "Upcoming",
    manual: false,
    createdBy: "Asha Menon",
  },
  {
    id: crypto.randomUUID(),
    title: "Northstar Installation",
    customerName: "Arun Das",
    companyName: "Northstar Logistics",
    type: "Installation",
    date: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    startTime: "14:00",
    endTime: "16:00",
    timeZone: "Asia/Kolkata",
    salesExecutive: "Rohan Shah",
    technicalPerson: "Kavya Nair",
    emails: "ops@northstar.example",
    mode: "Offline",
    location: "Client office",
    meetLink: "",
    notes: "Bring deployment checklist.",
    attachments: "",
    priority: "Critical",
    status: "Upcoming",
    manual: false,
    createdBy: "Rohan Shah",
  },
  {
    id: crypto.randomUUID(),
    title: "Technical Team Training Block",
    customerName: "",
    companyName: "Internal",
    type: "Training Session",
    date: new Date().toISOString().slice(0, 10),
    startTime: "16:30",
    endTime: "17:30",
    timeZone: "Asia/Kolkata",
    salesExecutive: "Maya Iyer",
    technicalPerson: "Ibrahim Khan",
    emails: "team@example.com",
    mode: "Online",
    location: "Conference bridge",
    meetLink: "",
    notes: "Manual calendar block.",
    attachments: "",
    priority: "Medium",
    status: "Upcoming",
    manual: true,
    createdBy: "Maya Iyer",
  },
];

const emptyMeeting = {
  title: "",
  customerName: "",
  companyName: "",
  type: "Demo Presentation",
  customType: "",
  date: new Date().toISOString().slice(0, 10),
  startTime: "09:30",
  endTime: "10:30",
  timeZone: "Asia/Kolkata",
  salesExecutive: salesTeam[0],
  technicalPerson: technicalTeam[0],
  emails: "",
  mode: "Online",
  location: "",
  meetLink: "",
  notes: "",
  attachments: "",
  priority: "Medium",
  status: "Upcoming",
  manual: false,
  adminOverride: false,
};

function toMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function overlaps(a, b) {
  return a.date === b.date && toMinutes(a.startTime) < toMinutes(b.endTime) && toMinutes(b.startTime) < toMinutes(a.endTime);
}

function findConflicts(candidate, meetings) {
  return meetings.filter((meeting) => {
    if (candidate.id && meeting.id === candidate.id) return false;
    if (!overlaps(candidate, meeting)) return false;
    return meeting.technicalPerson === candidate.technicalPerson || meeting.salesExecutive === candidate.salesExecutive;
  });
}

function suggestSlots(candidate, meetings) {
  const duration = Math.max(30, toMinutes(candidate.endTime) - toMinutes(candidate.startTime));
  const slots = [];
  for (let start = 9 * 60; start + duration <= 18 * 60; start += 30) {
    const end = start + duration;
    const probe = {
      ...candidate,
      startTime: `${String(Math.floor(start / 60)).padStart(2, "0")}:${String(start % 60).padStart(2, "0")}`,
      endTime: `${String(Math.floor(end / 60)).padStart(2, "0")}:${String(end % 60).padStart(2, "0")}`,
    };
    if (findConflicts(probe, meetings).length === 0) slots.push(`${probe.startTime}-${probe.endTime}`);
    if (slots.length === 4) break;
  }
  return slots;
}

function loadMeetings() {
  const stored = localStorage.getItem("sales-calendar-meetings");
  return stored ? JSON.parse(stored) : initialMeetings;
}

function loadUser() {
  const stored = localStorage.getItem("sales-calendar-user");
  if (!stored) return null;
  const user = JSON.parse(stored);
  return user.email && user.email.toLowerCase() === "admin@example.com" ? null : user;
}

function loadUserAccounts() {
  const stored = localStorage.getItem("sales-calendar-user-accounts");
  if (!stored) return defaultUsers;
  const legacyDemoEmails = new Set(["admin@example.com", "asha.menon@example.com", "neel.patel@example.com"]);
  const customUsers = JSON.parse(stored).filter((user) => !legacyDemoEmails.has(user.email.toLowerCase()) && user.role !== "Admin");
  return [...defaultUsers, ...customUsers];
}

function eventColor(meeting) {
  if (meeting.manual) return statusColors.Manual;
  if (meeting.type === "Internal Meeting") return statusColors["Internal Meeting"];
  return statusColors[meeting.status] || statusColors.Upcoming;
}

function csvCell(value) {
  const text = value === undefined || value === null ? "" : String(value);
  return `"${text.replaceAll('"', '""')}"`;
}

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function MeetingForm({ open, onClose, onSave, selected, meetings }) {
  const [form, setForm] = React.useState(selected || emptyMeeting);
  const [pasteStatus, setPasteStatus] = React.useState("");
  const conflicts = findConflicts(form, meetings);
  const suggestions = suggestSlots(form, meetings);

  React.useEffect(() => {
    setForm(selected || emptyMeeting);
  }, [selected, open]);

  if (!open) return null;

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const pasteMeetingLink = async () => {
    setPasteStatus("");
    if (!navigator.clipboard || !navigator.clipboard.readText) {
      setPasteStatus("Clipboard paste is not available in this browser.");
      return;
    }
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (!text) {
        setPasteStatus("Clipboard is empty.");
        return;
      }
      update("meetLink", text);
      setPasteStatus("Meeting link pasted.");
    } catch (error) {
      setPasteStatus("Allow clipboard access, then try paste again.");
    }
  };
  const save = () => {
    const normalized = {
      ...form,
      id: form.id || crypto.randomUUID(),
      title: form.title || (form.manual ? "Manual Event" : `${form.companyName || "Customer"} ${form.type}`),
      type: form.type === "Other" && form.customType ? form.customType : form.type,
      status: conflicts.length && !form.adminOverride ? "Conflict" : form.status,
    };
    if (conflicts.length && !form.adminOverride) return;
    onSave(normalized);
  };

  return (
    <div className="drawer" role="dialog" aria-modal="true">
      <div className="drawer-panel">
        <div className="section-title">
          <div>
            <p className="eyebrow">{form.manual ? "Manual Add" : "Meeting"}</p>
            <h3>{form.id ? "Edit calendar event" : "Create calendar event"}</h3>
          </div>
          <button className="button" onClick={onClose}>Close</button>
        </div>

        {conflicts.length > 0 && (
          <div className="warning">
            <strong>Scheduling conflict detected.</strong>
            {conflicts.map((item) => (
              <p key={item.id}>
                {item.title} with {item.technicalPerson} and {item.salesExecutive} on {item.date}, {item.startTime}-{item.endTime}.
              </p>
            ))}
            <p>Suggested alternatives: {suggestions.join(", ") || "No same-day slots available"}</p>
            <FormControlLabel
              control={<Checkbox checked={form.adminOverride || false} onChange={(event) => update("adminOverride", event.target.checked)} />}
              label="Admin override duplicate booking"
            />
          </div>
        )}

        <div className="form-grid">
          <div className="field wide">
            <label>Meeting Title</label>
            <input value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="Acme CRM demo" />
          </div>
          <div className="field">
            <label>Customer Name</label>
            <input value={form.customerName} onChange={(event) => update("customerName", event.target.value)} />
          </div>
          <div className="field">
            <label>Company Name</label>
            <input value={form.companyName} onChange={(event) => update("companyName", event.target.value)} />
          </div>
          <div className="field">
            <label>Meeting Type</label>
            <select value={meetingTypes.includes(form.type) ? form.type : "Other"} onChange={(event) => update("type", event.target.value)}>
              {meetingTypes.map((type) => <option key={type}>{type}</option>)}
            </select>
          </div>
          {(form.type === "Other" || !meetingTypes.includes(form.type)) && (
            <div className="field">
              <label>Custom Type</label>
              <input value={form.customType || ""} onChange={(event) => update("customType", event.target.value)} />
            </div>
          )}
          <div className="field">
            <label>Date</label>
            <input type="date" value={form.date} onChange={(event) => update("date", event.target.value)} />
          </div>
          <div className="field">
            <label>Start Time</label>
            <input type="time" value={form.startTime} onChange={(event) => update("startTime", event.target.value)} />
          </div>
          <div className="field">
            <label>End Time</label>
            <input type="time" value={form.endTime} onChange={(event) => update("endTime", event.target.value)} />
          </div>
          <div className="field">
            <label>Time Zone</label>
            <input value={form.timeZone} onChange={(event) => update("timeZone", event.target.value)} />
          </div>
          <div className="field">
            <label>Sales Executive</label>
            <select value={form.salesExecutive} onChange={(event) => update("salesExecutive", event.target.value)}>
              {salesTeam.map((person) => <option key={person}>{person}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Meeting Mode</label>
            <select value={form.mode} onChange={(event) => update("mode", event.target.value)}>
              <option>Online</option>
              <option>Offline</option>
            </select>
          </div>
          <div className="field">
            <label>Meeting Link</label>
            <div className="input-action">
              <input value={form.meetLink} onChange={(event) => update("meetLink", event.target.value)} placeholder="Paste Google Meet, Zoom, Teams, or any meeting link" />
              <button className="button" type="button" onClick={pasteMeetingLink}>Paste</button>
            </div>
            {pasteStatus && <span className="field-note">{pasteStatus}</span>}
          </div>
          <div className="field">
            <label>Priority</label>
            <select value={form.priority} onChange={(event) => update("priority", event.target.value)}>
              {priorities.map((priority) => <option key={priority}>{priority}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Status</label>
            <select value={form.status} onChange={(event) => update("status", event.target.value)}>
              {statuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>
          <div className="field">
            <label>Attachments</label>
            <input value={form.attachments} onChange={(event) => update("attachments", event.target.value)} placeholder="Drive URL or file reference" />
          </div>
          <div className="field wide">
            <label>Notes</label>
            <textarea value={form.notes} onChange={(event) => update("notes", event.target.value)} />
          </div>
          <FormControlLabel
            control={<Checkbox checked={form.manual} onChange={(event) => update("manual", event.target.checked)} />}
            label="Manual Add calendar block"
          />
        </div>

        <div className="toolbar" style={{ marginTop: 18 }}>
          <button className="button" onClick={onClose}>Cancel</button>
          <button className="button primary" disabled={conflicts.length > 0 && !form.adminOverride} onClick={save}>
            Save Event
          </button>
        </div>
      </div>
    </div>
  );
}

function formatEventDate(dateString) {
  const today = new Date().toISOString().slice(0, 10);
  if (dateString === today) return "Today";
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function toDisplayTime(time) {
  if (!time) return "";
  const [hours, minutes] = time.split(":").map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }).toLowerCase();
}

function MeetingDetailModal({ meeting, currentUser, onClose, onEdit }) {
  const [status, setStatus] = React.useState("");
  const [showInviteDraft, setShowInviteDraft] = React.useState(false);
  if (!meeting) return null;

  const inviteText = [
    `You are invited to: ${meeting.title}`,
    `Date: ${formatEventDate(meeting.date)}`,
    `Time: ${toDisplayTime(meeting.startTime)} - ${toDisplayTime(meeting.endTime)}`,
    `Meeting link: ${meeting.meetLink || "Link not added yet"}`,
    meeting.notes ? `Notes: ${meeting.notes}` : "",
  ].filter(Boolean).join("\n");
  const inviteViaLink = async () => {
    setStatus("");
    setShowInviteDraft(true);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(inviteText);
        setStatus("Invite message draft copied.");
      } else {
        setStatus("Copy the invite message draft below.");
      }
    } catch (error) {
      setStatus("Clipboard permission needed. Copy the invite message draft below.");
    }
  };

  return (
    <div className="event-view-overlay" role="dialog" aria-modal="true">
      <section className="event-view-panel">
        <div className="event-actions">
          <button className="icon-button" onClick={onClose} aria-label="Close">X</button>
          <div>
            <button className="icon-button" onClick={() => onEdit(meeting)} aria-label="Edit">Edit</button>
            <button className="icon-button" aria-label="More options">...</button>
          </div>
        </div>
        <div className="event-title-row">
          <span className="event-color" style={{ background: eventColor(meeting) }} />
          <div>
            <h3>{meeting.title}</h3>
            <p>{formatEventDate(meeting.date)} · {toDisplayTime(meeting.startTime)} - {toDisplayTime(meeting.endTime)}</p>
          </div>
        </div>
        <button className="invite-link-button" onClick={inviteViaLink}>Invite via link</button>
        {meeting.meetLink && <a className="meeting-open-link" href={meeting.meetLink} target="_blank" rel="noreferrer">Open meeting link</a>}
        {status && <p className="event-status">{status}</p>}
        {showInviteDraft && (
          <div className="invite-draft">
            <strong>Invite message draft</strong>
            <textarea value={inviteText} readOnly />
          </div>
        )}
        <div className="event-info-row">
          <span className="event-icon">Bell</span>
          <span>30 minutes before</span>
        </div>
        <div className="event-info-row">
          <span className="event-icon">Cal</span>
          <span>
            My calendar
            <small>{meeting.createdByEmail || currentUser?.email || "calendar user"}</small>
          </span>
        </div>
      </section>
    </div>
  );
}

function CalendarView({ meetings, onEdit, onMove }) {
  const calendarRef = React.useRef(null);
  React.useEffect(() => {
    if (!calendarRef.current) return undefined;
    const calendar = new FullCalendar.Calendar(calendarRef.current, {
      initialView: "timeGridWeek",
      height: 620,
      editable: true,
      selectable: true,
      headerToolbar: { left: "prev,next today", center: "title", right: "dayGridMonth,timeGridWeek,timeGridDay" },
      events: meetings.map((meeting) => ({
        id: meeting.id,
        title: meeting.title,
        start: `${meeting.date}T${meeting.startTime}`,
        end: `${meeting.date}T${meeting.endTime}`,
        backgroundColor: eventColor(meeting),
        borderColor: eventColor(meeting),
      })),
      eventClick: (info) => onEdit(meetings.find((meeting) => meeting.id === info.event.id)),
      eventDrop: (info) => onMove(info.event),
      eventResize: (info) => onMove(info.event),
    });
    calendar.render();
    return () => calendar.destroy();
  }, [meetings]);
  return <div ref={calendarRef} />;
}

function App() {
  const [currentUser, setCurrentUser] = React.useState(loadUser);
  const [userAccounts, setUserAccounts] = React.useState(loadUserAccounts);
  const [meetings, setMeetings] = React.useState(loadMeetings);
  const [tab, setTab] = React.useState("Dashboard");
  const [dark, setDark] = React.useState(false);
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [selected, setSelected] = React.useState(null);
  const [detailMeeting, setDetailMeeting] = React.useState(null);
  const [filters, setFilters] = React.useState({ sales: "", tech: "", type: "", status: "", search: "" });
  const [slotFinder, setSlotFinder] = React.useState({ tech: technicalTeam[0], date: new Date().toISOString().slice(0, 10) });
  const [notifications, setNotifications] = React.useState(["Google Calendar sync is configured as a backend connector stub."]);
  const [reportMonth, setReportMonth] = React.useState(new Date().toISOString().slice(0, 7));

  React.useEffect(() => {
    localStorage.setItem("sales-calendar-meetings", JSON.stringify(meetings));
  }, [meetings]);

  React.useEffect(() => {
    if (currentUser) {
      localStorage.setItem("sales-calendar-user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("sales-calendar-user");
    }
  }, [currentUser]);

  React.useEffect(() => {
    localStorage.setItem("sales-calendar-user-accounts", JSON.stringify(userAccounts));
  }, [userAccounts]);

  React.useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);

  const visibleMeetings = meetings.filter((meeting) => {
    const haystack = `${meeting.title} ${meeting.customerName} ${meeting.companyName}`.toLowerCase();
    return (!filters.sales || meeting.salesExecutive === filters.sales)
      && (!filters.tech || meeting.technicalPerson === filters.tech)
      && (!filters.type || meeting.type === filters.type)
      && (!filters.status || meeting.status === filters.status)
      && (!filters.search || haystack.includes(filters.search.toLowerCase()));
  });

  const saveMeeting = (meeting) => {
    const isExisting = meetings.some((item) => item.id === meeting.id);
    const existingMeeting = meetings.find((item) => item.id === meeting.id);
    const meetingWithCreator = {
      ...meeting,
      createdBy: existingMeeting?.createdBy || meeting.createdBy || currentUser.name,
      createdByEmail: existingMeeting?.createdByEmail || meeting.createdByEmail || currentUser.email,
    };
    setMeetings((current) => isExisting ? current.map((item) => item.id === meeting.id ? meetingWithCreator : item) : [...current, meetingWithCreator]);
    setNotifications((current) => [`${meeting.title} ${isExisting ? "updated" : "created"} and queued for calendar sync.`, ...current].slice(0, 6));
    setDrawerOpen(false);
    setSelected(null);
    setDetailMeeting(null);
  };

  const moveMeeting = (event) => {
    const moved = meetings.find((meeting) => meeting.id === event.id);
    if (!moved) return;
    const start = event.start;
    const end = event.end || new Date(start.getTime() + 60 * 60 * 1000);
    const localDate = `${start.getFullYear()}-${String(start.getMonth() + 1).padStart(2, "0")}-${String(start.getDate()).padStart(2, "0")}`;
    const candidate = {
      ...moved,
      date: localDate,
      startTime: start.toTimeString().slice(0, 5),
      endTime: end.toTimeString().slice(0, 5),
      status: "Rescheduled",
    };
    const conflicts = findConflicts(candidate, meetings);
    if (conflicts.length) {
      setNotifications((current) => [`Conflict: ${candidate.title} overlaps ${conflicts[0].title}. Move not saved.`, ...current].slice(0, 6));
      return;
    }
    saveMeeting(candidate);
  };

  const stats = {
    total: meetings.length,
    completed: meetings.filter((m) => m.status === "Completed").length,
    pending: meetings.filter((m) => m.status === "Upcoming").length,
    cancelled: meetings.filter((m) => m.status === "Cancelled").length,
    conflicts: meetings.filter((m) => m.status === "Conflict").length,
  };

  const today = new Date().toISOString().slice(0, 10);
  const todayMeetings = meetings.filter((meeting) => meeting.date === today);
  const upcoming = meetings.filter((meeting) => meeting.date >= today && meeting.status !== "Cancelled").sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));
  const availableSlots = suggestSlots({ ...emptyMeeting, technicalPerson: slotFinder.tech, date: slotFinder.date, startTime: "09:00", endTime: "10:00" }, meetings);
  const monthlyMeetings = meetings.filter((meeting) => meeting.date?.startsWith(reportMonth));
  const downloadMonthlyReport = () => {
    const rows = [
      ["Title", "Created By", "Creator ID", "Customer", "Company", "Type", "Date", "Start Time", "End Time", "Mode", "Sales Executive", "Technical Person", "Priority", "Status", "Time Zone", "Meeting Link", "Notes"],
      ...monthlyMeetings.map((meeting) => [
        meeting.title,
        meeting.createdBy || "Unknown",
        meeting.createdByEmail || "",
        meeting.customerName || "",
        meeting.companyName || "",
        meeting.type,
        meeting.date,
        meeting.startTime,
        meeting.endTime,
        meeting.mode,
        meeting.salesExecutive,
        meeting.technicalPerson,
        meeting.priority,
        meeting.status,
        meeting.timeZone,
        meeting.meetLink || "",
        meeting.notes || "",
      ]),
    ];
    downloadCsv(`meeting-report-${reportMonth}.csv`, rows);
  };

  const openCreate = (manual = false, overrides = {}) => {
    setSelected({ ...emptyMeeting, manual, ...overrides });
    setDrawerOpen(true);
  };

  const openEdit = (meeting) => {
    setSelected(meeting);
    setDetailMeeting(null);
    setDrawerOpen(true);
  };

  const openDetails = (meeting) => {
    setDetailMeeting(meeting);
  };

  const logout = () => {
    setCurrentUser(null);
    setTab("Dashboard");
  };

  const saveUserAccount = (account) => {
    const email = account.email.toLowerCase();
    if (email === defaultUsers[0].email) {
      return "The default admin ID cannot be changed here.";
    }
    setUserAccounts((current) => {
      const exists = current.some((user) => user.email.toLowerCase() === email);
      if (!exists) return [...current, { ...account, email }];
      return current.map((user) => user.email.toLowerCase() === email ? { ...account, email } : user);
    });
    return "";
  };

  if (!currentUser) {
    return (
      <ThemeProvider theme={createTheme({ palette: { mode: dark ? "dark" : "light" } })}>
        <CssBaseline />
        <LoginScreen dark={dark} setDark={setDark} users={userAccounts} onLogin={setCurrentUser} />
      </ThemeProvider>
    );
  }

  const roleTabs = currentUser.role === "Admin"
    ? ["Dashboard", "Calendar", "Slot Finder", "User Access", "Reports", "Admin"]
    : ["Dashboard", "Calendar", "Slot Finder"];
  const canManageMeetings = Boolean(currentUser);

  return (
    <ThemeProvider theme={createTheme({ palette: { mode: dark ? "dark" : "light" } })}>
      <CssBaseline />
      <div className="app-shell">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-mark">SC</div>
            <div>
              <h1>Sales Calendar</h1>
              <p>Shared scheduling command center</p>
            </div>
          </div>
          {roleTabs.map((item) => (
            <button key={item} className={`nav-button ${tab === item ? "active" : ""}`} onClick={() => setTab(item)}>
              <span>{item === "Dashboard" ? "D" : item === "Calendar" ? "C" : item === "Reports" ? "R" : item === "Admin" ? "A" : item === "User Access" ? "U" : "S"}</span>
              {item}
            </button>
          ))}
          <div className="user-panel">
            <strong>{currentUser.name}</strong>
            <span>{currentUser.role}</span>
            <button className="button" onClick={logout}>Logout</button>
          </div>
        </aside>
        <main className="main">
          <div className="topbar">
            <div>
              <p className="eyebrow">Google Calendar ready</p>
              <h2>{tab}</h2>
              <p>Signed in as {currentUser.role}. Coordinate demos, installations, team blocks, and technical assignments in one shared view.</p>
            </div>
            <div className="toolbar">
              <FormControlLabel control={<Switch checked={dark} onChange={(event) => setDark(event.target.checked)} />} label="Dark" />
              {canManageMeetings && <button className="button" onClick={() => openCreate(true)}>Manual Add</button>}
              {canManageMeetings && <button className="button primary" onClick={() => openCreate(false)}>New Meeting</button>}
            </div>
          </div>

          {tab === "Dashboard" && (
            <div className="grid">
              <div className="grid stats-grid">
                <div className="card stat"><p>Total meetings</p><strong>{stats.total}</strong><span>{stats.pending} upcoming</span></div>
                <div className="card stat"><p>Completed</p><strong>{stats.completed}</strong><span>{Math.round((stats.completed / Math.max(1, stats.total)) * 100)}% closeout</span></div>
                <div className="card stat"><p>Cancelled</p><strong>{stats.cancelled}</strong><span>Tracked for reports</span></div>
                <div className="card stat"><p>Conflicts</p><strong>{stats.conflicts}</strong><span>Requires admin review</span></div>
              </div>
              <div className="grid content-grid">
                <div className="card calendar-card">
                  <div className="section-title"><h3>Shared calendar</h3><span className="badge" style={{ background: "#eab308" }}>Manual blocks included</span></div>
                  <CalendarView meetings={visibleMeetings} onEdit={openDetails} onMove={moveMeeting} />
                </div>
                <div className="grid">
                  <div className="card">
                    <div className="section-title"><h3>Today's meetings</h3><span>{todayMeetings.length}</span></div>
                    <MeetingList meetings={todayMeetings} onEdit={openDetails} />
                  </div>
                  <div className="card">
                    <div className="section-title"><h3>Available technical resources</h3></div>
                    {technicalTeam.map((person) => {
                      const load = todayMeetings.filter((meeting) => meeting.technicalPerson === person).length;
                      return <div className="resource" key={person}><span>{person}</span><span className="badge" style={{ background: load ? "#fde68a" : "#bbf7d0" }}>{load ? `${load} booked` : "Available"}</span></div>;
                    })}
                  </div>
                  <div className="card">
                    <div className="section-title"><h3>Recent activity</h3></div>
                    {notifications.map((item, index) => <div className="activity" key={index}>{item}</div>)}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "Calendar" && (
            <div className="card calendar-card">
              <div className="filters">
                <FilterSelect label="Sales Executive" value={filters.sales} options={salesTeam} onChange={(value) => setFilters({ ...filters, sales: value })} />
                <FilterSelect label="Technical Person" value={filters.tech} options={technicalTeam} onChange={(value) => setFilters({ ...filters, tech: value })} />
                <FilterSelect label="Meeting Type" value={filters.type} options={[...new Set(meetings.map((m) => m.type))]} onChange={(value) => setFilters({ ...filters, type: value })} />
                <FilterSelect label="Status" value={filters.status} options={statuses} onChange={(value) => setFilters({ ...filters, status: value })} />
                <div className="field"><label>Search</label><input value={filters.search} onChange={(event) => setFilters({ ...filters, search: event.target.value })} placeholder="Customer or company" /></div>
              </div>
              <CalendarView meetings={visibleMeetings} onEdit={openDetails} onMove={moveMeeting} />
            </div>
          )}

          {tab === "Slot Finder" && (
            <div className="grid content-grid">
              <div className="card">
                <div className="section-title"><h3>Available slot finder</h3></div>
                <div className="form-grid">
                  <FilterSelect label="Technical Person" value={slotFinder.tech} options={technicalTeam} onChange={(value) => setSlotFinder({ ...slotFinder, tech: value })} />
                  <div className="field"><label>Date</label><input type="date" value={slotFinder.date} onChange={(event) => setSlotFinder({ ...slotFinder, date: event.target.value })} /></div>
                </div>
                <div className="slot-grid" style={{ marginTop: 16 }}>
                  {availableSlots.map((slot) => {
                    const [startTime, endTime] = slot.split("-");
                    return <button key={slot} className="slot" onClick={() => openCreate(false, { technicalPerson: slotFinder.tech, date: slotFinder.date, startTime, endTime })}>{slot}</button>;
                  })}
                </div>
              </div>
              <div className="card">
                <div className="section-title"><h3>Occupied slots</h3></div>
                <MeetingList meetings={meetings.filter((meeting) => meeting.technicalPerson === slotFinder.tech && meeting.date === slotFinder.date)} onEdit={openDetails} />
              </div>
            </div>
          )}

          {tab === "Reports" && currentUser.role === "Admin" && (
            <div className="grid report-grid">
              <div className="card">
                <div className="section-title"><h3>Monthly meeting report</h3><span>{monthlyMeetings.length} meetings</span></div>
                <div className="field">
                  <label>Report Month</label>
                  <input type="month" value={reportMonth} onChange={(event) => setReportMonth(event.target.value)} />
                </div>
                <div className="toolbar report-actions">
                  <button className="button primary" onClick={downloadMonthlyReport} disabled={!monthlyMeetings.length}>Download CSV</button>
                </div>
                <MeetingList meetings={monthlyMeetings} onEdit={openDetails} />
              </div>
              <ReportCard title="Meetings by sales executive" names={salesTeam} meetings={meetings} field="salesExecutive" />
              <ReportCard title="Meetings by technical person" names={technicalTeam} meetings={meetings} field="technicalPerson" />
              <div className="card">
                <div className="section-title"><h3>Conflict report</h3></div>
                <MeetingList meetings={meetings.filter((meeting) => meeting.status === "Conflict")} onEdit={openDetails} />
              </div>
            </div>
          )}

          {tab === "User Access" && currentUser.role === "Admin" && (
            <div className="grid content-grid">
              <div className="card">
                <div className="section-title"><h3>Assign user ID and password</h3></div>
                <UserAccountForm onSave={saveUserAccount} />
              </div>
              <div className="card">
                <div className="section-title"><h3>User accounts</h3></div>
                <div className="list">
                  {userAccounts.map((user) => (
                    <div className="meeting-row" key={user.email}>
                      <span className="badge" style={{ background: user.role === "Admin" ? "#14b8a6" : "#bfdbfe" }}>{user.role}</span>
                      <strong>{user.name}</strong>
                      <span className="meeting-meta">{user.email}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === "Admin" && currentUser.role === "Admin" && (
            <div className="grid content-grid">
              <div className="card">
                <div className="section-title"><h3>Role-based access</h3></div>
                {["Only Admin can assign user IDs and passwords", "All admin-created users can create meetings", "Sales and Technical users can view shared schedules and availability"].map((item) => <div className="activity" key={item}>{item}</div>)}
              </div>
              <div className="card">
                <div className="section-title"><h3>Integration status</h3></div>
                {["Admin login: admin@gmail.com", "User login: controlled by Admin-created credentials", "PostgreSQL schema includes users, sessions, permissions, meetings, attendees, attachments, reports, logs"].map((item) => <div className="activity" key={item}>{item}</div>)}
              </div>
              <div className="card wide">
                <div className="section-title"><h3>All meeting details</h3><span>{meetings.length} total</span></div>
                <AdminMeetingRegister meetings={meetings} onEdit={openDetails} />
              </div>
            </div>
          )}
        </main>
      </div>
      <MeetingDetailModal meeting={detailMeeting} currentUser={currentUser} onClose={() => setDetailMeeting(null)} onEdit={openEdit} />
      <MeetingForm open={drawerOpen} selected={selected} meetings={meetings} onClose={() => setDrawerOpen(false)} onSave={saveMeeting} />
    </ThemeProvider>
  );
}

function FilterSelect({ label, value, options, onChange }) {
  return (
    <div className="field">
      <label>{label}</label>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
  );
}

function LoginScreen({ dark, setDark, users, onLogin }) {
  const [mode, setMode] = React.useState("Admin");
  const [email, setEmail] = React.useState(defaultUsers[0].email);
  const [password, setPassword] = React.useState(defaultUsers[0].password);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    setEmail(mode === "Admin" ? defaultUsers[0].email : "");
    setPassword(mode === "Admin" ? defaultUsers[0].password : "");
    setError("");
  }, [mode]);

  const submit = (event) => {
    event.preventDefault();
    const user = users.find((item) => item.email.toLowerCase() === email.toLowerCase() && item.password === password);
    if (!user) {
      setError("Invalid email or password.");
      return;
    }
    if (mode === "Admin" && user.role !== "Admin") {
      setError("Use an admin account for admin login.");
      return;
    }
    if (mode === "User" && user.role === "Admin") {
      setError("Use the admin login for admin accounts.");
      return;
    }
    onLogin({ name: user.name, email: user.email, role: user.role });
  };

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <div>
          <p className="eyebrow">Secure access</p>
          <h1>Sales Calendar Login</h1>
          <p>Choose admin login for system control, or user login for sales and technical scheduling access.</p>
        </div>
        <div className="login-tabs">
          <button className={mode === "Admin" ? "active" : ""} onClick={() => setMode("Admin")}>Admin Login</button>
          <button className={mode === "User" ? "active" : ""} onClick={() => setMode("User")}>User Login</button>
        </div>
        <form className="login-form" onSubmit={submit}>
          <div className="field">
            <label>Email</label>
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
          {error && <div className="warning"><strong>{error}</strong></div>}
          <button className="button primary" type="submit">Login</button>
        </form>
        <div className="login-help">
          <strong>Login rule</strong>
          <span>Admin: admin@gmail.com / admin123</span>
          <span>Sales and technical users can login only after the admin assigns their ID and password.</span>
        </div>
        <FormControlLabel control={<Switch checked={dark} onChange={(event) => setDark(event.target.checked)} />} label="Dark" />
      </section>
    </main>
  );
}

function UserAccountForm({ onSave }) {
  const [form, setForm] = React.useState({
    name: "",
    email: "",
    password: "",
    role: "Sales Team",
  });
  const [message, setMessage] = React.useState("");

  const update = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const submit = (event) => {
    event.preventDefault();
    if (!form.name || !form.email || form.password.length < 6) {
      setMessage("Enter name, user ID/email, and a password with at least 6 characters.");
      return;
    }
    const error = onSave(form);
    if (error) {
      setMessage(error);
      return;
    }
    setMessage("User ID and password saved successfully.");
    setForm({ name: "", email: "", password: "", role: "Sales Team" });
  };

  return (
    <form className="login-form" onSubmit={submit}>
      <div className="field">
        <label>Name</label>
        <input value={form.name} onChange={(event) => update("name", event.target.value)} placeholder="User name" />
      </div>
      <div className="field">
        <label>User ID / Email</label>
        <input type="email" value={form.email} onChange={(event) => update("email", event.target.value)} placeholder="user@company.com" />
      </div>
      <div className="field">
        <label>Password</label>
        <input type="password" value={form.password} onChange={(event) => update("password", event.target.value)} placeholder="Minimum 6 characters" />
      </div>
      <div className="field">
        <label>Role</label>
        <select value={form.role} onChange={(event) => update("role", event.target.value)}>
          <option>Sales Team</option>
          <option>Technical Team</option>
        </select>
      </div>
      {message && <div className="activity">{message}</div>}
      <button className="button primary" type="submit">Save User Login</button>
    </form>
  );
}

function MeetingList({ meetings, onEdit }) {
  if (!meetings.length) return <p style={{ color: "var(--muted)" }}>No meetings found.</p>;
  return (
    <div className="list">
      {meetings.map((meeting) => (
        <button className="meeting-row" key={meeting.id} onClick={() => onEdit(meeting)}>
          <span className="badge" style={{ background: eventColor(meeting), color: meeting.manual ? "#1f2937" : "#ffffff" }}>{meeting.manual ? "Manual Event" : meeting.status}</span>
          <strong>{meeting.title}</strong>
          <span className="meeting-meta">
            <span>{meeting.date} {meeting.startTime}-{meeting.endTime}</span>
            <span>{meeting.salesExecutive}</span>
            <span>{meeting.technicalPerson}</span>
          </span>
        </button>
      ))}
    </div>
  );
}

function AdminMeetingRegister({ meetings, onEdit }) {
  if (!meetings.length) return <p style={{ color: "var(--muted)" }}>No meetings found.</p>;
  const sortedMeetings = [...meetings].sort((a, b) => `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`));
  return (
    <div className="admin-meeting-register">
      {sortedMeetings.map((meeting) => (
        <button className="admin-meeting-card" key={meeting.id} onClick={() => onEdit(meeting)}>
          <div className="admin-meeting-head">
            <div>
              <span className="badge" style={{ background: eventColor(meeting), color: meeting.manual ? "#1f2937" : "#ffffff" }}>{meeting.manual ? "Manual Event" : meeting.status}</span>
              <strong>{meeting.title}</strong>
            </div>
            <span>{meeting.date} {meeting.startTime}-{meeting.endTime}</span>
          </div>
          <div className="admin-detail-grid">
            <span><b>Created by</b>{meeting.createdBy || "Unknown"}</span>
            <span><b>Creator ID</b>{meeting.createdByEmail || "Not captured"}</span>
            <span><b>Customer</b>{meeting.customerName || "Not applicable"}</span>
            <span><b>Company</b>{meeting.companyName || "Not applicable"}</span>
            <span><b>Type</b>{meeting.type}</span>
            <span><b>Mode</b>{meeting.mode}</span>
            <span><b>Sales Executive</b>{meeting.salesExecutive}</span>
            <span><b>Technical Person</b>{meeting.technicalPerson}</span>
            <span><b>Priority</b>{meeting.priority}</span>
            <span><b>Time Zone</b>{meeting.timeZone}</span>
            <span><b>Location</b>{meeting.location || "Not provided"}</span>
            <span><b>Meeting Link</b>{meeting.meetLink || "Not provided"}</span>
            <span><b>Emails</b>{meeting.emails || "Not provided"}</span>
            <span><b>Attachments</b>{meeting.attachments || "None"}</span>
            <span className="wide"><b>Notes</b>{meeting.notes || "No notes"}</span>
          </div>
        </button>
      ))}
    </div>
  );
}

function ReportCard({ title, names, meetings, field }) {
  const max = Math.max(1, ...names.map((name) => meetings.filter((meeting) => meeting[field] === name).length));
  return (
    <div className="card">
      <div className="section-title"><h3>{title}</h3></div>
      <div className="list">
        {names.map((name) => {
          const count = meetings.filter((meeting) => meeting[field] === name).length;
          return (
            <div key={name}>
              <div className="resource"><span>{name}</span><strong>{count}</strong></div>
              <div className="bar"><span style={{ width: `${(count / max) * 100}%` }} /></div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
