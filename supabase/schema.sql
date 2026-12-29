-- Connec Alumni Warm-Intro MVP — Supabase Postgres Schema
-- Project: connec (ap-south-1)
-- Defense-in-depth: RLS enabled on all public tables, direct anon/authenticated access revoked.

CREATE TABLE IF NOT EXISTS public.users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  phone_hash TEXT UNIQUE,
  school TEXT NOT NULL DEFAULT 'DPS Pilot',
  batch TEXT NOT NULL,
  college TEXT,
  college_batch TEXT,
  role TEXT NOT NULL,
  blind_title TEXT NOT NULL,
  organization TEXT,
  share_org BOOLEAN NOT NULL DEFAULT FALSE,
  city TEXT NOT NULL,
  domain TEXT NOT NULL,
  is_alumni BOOLEAN NOT NULL DEFAULT TRUE,
  skills_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  snoozed BOOLEAN NOT NULL DEFAULT FALSE,
  invited_by TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  invite_quota INTEGER NOT NULL DEFAULT 5,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.password_resets (
  token_hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.login_otps (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.invites (
  code TEXT PRIMARY KEY,
  created_by TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  batch_hint TEXT,
  max_uses INTEGER NOT NULL DEFAULT 1,
  uses_count INTEGER NOT NULL DEFAULT 0,
  used_by TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.edges (
  id TEXT PRIMARY KEY,
  user_a TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  user_b TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  origin TEXT NOT NULL CHECK (origin IN ('direct', 'contact_sync', 'graduated')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_a, user_b)
);

CREATE TABLE IF NOT EXISTS public.intro_requests (
  id TEXT PRIMARY KEY,
  requester_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  connector_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  target_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  goal TEXT NOT NULL,
  note TEXT NOT NULL,
  connector_note TEXT,
  time_ask TEXT NOT NULL DEFAULT '15-min call',
  status TEXT NOT NULL CHECK (status IN (
    'pending_connector',
    'pending_target',
    'accepted',
    'declined',
    'completed',
    'graduated'
  )),
  helpful_rated BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.intro_messages (
  id TEXT PRIMARY KEY,
  intro_id TEXT NOT NULL REFERENCES public.intro_requests(id) ON DELETE CASCADE,
  sender_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.score_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  batch TEXT,
  is_alumni BOOLEAN NOT NULL DEFAULT TRUE,
  event_type TEXT NOT NULL,
  points INTEGER NOT NULL,
  intro_id TEXT REFERENCES public.intro_requests(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.needs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  details TEXT NOT NULL,
  domain TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'solved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.notifications (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'info',
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_contacts (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  contact_name TEXT NOT NULL,
  phone_display TEXT NOT NULL,
  phone_hash TEXT NOT NULL,
  tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  matched_user_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
  invited_code TEXT REFERENCES public.invites(code) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (owner_id, phone_hash)
);

CREATE INDEX IF NOT EXISTS idx_users_invited_by ON public.users(invited_by);
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON public.sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_invites_created_by ON public.invites(created_by);
CREATE INDEX IF NOT EXISTS idx_invites_used_by ON public.invites(used_by);
CREATE INDEX IF NOT EXISTS idx_edges_user_b ON public.edges(user_b);
CREATE INDEX IF NOT EXISTS idx_intro_requester ON public.intro_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_intro_connector ON public.intro_requests(connector_id);
CREATE INDEX IF NOT EXISTS idx_intro_target ON public.intro_requests(target_id);
CREATE INDEX IF NOT EXISTS idx_intro_messages_intro_id ON public.intro_messages(intro_id);
CREATE INDEX IF NOT EXISTS idx_intro_messages_sender_id ON public.intro_messages(sender_id);
CREATE INDEX IF NOT EXISTS idx_score_events_user_id ON public.score_events(user_id);
CREATE INDEX IF NOT EXISTS idx_score_events_intro_id ON public.score_events(intro_id);
CREATE INDEX IF NOT EXISTS idx_needs_user_id ON public.needs(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_user_contacts_matched_user_id ON public.user_contacts(matched_user_id);
CREATE INDEX IF NOT EXISTS idx_user_contacts_invited_code ON public.user_contacts(invited_code);

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.edges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.intro_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.intro_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.score_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.needs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_contacts ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
  public.users,
  public.sessions,
  public.invites,
  public.edges,
  public.intro_requests,
  public.intro_messages,
  public.score_events,
  public.needs,
  public.notifications,
  public.user_contacts
FROM anon, authenticated;
