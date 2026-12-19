-- Self-test fixture for the mark guards (cursor-stage3-b2): a mark of its own, after its
-- sibling's, as its name is.
INSERT INTO public.migration_marks (version) VALUES ('29990102000100') ON CONFLICT DO NOTHING;
