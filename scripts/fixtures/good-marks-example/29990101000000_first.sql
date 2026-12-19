-- Self-test fixture for the mark guards (cursor-stage3-b2): a mark of its own, in the
-- order of the names. The guards must pass it and its sibling.
INSERT INTO public.migration_marks (version) VALUES ('29990102000000') ON CONFLICT DO NOTHING;
