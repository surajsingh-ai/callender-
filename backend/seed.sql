BEGIN;

UPDATE users
SET
  name = 'Admin',
  email = 'admin@gmail.com',
  password_hash = encode(digest('admin123', 'sha256'), 'hex'),
  role = 'Admin',
  auth_provider = 'email',
  active = TRUE
WHERE id = '00000000-0000-0000-0000-000000000001'
   OR email = 'admin@example.com';

INSERT INTO users (id, name, email, password_hash, role, auth_provider, active)
VALUES
  ('00000000-0000-0000-0000-000000000001', 'Admin', 'admin@gmail.com', encode(digest('admin123', 'sha256'), 'hex'), 'Admin', 'email', TRUE),
  ('00000000-0000-0000-0000-000000000011', 'Asha Menon', 'asha.menon@example.com', NULL, 'Sales Team', 'email', TRUE),
  ('00000000-0000-0000-0000-000000000012', 'Rohan Shah', 'rohan.shah@example.com', NULL, 'Sales Team', 'email', TRUE),
  ('00000000-0000-0000-0000-000000000013', 'Maya Iyer', 'maya.iyer@example.com', NULL, 'Sales Team', 'email', TRUE),
  ('00000000-0000-0000-0000-000000000014', 'Vikram Rao', 'vikram.rao@example.com', NULL, 'Sales Team', 'email', TRUE),
  ('00000000-0000-0000-0000-000000000021', 'Neel Patel', 'neel.patel@example.com', NULL, 'Technical Team', 'email', TRUE),
  ('00000000-0000-0000-0000-000000000022', 'Kavya Nair', 'kavya.nair@example.com', NULL, 'Technical Team', 'email', TRUE),
  ('00000000-0000-0000-0000-000000000023', 'Ibrahim Khan', 'ibrahim.khan@example.com', NULL, 'Technical Team', 'email', TRUE),
  ('00000000-0000-0000-0000-000000000024', 'Tara Singh', 'tara.singh@example.com', NULL, 'Technical Team', 'email', TRUE)
ON CONFLICT (email) DO UPDATE SET
  name = EXCLUDED.name,
  password_hash = EXCLUDED.password_hash,
  role = EXCLUDED.role,
  auth_provider = EXCLUDED.auth_provider,
  active = EXCLUDED.active;

INSERT INTO role_permissions (id, role, permission_key, allowed)
VALUES
  ('01000000-0000-0000-0000-000000000001', 'Admin', 'users.manage', TRUE),
  ('01000000-0000-0000-0000-000000000002', 'Admin', 'meetings.manage_all', TRUE),
  ('01000000-0000-0000-0000-000000000003', 'Admin', 'conflicts.override', TRUE),
  ('01000000-0000-0000-0000-000000000004', 'Admin', 'reports.view', TRUE),
  ('01000000-0000-0000-0000-000000000005', 'Sales Team', 'meetings.create', TRUE),
  ('01000000-0000-0000-0000-000000000006', 'Sales Team', 'availability.view', TRUE),
  ('01000000-0000-0000-0000-000000000007', 'Technical Team', 'assigned_meetings.view', TRUE),
  ('01000000-0000-0000-0000-000000000008', 'Technical Team', 'meeting_status.update', TRUE)
ON CONFLICT (role, permission_key) DO UPDATE SET
  allowed = EXCLUDED.allowed;

