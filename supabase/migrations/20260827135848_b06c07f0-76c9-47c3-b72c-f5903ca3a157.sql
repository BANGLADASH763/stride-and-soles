
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

DROP POLICY "reviews public read" ON public.reviews;
CREATE POLICY "reviews anon read approved" ON public.reviews FOR SELECT TO anon USING (is_approved);
CREATE POLICY "reviews auth read" ON public.reviews FOR SELECT TO authenticated USING (is_approved OR user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
