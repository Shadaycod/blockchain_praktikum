
-- ===== Enums =====
CREATE TYPE public.app_role AS ENUM ('admin','designer','production','qc','warehouse');
CREATE TYPE public.po_status AS ENUM ('submitted','validated','rejected','confirmed','cancelled');
CREATE TYPE public.co_status AS ENUM ('awaiting_design','design_approved','in_production','completed','cancelled');
CREATE TYPE public.design_status AS ENUM ('draft','submitted','approved','changes_requested');
CREATE TYPE public.approval_decision AS ENUM ('approved','changes_requested');
CREATE TYPE public.batch_status AS ENUM ('planned','in_progress','on_hold','completed','cancelled');
CREATE TYPE public.qc_result AS ENUM ('pass','partial','reject');
CREATE TYPE public.warehouse_txn_type AS ENUM ('inbound','outbound','adjustment');
CREATE TYPE public.shipment_status AS ENUM ('preparing','dispatched','in_transit','delivered','cancelled');
CREATE TYPE public.chain_status AS ENUM ('pending','confirmed','failed','mock');

-- ===== Profiles & roles =====
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  email text,
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles, public.user_roles TO authenticated;
GRANT ALL ON public.profiles, public.user_roles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
CREATE OR REPLACE FUNCTION public.has_any_role(_user_id uuid, _roles public.app_role[])
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = ANY(_roles))
$$;
CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id)
$$;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role), public.has_any_role(uuid, public.app_role[]), public.is_staff(uuid) TO authenticated;

CREATE POLICY "Staff view profiles" ON public.profiles FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.is_staff(auth.uid()));
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid()) WITH CHECK (id = auth.uid());
CREATE POLICY "View own roles or admin" ON public.user_roles FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins insert roles" ON public.user_roles FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins update roles" ON public.user_roles FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admins delete roles" ON public.user_roles FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(),'admin') AND user_id <> auth.uid());

-- signup: profile + first user becomes admin
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, email, avatar_url)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name'), NEW.email, NEW.raw_user_meta_data->>'avatar_url');
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'admin');
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ===== Master data =====
CREATE TABLE public.customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  name text NOT NULL,
  contact_name text,
  email text,
  phone text,
  address text,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sku text NOT NULL UNIQUE,
  name text NOT NULL,
  category text,
  unit text NOT NULL DEFAULT 'pcs',
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ===== Orders =====
CREATE TABLE public.purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  po_number text NOT NULL UNIQUE,
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  status public.po_status NOT NULL DEFAULT 'submitted',
  due_date date,
  notes text,
  document_path text,
  validated_by uuid,
  validated_at timestamptz,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_po_customer ON public.purchase_orders(customer_id);
CREATE INDEX idx_po_status ON public.purchase_orders(status);
CREATE TABLE public.po_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  po_id uuid NOT NULL REFERENCES public.purchase_orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price numeric(14,2) NOT NULL DEFAULT 0 CHECK (unit_price >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (po_id, product_id)
);
CREATE TABLE public.confirm_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  co_number text NOT NULL UNIQUE,
  po_id uuid NOT NULL UNIQUE REFERENCES public.purchase_orders(id) ON DELETE RESTRICT,
  status public.co_status NOT NULL DEFAULT 'awaiting_design',
  notes text,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- ===== Design =====
CREATE TABLE public.designs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  confirm_order_id uuid NOT NULL REFERENCES public.confirm_orders(id) ON DELETE CASCADE,
  title text NOT NULL,
  assigned_to uuid,
  status public.design_status NOT NULL DEFAULT 'draft',
  current_revision integer NOT NULL DEFAULT 0 CHECK (current_revision >= 0),
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_designs_co ON public.designs(confirm_order_id);
CREATE TABLE public.design_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  design_id uuid NOT NULL REFERENCES public.designs(id) ON DELETE CASCADE,
  revision_no integer NOT NULL CHECK (revision_no > 0),
  file_path text NOT NULL,
  notes text,
  uploaded_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (design_id, revision_no)
);
CREATE TABLE public.design_approvals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  design_id uuid NOT NULL REFERENCES public.designs(id) ON DELETE CASCADE,
  revision_id uuid NOT NULL REFERENCES public.design_revisions(id) ON DELETE CASCADE,
  decision public.approval_decision NOT NULL,
  comments text,
  decided_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ===== Production & QC =====
