-- ================================================================
-- FitUs Database Migration: Scale, Indexing & Audit Log Hardening
-- Version: 20260822000001
-- ================================================================

-- 1. High-Volume Performance Indexes
CREATE INDEX IF NOT EXISTS idx_meal_logs_user_date ON meal_logs(user_id, logged_at DESC);
CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_date ON workout_sessions(user_id, completed_at DESC);
CREATE INDEX IF NOT EXISTS idx_daily_checkins_user_date ON daily_checkins(user_id, date DESC);
CREATE INDEX IF NOT EXISTS idx_monitoring_events_user_type ON monitoring_events(user_id, event_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_weekly_reviews_user_date ON weekly_reviews(user_id, start_date DESC);
CREATE INDEX IF NOT EXISTS idx_nutrition_target_history_user ON nutrition_target_history(user_id, created_at DESC);

-- 2. Soft-Deletion Columns for GDPR / DPDPA Grace Periods
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE meal_logs ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE workout_sessions ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE daily_checkins ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

-- 3. Audit Logs Table (Immutable append-only ledger for AI decisions & security events)
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users NOT NULL,
  event_name TEXT NOT NULL,           -- e.g. 'TARGET_RECALCULATION', 'VOICE_PARSE', 'SECURITY_RATE_LIMIT'
  performed_by TEXT NOT NULL,         -- 'SYSTEM_DETERMINISTIC_ENGINE', 'GEMINI_FLASH_AGENT', 'USER'
  payload JSONB NOT NULL,             -- Before/after diffs, inputs, confidence scores
  ip_hash TEXT,                       -- One-way salted hash of IP (privacy preserving)
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Index audit logs by user and time
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_time ON audit_logs(user_id, created_at DESC);

-- Enable RLS on audit logs
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Users can read their own audit logs, but NEVER modify or delete them
CREATE POLICY "Users can view own audit logs"
  ON audit_logs FOR SELECT
  USING (auth.uid() = user_id);

-- System can insert audit logs
CREATE POLICY "System can insert audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Prevent update/delete on audit logs (tamper-proof)
CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'Audit logs are immutable and cannot be updated or deleted.';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_audit_log_mutation ON audit_logs;
CREATE TRIGGER trg_prevent_audit_log_mutation
BEFORE UPDATE OR DELETE ON audit_logs
FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_mutation();
