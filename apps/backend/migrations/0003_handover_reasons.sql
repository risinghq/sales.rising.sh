-- These two said that staff held the conversation, not why it needed a person.
UPDATE conversations
SET handover_reason = NULL
WHERE handover_reason IN ('Manual takeover by agent', 'agent_assigned');