CREATE TABLE public.production_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_code text NOT NULL UNIQUE,
  tracking_code text NOT NULL UNIQUE DEFAULT ('TC-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,10))),
  confirm_order_id uuid NOT NULL REFERENCES public.confirm_orders(id) ON DELETE RESTRICT,
  design_id uuid NOT NULL REFERENCES public.designs(id) ON DELETE RESTRICT,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  planned_qty integer NOT NULL CHECK (planned_qty > 0),
  actual_qty integer NOT NULL DEFAULT 0 CHECK (actual_qty >= 0),
  progress integer NOT NULL DEFAULT 0 CHECK (progress BETWEEN 0 AND 100),
  status public.batch_status NOT NULL DEFAULT 'planned',
  started_at timestamptz,
  completed_at timestamptz,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_batches_status ON public.production_batches(status);
CREATE TABLE public.production_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES public.production_batches(id) ON DELETE CASCADE,
  milestone text NOT NULL,
  quantity integer CHECK (quantity >= 0),
  notes text,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.qc_inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES public.production_batches(id) ON DELETE RESTRICT,
  qty_checked integer NOT NULL CHECK (qty_checked > 0),
  qty_passed integer NOT NULL CHECK (qty_passed >= 0),
  qty_failed integer NOT NULL CHECK (qty_failed >= 0),
  result public.qc_result NOT NULL,
  is_reinspection boolean NOT NULL DEFAULT false,
  evidence_path text,
  notes text,
  inspected_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (qty_passed + qty_failed = qty_checked)
);
CREATE INDEX idx_qc_batch ON public.qc_inspections(batch_id);

-- ===== Warehouse & shipments =====
CREATE TABLE public.warehouse_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  batch_id uuid NOT NULL REFERENCES public.production_batches(id) ON DELETE RESTRICT,
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE RESTRICT,
  txn_type public.warehouse_txn_type NOT NULL,
  quantity integer NOT NULL CHECK (quantity <> 0),
  reference text,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_wh_batch ON public.warehouse_transactions(batch_id);
CREATE TABLE public.shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_no text NOT NULL UNIQUE,
  customer_id uuid NOT NULL REFERENCES public.customers(id) ON DELETE RESTRICT,
  carrier text,
  tracking_number text,
  status public.shipment_status NOT NULL DEFAULT 'preparing',
  dispatched_at timestamptz,
  delivered_at timestamptz,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.shipment_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id uuid NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  batch_id uuid NOT NULL REFERENCES public.production_batches(id) ON DELETE RESTRICT,
  quantity integer NOT NULL CHECK (quantity > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (shipment_id, batch_id)
);
CREATE TABLE public.shipment_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id uuid NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  status public.shipment_status NOT NULL,
  location text,
  notes text,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ===== Trust =====
CREATE TABLE public.blockchain_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  event_type text NOT NULL,
  payload_hash text NOT NULL,
  adapter text NOT NULL DEFAULT 'mock',
  network text,
  tx_hash text,
  block_number bigint,
  status public.chain_status NOT NULL DEFAULT 'pending',
  error text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (adapter <> 'mock' OR status IN ('mock','failed'))
);
CREATE INDEX idx_chain_entity ON public.blockchain_transactions(entity_type, entity_id);
CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  old_data jsonb,
  new_data jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_created ON public.audit_logs(created_at DESC);

-- ===== Grants & RLS =====
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.customers, public.products, public.purchase_orders, public.po_items, public.confirm_orders,
  public.designs, public.design_revisions, public.design_approvals, public.production_batches,
  public.production_logs, public.qc_inspections, public.warehouse_transactions, public.shipments,
  public.shipment_items, public.shipment_events, public.blockchain_transactions, public.audit_logs
TO authenticated;
GRANT ALL ON
  public.customers, public.products, public.purchase_orders, public.po_items, public.confirm_orders,
  public.designs, public.design_revisions, public.design_approvals, public.production_batches,
  public.production_logs, public.qc_inspections, public.warehouse_transactions, public.shipments,
  public.shipment_items, public.shipment_events, public.blockchain_transactions, public.audit_logs
TO service_role;

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.po_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.confirm_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.designs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.design_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.design_approvals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.production_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qc_inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.warehouse_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipment_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipment_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blockchain_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- customers / products: staff read, admin write
CREATE POLICY "Staff read customers" ON public.customers FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Admin write customers" ON public.customers FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Staff read products" ON public.products FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Admin write products" ON public.products FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- POs: admin full; other staff read
CREATE POLICY "Staff read POs" ON public.purchase_orders FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Admin write POs" ON public.purchase_orders FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admin read PO items" ON public.po_items FOR SELECT TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin','production','designer']::public.app_role[]));
CREATE POLICY "Admin write PO items" ON public.po_items FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Confirm orders
CREATE POLICY "Staff read COs" ON public.confirm_orders FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Admin insert COs" ON public.confirm_orders FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admin/production update COs" ON public.confirm_orders FOR UPDATE TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin','production']::public.app_role[]));
CREATE POLICY "Admin delete COs" ON public.confirm_orders FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));

