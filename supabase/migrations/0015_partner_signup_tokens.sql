-- Partner Signup Tokens
-- Secure token-based signup system for partners who have completed a purchase
-- Each token is tied to the purchaser's email and can only be used once

-- Table: partner_signup_tokens
CREATE TABLE IF NOT EXISTS public.partner_signup_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL UNIQUE,
  email text NOT NULL,
  stripe_checkout_session_id text,
  used boolean NOT NULL DEFAULT false,
  used_at timestamptz,
  used_by_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  expires_at timestamptz NOT NULL DEFAULT (now() + interval '7 days'),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_partner_signup_tokens_token ON public.partner_signup_tokens(token);
CREATE INDEX IF NOT EXISTS idx_partner_signup_tokens_email ON public.partner_signup_tokens(email);
CREATE INDEX IF NOT EXISTS idx_partner_signup_tokens_used ON public.partner_signup_tokens(used);

-- Enable RLS
ALTER TABLE public.partner_signup_tokens ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Service role (webhooks) can insert tokens
DROP POLICY IF EXISTS "Service role can insert signup tokens" ON public.partner_signup_tokens;
CREATE POLICY "Service role can insert signup tokens" ON public.partner_signup_tokens
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Service role can update tokens (mark as used)
DROP POLICY IF EXISTS "Service role can update signup tokens" ON public.partner_signup_tokens;
CREATE POLICY "Service role can update signup tokens" ON public.partner_signup_tokens
  FOR UPDATE
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Anyone can read valid (unused, non-expired) tokens for validation
DROP POLICY IF EXISTS "Anyone can validate signup tokens" ON public.partner_signup_tokens;
CREATE POLICY "Anyone can validate signup tokens" ON public.partner_signup_tokens
  FOR SELECT
  TO anon
  USING (
    used = false
    AND expires_at > now()
  );

-- Authenticated users can read their own used tokens
DROP POLICY IF EXISTS "Users can read own used tokens" ON public.partner_signup_tokens;
CREATE POLICY "Users can read own used tokens" ON public.partner_signup_tokens
  FOR SELECT
  TO authenticated
  USING (used_by_user_id = auth.uid());

-- Admins can read all tokens
DROP POLICY IF EXISTS "Admins can read all signup tokens" ON public.partner_signup_tokens;
CREATE POLICY "Admins can read all signup tokens" ON public.partner_signup_tokens
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = auth.uid()
      AND role IN ('admin', 'super_admin')
    )
  );

-- Function: Generate unique signup token
CREATE OR REPLACE FUNCTION public.generate_signup_token()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_token text;
  token_exists boolean;
BEGIN
  LOOP
    -- Generate random 32-character token (alphanumeric)
    new_token := encode(gen_random_bytes(24), 'base64');
    new_token := regexp_replace(new_token, '[^a-zA-Z0-9]', '', 'g');
    new_token := substring(new_token, 1, 32);

    -- Check if token already exists
    SELECT EXISTS (
      SELECT 1 FROM public.partner_signup_tokens
      WHERE token = new_token
    ) INTO token_exists;

    EXIT WHEN NOT token_exists;
  END LOOP;

  RETURN new_token;
END;
$$;

-- Function: Validate signup token
CREATE OR REPLACE FUNCTION public.validate_signup_token(_token text, _email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  token_valid boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM public.partner_signup_tokens
    WHERE token = _token
    AND LOWER(email) = LOWER(_email)
    AND used = false
    AND expires_at > now()
  ) INTO token_valid;

  RETURN token_valid;
END;
$$;

-- Function: Mark token as used
CREATE OR REPLACE FUNCTION public.mark_token_used(_token text, _user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  rows_updated integer;
BEGIN
  UPDATE public.partner_signup_tokens
  SET
    used = true,
    used_at = now(),
    used_by_user_id = _user_id,
    updated_at = now()
  WHERE token = _token
  AND used = false
  AND expires_at > now();

  GET DIAGNOSTICS rows_updated = ROW_COUNT;

  RETURN rows_updated > 0;
END;
$$;

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION public.update_partner_signup_tokens_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_partner_signup_tokens_updated_at_trigger ON public.partner_signup_tokens;
CREATE TRIGGER update_partner_signup_tokens_updated_at_trigger
  BEFORE UPDATE ON public.partner_signup_tokens
  FOR EACH ROW
  EXECUTE FUNCTION public.update_partner_signup_tokens_updated_at();

-- Add comments
COMMENT ON TABLE public.partner_signup_tokens IS
  'Secure signup tokens for partners who have completed a purchase. Each token is single-use, expires after 7 days, and is tied to the purchaser''s email address.';

COMMENT ON FUNCTION public.generate_signup_token() IS
  'Generates a unique 32-character alphanumeric signup token.';

COMMENT ON FUNCTION public.validate_signup_token(text, text) IS
  'Validates that a signup token is valid (unused, not expired) and matches the provided email address.';

COMMENT ON FUNCTION public.mark_token_used(text, uuid) IS
  'Marks a signup token as used by a specific user. Returns true if successful, false if token is invalid or already used.';
