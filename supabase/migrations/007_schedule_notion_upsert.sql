-- Unique constraint for Notion event upsert (user_id + notion_page_id)
ALTER TABLE schedule_events
  ADD CONSTRAINT schedule_events_user_notion_unique
  UNIQUE (user_id, notion_page_id);
