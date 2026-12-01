-- CLOSERS: each redeclared function's grants restated as they stand live (nothing widens)
REVOKE ALL ON FUNCTION public.admin_delete_category_core(uuid, text) FROM PUBLIC, anon, authenticated;
