-- Phase 1 additions: remaining tables, inquiries, CMS content, and storage policies

-- Content pages CMS
CREATE TABLE IF NOT EXISTS public.content_pages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  body_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Portfolio items tied to agents
CREATE TABLE IF NOT EXISTS public.portfolio_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_id UUID NOT NULL REFERENCES public.agent_profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  link TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Inquiries from public forms
CREATE TABLE IF NOT EXISTS public.inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  message TEXT NOT NULL,
  inquiry_type TEXT,
  agent_id UUID REFERENCES public.agent_profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.content_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inquiries ENABLE ROW LEVEL SECURITY;

-- Content pages policies
CREATE POLICY "Public can read content pages"
  ON public.content_pages FOR SELECT
  USING (true);

CREATE POLICY "Admins manage content pages"
  ON public.content_pages FOR ALL
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

-- Portfolio items policies
CREATE POLICY "Portfolio for published agents is viewable"
  ON public.portfolio_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.agent_profiles ap
      WHERE ap.id = agent_id AND ap.is_published = true
    )
  );

CREATE POLICY "Agents manage their own portfolio"
  ON public.portfolio_items FOR ALL
  USING (
    agent_id = public.get_agent_profile_id(auth.uid())
  );

CREATE POLICY "Admins manage all portfolio items"
  ON public.portfolio_items FOR ALL
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

-- Inquiry policies
CREATE POLICY "Public can submit inquiries"
  ON public.inquiries FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins can view inquiries"
  ON public.inquiries FOR SELECT
  USING (public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'super_admin'));

CREATE POLICY "Agents can view inquiries assigned to them"
  ON public.inquiries FOR SELECT
  USING (agent_id = public.get_agent_profile_id(auth.uid()));

-- Storage bucket for agent images
INSERT INTO storage.buckets (id, name, public)
VALUES ('agent-images', 'agent-images', true)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read access to agent images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'agent-images');

CREATE POLICY "Authenticated write access for agent images"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'agent-images'
    AND auth.uid() IS NOT NULL
    AND COALESCE((metadata->>'mimetype'), '') IN ('image/jpeg', 'image/png', 'image/webp', 'image/gif')
    AND COALESCE((metadata->>'size')::bigint, 0) <= 5242880
  );

CREATE POLICY "Authenticated update access for own agent images"
  ON storage.objects FOR UPDATE
  USING (bucket_id = 'agent-images' AND auth.uid() = owner)
  WITH CHECK (
    bucket_id = 'agent-images'
    AND auth.uid() = owner
    AND COALESCE((metadata->>'mimetype'), '') IN ('image/jpeg', 'image/png', 'image/webp', 'image/gif')
    AND COALESCE((metadata->>'size')::bigint, 0) <= 5242880
  );

CREATE POLICY "Authenticated delete access for own agent images"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'agent-images' AND auth.uid() = owner);
