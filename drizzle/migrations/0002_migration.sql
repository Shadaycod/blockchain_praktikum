
REVOKE EXECUTE ON FUNCTION public.handle_new_user(), public.on_design_approval(), public.on_design_revision(), public.write_audit_log() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role), public.has_any_role(uuid, public.app_role[]), public.is_staff(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role), public.has_any_role(uuid, public.app_role[]), public.is_staff(uuid) TO authenticated;