-- Designs
CREATE POLICY "Design roles read designs" ON public.designs FOR SELECT TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin','designer','production']::public.app_role[]));
CREATE POLICY "Admin insert designs" ON public.designs FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admin or assigned designer update designs" ON public.designs FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(),'admin') OR (public.has_role(auth.uid(),'designer') AND (assigned_to = auth.uid() OR assigned_to IS NULL)));
CREATE POLICY "Admin delete designs" ON public.designs FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Design roles read revisions" ON public.design_revisions FOR SELECT TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin','designer','production']::public.app_role[]));
CREATE POLICY "Designers add revisions" ON public.design_revisions FOR INSERT TO authenticated WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin','designer']::public.app_role[]));
CREATE POLICY "Design roles read approvals" ON public.design_approvals FOR SELECT TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin','designer','production']::public.app_role[]));
CREATE POLICY "Admin records approvals" ON public.design_approvals FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(),'admin'));

-- Production
CREATE POLICY "Staff read batches" ON public.production_batches FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Production insert batches" ON public.production_batches FOR INSERT TO authenticated WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin','production']::public.app_role[]));
CREATE POLICY "Production update batches" ON public.production_batches FOR UPDATE TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin','production']::public.app_role[]));
CREATE POLICY "Staff read prod logs" ON public.production_logs FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Production add logs" ON public.production_logs FOR INSERT TO authenticated WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin','production']::public.app_role[]));

-- QC
CREATE POLICY "Staff read QC" ON public.qc_inspections FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "QC add inspections" ON public.qc_inspections FOR INSERT TO authenticated WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin','qc']::public.app_role[]));

-- Warehouse (append-only)
CREATE POLICY "Staff read warehouse" ON public.warehouse_transactions FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Warehouse add txns" ON public.warehouse_transactions FOR INSERT TO authenticated WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin','warehouse']::public.app_role[]));

-- Shipments
CREATE POLICY "Staff read shipments" ON public.shipments FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Warehouse write shipments" ON public.shipments FOR ALL TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin','warehouse']::public.app_role[])) WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin','warehouse']::public.app_role[]));
CREATE POLICY "Staff read shipment items" ON public.shipment_items FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Warehouse write shipment items" ON public.shipment_items FOR ALL TO authenticated USING (public.has_any_role(auth.uid(), ARRAY['admin','warehouse']::public.app_role[])) WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin','warehouse']::public.app_role[]));
CREATE POLICY "Staff read shipment events" ON public.shipment_events FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Warehouse add shipment events" ON public.shipment_events FOR INSERT TO authenticated WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin','warehouse']::public.app_role[]));

-- Trust: read-only from the app; writes come from triggers/server
CREATE POLICY "Staff read chain txns" ON public.blockchain_transactions FOR SELECT TO authenticated USING (public.is_staff(auth.uid()));
CREATE POLICY "Admin read audit" ON public.audit_logs FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));

-- ===== updated_at triggers =====
CREATE TRIGGER trg_customers_updated BEFORE UPDATE ON public.customers FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_products_updated BEFORE UPDATE ON public.products FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_po_updated BEFORE UPDATE ON public.purchase_orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_co_updated BEFORE UPDATE ON public.confirm_orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_designs_updated BEFORE UPDATE ON public.designs FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_batches_updated BEFORE UPDATE ON public.production_batches FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_shipments_updated BEFORE UPDATE ON public.shipments FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_chain_updated BEFORE UPDATE ON public.blockchain_transactions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ===== Workflow rules =====
CREATE OR REPLACE FUNCTION public.enforce_po_transition()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status = OLD.status THEN RETURN NEW; END IF;
  IF NOT (
    (OLD.status = 'submitted' AND NEW.status IN ('validated','rejected','cancelled')) OR
    (OLD.status = 'validated' AND NEW.status IN ('confirmed','cancelled'))
  ) THEN
    RAISE EXCEPTION 'Invalid PO status change: % -> %', OLD.status, NEW.status;
  END IF;
  IF NEW.status = 'validated' THEN NEW.validated_by = auth.uid(); NEW.validated_at = now(); END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_po_transition BEFORE UPDATE OF status ON public.purchase_orders FOR EACH ROW EXECUTE FUNCTION public.enforce_po_transition();

