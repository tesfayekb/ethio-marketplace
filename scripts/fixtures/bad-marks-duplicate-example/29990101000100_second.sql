-- Self-test fixture for the one-mark-per-file guard (cursor-stage3-b2): the same mark as
-- its sibling.
INSERT INTO public.migration_marks (version) VALUES ('29990102000000') ON CONFLICT DO NOTHING;
