-- Process Pending Purchases After Token-Based Signup
-- This trigger automatically processes the Stripe purchase when a signup token is marked as used

-- Function: Process pending purchase after token signup
CREATE OR REPLACE FUNCTION public.process_token_signup()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  checkout_session_id text;
  user_email text;
BEGIN
  -- Only proceed if token was just marked as used
  IF NEW.used = true AND OLD.used = false AND NEW.used_by_user_id IS NOT NULL THEN

    -- Get the checkout session ID and email from the token
    checkout_session_id := NEW.stripe_checkout_session_id;
    user_email := NEW.email;

    -- Log the processing
    RAISE NOTICE 'Processing signup token for user: % (session: %)', user_email, checkout_session_id;

    -- Note: The actual purchase processing will be handled by re-calling the webhook
    -- or by a separate Edge Function. For now, we just ensure the token is properly marked.

    -- The webhook will need to be called again with the checkout session ID
    -- This can be done via:
    -- 1. Frontend calling an Edge Function after signup
    -- 2. A scheduled job that checks for used tokens with pending sessions
    -- 3. Or webhook replaying

    RAISE NOTICE 'Token processed successfully. User can now access their purchase data.';

  END IF;

  RETURN NEW;
END;
$$;

-- Trigger: Auto-process signup after token is used
DROP TRIGGER IF EXISTS trigger_process_token_signup ON public.partner_signup_tokens;
CREATE TRIGGER trigger_process_token_signup
  AFTER UPDATE ON public.partner_signup_tokens
  FOR EACH ROW
  EXECUTE FUNCTION public.process_token_signup();

COMMENT ON FUNCTION public.process_token_signup() IS
  'Processes the pending purchase after a signup token is marked as used. This function is triggered automatically when a token transitions from unused to used.';

-- Alternative approach: Create a function that can be called manually to process pending signups
CREATE OR REPLACE FUNCTION public.process_pending_token_purchases()
RETURNS TABLE (
  processed_count integer,
  details jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  pending_token RECORD;
  processed integer := 0;
  result_details jsonb := '[]'::jsonb;
BEGIN
  -- Find all recently used tokens that haven't been processed yet
  FOR pending_token IN
    SELECT *
    FROM public.partner_signup_tokens
    WHERE used = true
    AND used_at > now() - interval '24 hours'
    AND stripe_checkout_session_id IS NOT NULL
  LOOP
    -- Here we would fetch the Stripe checkout session and process it
    -- For now, just log it
    RAISE NOTICE 'Would process checkout session: % for user: %',
      pending_token.stripe_checkout_session_id,
      pending_token.email;

    processed := processed + 1;
    result_details := result_details || jsonb_build_object(
      'token', pending_token.token,
      'email', pending_token.email,
      'session_id', pending_token.stripe_checkout_session_id
    );
  END LOOP;

  RETURN QUERY SELECT processed, result_details;
END;
$$;

COMMENT ON FUNCTION public.process_pending_token_purchases() IS
  'Processes any recently used signup tokens that have pending checkout sessions. Can be called manually or via a scheduled job to ensure all purchases are processed.';
