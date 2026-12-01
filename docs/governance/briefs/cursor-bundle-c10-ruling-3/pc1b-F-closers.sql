-- CLOSERS: each redeclared function's grants restated as they stand live (nothing widens)
REVOKE ALL ON FUNCTION public.admin_set_market(text, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_market(text, jsonb) TO authenticated;
GRANT ALL ON FUNCTION public.admin_set_market(text, jsonb) TO service_role;
REVOKE ALL ON FUNCTION public.admin_upsert_country(text, text, text, text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_upsert_country(text, text, text, text, integer) TO authenticated;
GRANT ALL ON FUNCTION public.admin_upsert_country(text, text, text, text, integer) TO service_role;
REVOKE ALL ON FUNCTION public.admin_set_pause(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_pause(text, boolean) TO authenticated;
GRANT ALL ON FUNCTION public.admin_set_pause(text, boolean) TO service_role;
REVOKE ALL ON FUNCTION public.admin_job_resume(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_job_resume(text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_job_resume(text) TO service_role;
REVOKE ALL ON FUNCTION public.admin_jobs_health() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_jobs_health() TO authenticated;
GRANT ALL ON FUNCTION public.admin_jobs_health() TO service_role;
REVOKE ALL ON FUNCTION public.admin_job_health(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_job_health(text) TO authenticated;
GRANT ALL ON FUNCTION public.admin_job_health(text) TO service_role;
