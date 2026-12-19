-- Self-test fixture for the one-mark-per-file guard (cursor-stage3-b2): this file and its
-- sibling declare one mark. The guard must refuse the later-named file.
INSERT INTO public.migration_marks (version) VALUES ('29990102000000') ON CONFLICT DO NOTHING;