INSERT INTO meetings (
  id,
  title,
  customer_name,
  company_name,
  meeting_type,
  meeting_date,
  start_time,
  end_time,
  time_zone,
  sales_executive,
  technical_person,
  meeting_mode,
  meeting_location,
  google_meet_link,
  notes,
  priority,
  status,
  manual_event,
  created_by
)
VALUES
  (
    '10000000-0000-0000-0000-000000000001',
    'Acme CRM Product Demo',
    'Priya Thomas',
    'Acme Retail',
    'Product Demo',
    CURRENT_DATE,
    '10:00',
    '11:00',
    'Asia/Kolkata',
    'Asha Menon',
    'Neel Patel',
    'Online',
    'Google Meet',
    'https://meet.google.com/demo-acme',
    'Focus on inventory module and reporting.',
    'High',
    'Upcoming',
    FALSE,
    '00000000-0000-0000-0000-000000000011'
  ),
  (
    '10000000-0000-0000-0000-000000000002',
    'Northstar Installation',
    'Arun Das',
    'Northstar Logistics',
    'Installation',
    CURRENT_DATE + INTERVAL '1 day',
    '14:00',
    '16:00',
    'Asia/Kolkata',
    'Rohan Shah',
    'Kavya Nair',
    'Offline',
    'Client office',
    NULL,
    'Bring deployment checklist.',
    'Critical',
    'Upcoming',
    FALSE,
    '00000000-0000-0000-0000-000000000012'
  ),
  (
    '10000000-0000-0000-0000-000000000003',
    'Technical Team Training Block',
    NULL,
    'Internal',
    'Training Session',
    CURRENT_DATE,
    '16:30',
    '17:30',
    'Asia/Kolkata',
    'Maya Iyer',
    'Ibrahim Khan',
    'Online',
    'Conference bridge',
    NULL,
    'Manual calendar block.',
    'Medium',
    'Upcoming',
    TRUE,
    '00000000-0000-0000-0000-000000000013'
  ),
  (
    '10000000-0000-0000-0000-000000000004',
    'Quarterly Review Meeting',
    'Leena George',
    'Orbit Finance',
    'Review Meeting',
    CURRENT_DATE + INTERVAL '2 days',
    '11:30',
    '12:30',
    'Asia/Kolkata',
    'Vikram Rao',
    'Tara Singh',
    'Online',
    'Google Meet',
    'https://meet.google.com/review-orbit',
    'Review success metrics and renewal risks.',
    'High',
    'Upcoming',
    FALSE,
    '00000000-0000-0000-0000-000000000014'
  ),
  (
    '10000000-0000-0000-0000-000000000005',
    'Company Holiday Block',
    NULL,
    'Internal',
    'Holiday blocking',
    CURRENT_DATE + INTERVAL '5 days',
    '09:00',
    '18:00',
    'Asia/Kolkata',
    'Asha Menon',
    'Neel Patel',
    'Offline',
    'Office closed',
    NULL,
    'Manual event that participates in conflict detection.',
    'Low',
    'Upcoming',
    TRUE,
    '00000000-0000-0000-0000-000000000001'
  )
ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  customer_name = EXCLUDED.customer_name,
  company_name = EXCLUDED.company_name,
  meeting_type = EXCLUDED.meeting_type,
  meeting_date = EXCLUDED.meeting_date,
  start_time = EXCLUDED.start_time,
  end_time = EXCLUDED.end_time,
  time_zone = EXCLUDED.time_zone,
  sales_executive = EXCLUDED.sales_executive,
  technical_person = EXCLUDED.technical_person,
  meeting_mode = EXCLUDED.meeting_mode,
  meeting_location = EXCLUDED.meeting_location,
  google_meet_link = EXCLUDED.google_meet_link,
  notes = EXCLUDED.notes,
  priority = EXCLUDED.priority,
  status = EXCLUDED.status,
  manual_event = EXCLUDED.manual_event,
  created_by = EXCLUDED.created_by,
  updated_at = now();

