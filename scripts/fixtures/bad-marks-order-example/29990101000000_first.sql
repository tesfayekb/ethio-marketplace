-- Self-test fixture for the mark-order guard (cursor-stage3-b2): this file's mark sorts
-- after its later-named sibling's. The guard must refuse the later-named file.
INSERT INTO public.migration_marks (version) VALUES ('29990103000000') ON CONFLICT DO NOTHING;
