-- Self-test fixture for the mark-order guard (cursor-stage3-b2): named after its sibling,
-- marked before it.
INSERT INTO public.migration_marks (version) VALUES ('29990102000000') ON CONFLICT DO NOTHING;