INSERT INTO meeting_attendees (id, meeting_id, email, attendee_type)
VALUES
  ('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'priya@acme.example', 'Customer'),
  ('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'neel.patel@example.com', 'Technical'),
  ('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', 'ops@northstar.example', 'Customer'),
  ('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000002', 'kavya.nair@example.com', 'Technical'),
  ('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000003', 'team@example.com', 'Internal'),
  ('20000000-0000-0000-0000-000000000006', '10000000-0000-0000-0000-000000000004', 'leena@orbit.example', 'Customer'),
  ('20000000-0000-0000-0000-000000000007', '10000000-0000-0000-0000-000000000005', 'team@example.com', 'Internal')
ON CONFLICT DO NOTHING;

INSERT INTO meeting_attachments (id, meeting_id, file_name, file_url, uploaded_by)
VALUES
  ('21000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Acme demo agenda', 'https://drive.google.com/example/acme-agenda', '00000000-0000-0000-0000-000000000011'),
  ('21000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'Installation checklist', 'https://drive.google.com/example/install-checklist', '00000000-0000-0000-0000-000000000012')
ON CONFLICT DO NOTHING;

INSERT INTO calendar_events (id, meeting_id, provider, provider_event_id, sync_status, last_synced_at)
VALUES
  ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'google', 'demo-acme-seed', 'pending', NULL),
  ('30000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'google', 'northstar-install-seed', 'pending', NULL),
  ('30000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'google', 'training-block-seed', 'pending', NULL),
  ('30000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000004', 'google', 'orbit-review-seed', 'pending', NULL),
  ('30000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000005', 'google', 'holiday-block-seed', 'pending', NULL)
ON CONFLICT (provider, provider_event_id) DO UPDATE SET
  meeting_id = EXCLUDED.meeting_id,
  sync_status = EXCLUDED.sync_status;

INSERT INTO google_oauth_tokens (id, user_id, google_subject, access_token_encrypted, refresh_token_encrypted, scope, expires_at)
VALUES
  ('31000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'google-admin-demo', NULL, NULL, 'calendar email profile', now() + INTERVAL '1 hour')
ON CONFLICT (user_id, google_subject) DO UPDATE SET
  scope = EXCLUDED.scope,
  expires_at = EXCLUDED.expires_at,
  updated_at = now();

INSERT INTO conflict_reports (id, meeting_id, conflicting_meeting_id, assigned_person, reason, suggested_slots)
VALUES
  ('32000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', 'Neel Patel', 'Manual holiday block can conflict with customer meetings if scheduled on the same day.', '["11:00-12:00", "12:00-13:00"]')
ON CONFLICT DO NOTHING;

INSERT INTO notifications (id, user_id, meeting_id, message, channel)
VALUES
  ('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000001', 'Acme CRM Product Demo created and queued for Google Calendar sync.', 'in_app'),
  ('40000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000002', 'Northstar Installation assigned to Kavya Nair.', 'in_app'),
  ('40000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000013', '10000000-0000-0000-0000-000000000003', 'Technical Team Training Block added as a manual event.', 'in_app'),
  ('40000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000005', 'Company Holiday Block added to shared calendar.', 'in_app')
ON CONFLICT DO NOTHING;

INSERT INTO email_outbox (id, notification_id, recipient_email, subject, body, status)
VALUES
  ('41000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', 'priya@acme.example', 'Calendar invitation: Acme CRM Product Demo', 'Your demo meeting has been scheduled.', 'pending'),
  ('41000000-0000-0000-0000-000000000002', '40000000-0000-0000-0000-000000000002', 'ops@northstar.example', 'Calendar invitation: Northstar Installation', 'Your installation meeting has been scheduled.', 'pending')
ON CONFLICT DO NOTHING;

INSERT INTO activity_logs (id, actor_id, meeting_id, action, metadata)
VALUES
  ('50000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', '10000000-0000-0000-0000-000000000001', 'meeting.created', '{"source": "seed"}'),
  ('50000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000012', '10000000-0000-0000-0000-000000000002', 'meeting.created', '{"source": "seed"}'),
  ('50000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000013', '10000000-0000-0000-0000-000000000003', 'manual_event.created', '{"source": "seed"}'),
  ('50000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000014', '10000000-0000-0000-0000-000000000004', 'meeting.created', '{"source": "seed"}'),
  ('50000000-0000-0000-0000-000000000005', '00000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000005', 'manual_event.created', '{"source": "seed"}')
ON CONFLICT DO NOTHING;

COMMIT;