CREATE OR REPLACE FUNCTION public.enforce_co_creation()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.purchase_orders WHERE id = NEW.po_id AND status = 'validated') THEN
    RAISE EXCEPTION 'A confirm order can only be generated from a validated PO';
  END IF;
  UPDATE public.purchase_orders SET status = 'confirmed' WHERE id = NEW.po_id;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_co_create BEFORE INSERT ON public.confirm_orders FOR EACH ROW EXECUTE FUNCTION public.enforce_co_creation();

CREATE OR REPLACE FUNCTION public.on_design_approval()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.designs SET status = CASE WHEN NEW.decision = 'approved' THEN 'approved'::design_status ELSE 'changes_requested'::design_status END
  WHERE id = NEW.design_id;
  IF NEW.decision = 'approved' THEN
    UPDATE public.confirm_orders SET status = 'design_approved'
    WHERE id = (SELECT confirm_order_id FROM public.designs WHERE id = NEW.design_id) AND status = 'awaiting_design';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_design_approval AFTER INSERT ON public.design_approvals FOR EACH ROW EXECUTE FUNCTION public.on_design_approval();

CREATE OR REPLACE FUNCTION public.on_design_revision()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.designs SET current_revision = GREATEST(current_revision, NEW.revision_no), status = 'draft'
  WHERE id = NEW.design_id AND status <> 'approved';
  RETURN NEW;
END $$;
CREATE TRIGGER trg_design_revision AFTER INSERT ON public.design_revisions FOR EACH ROW EXECUTE FUNCTION public.on_design_revision();

CREATE OR REPLACE FUNCTION public.enforce_batch_rules()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NOT EXISTS (SELECT 1 FROM public.designs WHERE id = NEW.design_id AND status = 'approved' AND confirm_order_id = NEW.confirm_order_id) THEN
      RAISE EXCEPTION 'Production cannot start without an approved design for this confirm order';
    END IF;
    RETURN NEW;
  END IF;
  IF NEW.status <> OLD.status THEN
    IF NOT (
      (OLD.status = 'planned' AND NEW.status IN ('in_progress','on_hold','cancelled')) OR
      (OLD.status = 'in_progress' AND NEW.status IN ('on_hold','completed')) OR
      (OLD.status = 'on_hold' AND NEW.status IN ('in_progress','cancelled'))
    ) THEN
      RAISE EXCEPTION 'Invalid batch status change: % -> %', OLD.status, NEW.status;
    END IF;
    IF NEW.status = 'in_progress' AND NEW.started_at IS NULL THEN NEW.started_at = now(); END IF;
    IF NEW.status = 'completed' THEN NEW.completed_at = now(); NEW.progress = 100; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_batch_rules BEFORE INSERT OR UPDATE ON public.production_batches FOR EACH ROW EXECUTE FUNCTION public.enforce_batch_rules();

CREATE OR REPLACE FUNCTION public.enforce_qc_rules()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE b public.production_batches;
BEGIN
  SELECT * INTO b FROM public.production_batches WHERE id = NEW.batch_id;
  IF b.status NOT IN ('completed','in_progress') THEN
    RAISE EXCEPTION 'Only batches in progress or completed can be inspected';
  END IF;
  IF NEW.result = 'pass' AND NEW.qty_failed > 0 THEN RAISE EXCEPTION 'PASS result cannot have failed quantity'; END IF;
  IF NEW.result = 'reject' AND NEW.qty_passed > 0 THEN RAISE EXCEPTION 'REJECT result cannot have passed quantity'; END IF;
  IF NEW.result = 'partial' AND (NEW.qty_passed = 0 OR NEW.qty_failed = 0) THEN RAISE EXCEPTION 'PARTIAL needs both passed and failed quantities'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_qc_rules BEFORE INSERT ON public.qc_inspections FOR EACH ROW EXECUTE FUNCTION public.enforce_qc_rules();

