
CREATE POLICY "PO docs read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'po-documents' AND public.is_staff(auth.uid()));
CREATE POLICY "PO docs write" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'po-documents' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Design files read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'design-files' AND public.has_any_role(auth.uid(), ARRAY['admin','designer','production']::public.app_role[]));
CREATE POLICY "Design files write" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'design-files' AND public.has_any_role(auth.uid(), ARRAY['admin','designer']::public.app_role[]));
CREATE POLICY "QC evidence read" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'qc-evidence' AND public.is_staff(auth.uid()));
CREATE POLICY "QC evidence write" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'qc-evidence' AND public.has_any_role(auth.uid(), ARRAY['admin','qc']::public.app_role[]));
