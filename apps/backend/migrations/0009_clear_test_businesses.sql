-- Every business so far was a trial of ours. This clears them with all they
-- own, including the model keys that migration 0007 left unread.
DELETE FROM tenants;
DELETE FROM notification_traces;
DELETE FROM audit_log;

-- An account that belongs to no business cannot log in, and its email could not
-- sign up again. Only the platform operators stay, with their sessions and API
-- tokens.
UPDATE users SET created_by = NULL;
DELETE FROM users WHERE is_platform_operator = 0;