-- Inventory: inbound <= QC-passed not yet received; balance never negative
CREATE OR REPLACE FUNCTION public.enforce_inventory_rules()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
DECLARE passed int; received int; balance int;
BEGIN
  PERFORM 1 FROM public.production_batches WHERE id = NEW.batch_id FOR UPDATE;
  IF NEW.txn_type = 'inbound' THEN
    IF NEW.quantity <= 0 THEN RAISE EXCEPTION 'Inbound quantity must be positive'; END IF;
    SELECT COALESCE(SUM(qty_passed),0) INTO passed FROM public.qc_inspections WHERE batch_id = NEW.batch_id;
    SELECT COALESCE(SUM(quantity),0) INTO received FROM public.warehouse_transactions WHERE batch_id = NEW.batch_id AND txn_type = 'inbound';
    IF received + NEW.quantity > passed THEN
      RAISE EXCEPTION 'Only % QC-passed units remain to receive for this batch', passed - received;
    END IF;
  ELSIF NEW.txn_type = 'outbound' AND NEW.quantity > 0 THEN
    NEW.quantity = -NEW.quantity;
  END IF;
  SELECT COALESCE(SUM(quantity),0) INTO balance FROM public.warehouse_transactions WHERE batch_id = NEW.batch_id;
  IF balance + NEW.quantity < 0 THEN
    RAISE EXCEPTION 'Insufficient stock: % available', balance;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_inventory_rules BEFORE INSERT ON public.warehouse_transactions FOR EACH ROW EXECUTE FUNCTION public.enforce_inventory_rules();

CREATE OR REPLACE FUNCTION public.enforce_shipment_transition()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.status = OLD.status THEN RETURN NEW; END IF;
  IF NOT (
    (OLD.status = 'preparing' AND NEW.status IN ('dispatched','cancelled')) OR
    (OLD.status = 'dispatched' AND NEW.status IN ('in_transit','delivered')) OR
    (OLD.status = 'in_transit' AND NEW.status = 'delivered')
  ) THEN
    RAISE EXCEPTION 'Invalid shipment status change: % -> %', OLD.status, NEW.status;
  END IF;
  IF NEW.status = 'dispatched' THEN NEW.dispatched_at = now(); END IF;
  IF NEW.status = 'delivered' THEN NEW.delivered_at = now(); END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_shipment_transition BEFORE UPDATE OF status ON public.shipments FOR EACH ROW EXECUTE FUNCTION public.enforce_shipment_transition();

-- ===== Audit trail =====
CREATE OR REPLACE FUNCTION public.write_audit_log()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.audit_logs (user_id, action, entity_type, entity_id, old_data, new_data)
  VALUES (
    auth.uid(), lower(TG_OP), TG_TABLE_NAME,
    COALESCE((to_jsonb(NEW)->>'id')::uuid, (to_jsonb(OLD)->>'id')::uuid),
    CASE WHEN TG_OP IN ('UPDATE','DELETE') THEN to_jsonb(OLD) END,
    CASE WHEN TG_OP IN ('INSERT','UPDATE') THEN to_jsonb(NEW) END
  );
  RETURN COALESCE(NEW, OLD);
END $$;
DO $$
DECLARE t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['customers','products','purchase_orders','po_items','confirm_orders','designs','design_revisions','design_approvals','production_batches','production_logs','qc_inspections','warehouse_transactions','shipments','shipment_items','shipment_events','user_roles']
  LOOP
    EXECUTE format('CREATE TRIGGER trg_audit_%1$s AFTER INSERT OR UPDATE OR DELETE ON public.%1$I FOR EACH ROW EXECUTE FUNCTION public.write_audit_log()', t);
  END LOOP;
END $$;

-- ===== Public tracking (safe fields only) =====
CREATE OR REPLACE FUNCTION public.get_public_tracking(_code text)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'tracking_code', b.tracking_code,
    'batch_code', b.batch_code,
    'product', p.name,
    'status', b.status,
    'progress', b.progress,
    'started_at', b.started_at,
    'completed_at', b.completed_at,
    'qc_result', (SELECT q.result FROM public.qc_inspections q WHERE q.batch_id = b.id ORDER BY q.created_at DESC LIMIT 1),
    'shipments', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'status', s.status, 'carrier', s.carrier, 'dispatched_at', s.dispatched_at, 'delivered_at', s.delivered_at,
        'events', COALESCE((SELECT jsonb_agg(jsonb_build_object('status', e.status, 'location', e.location, 'at', e.created_at) ORDER BY e.created_at)
                            FROM public.shipment_events e WHERE e.shipment_id = s.id), '[]'::jsonb)))
      FROM public.shipment_items si JOIN public.shipments s ON s.id = si.shipment_id
      WHERE si.batch_id = b.id), '[]'::jsonb)
  )
  FROM public.production_batches b JOIN public.products p ON p.id = b.product_id
  WHERE b.tracking_code = upper(trim(_code))
$$;
REVOKE ALL ON FUNCTION public.get_public_tracking(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_public_tracking(text) TO anon, authenticated;
