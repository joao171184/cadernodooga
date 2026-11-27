DROP POLICY IF EXISTS "Authenticated can read permissions" ON public.role_permissions;
CREATE POLICY "Users read own role permissions" ON public.role_permissions FOR SELECT TO authenticated
USING (
  role IN (SELECT ur.role FROM public.user_roles ur WHERE ur.user_id = (select auth.uid()))
  OR public.has_role((select auth.uid()), 'admin'::public.app_role)
  OR public.is_super_admin((select auth.uid()))
);
DROP POLICY IF EXISTS "Public reads ad settings" ON public.ad_settings;
CREATE POLICY "Public reads ad settings" ON public.ad_settings FOR SELECT TO anon, authenticated USING (id = true);
DROP POLICY IF EXISTS "Public read parceiro images" ON storage.objects;
CREATE POLICY "Admins read parceiro images" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'parceiros' AND public.is_ads_admin());