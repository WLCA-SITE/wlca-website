-- Test Data for Dual-Portal System
-- This simulates what the webhook would create after a successful checkout

-- INSTRUCTIONS:
-- 1. First, create a test user by signing up at http://localhost:5173/auth
-- 2. Use email: testpartner@westlevy.com (or any email you prefer)
-- 3. Then run this script to populate their partner data

-- This script will use the FIRST user it finds in auth.users
-- If you want to use a specific user, replace the SELECT in test_user_id assignment

DO $$
DECLARE
  test_user_id uuid;
  test_partner_profile_id uuid;
  test_campaign_id uuid;
  test_user_email text;
BEGIN
  -- Get the first user from auth.users (or create via Supabase Studio if needed)
  SELECT id, email INTO test_user_id, test_user_email
  FROM auth.users
  ORDER BY created_at DESC
  LIMIT 1;

  -- Check if we found a user
  IF test_user_id IS NULL THEN
    RAISE EXCEPTION 'No users found in auth.users. Please create a test user first by signing up at /auth';
  END IF;

  RAISE NOTICE 'Using user: % (%)', test_user_email, test_user_id;

  -- 1. Create Stripe customer
  INSERT INTO public.stripe_customers (id, user_id, stripe_customer_id, email, name)
  VALUES (
    gen_random_uuid(),
    test_user_id,
    'cus_test_12345',
    'test.partner@westlevy.com',
    'Test Partner'
  ) ON CONFLICT (user_id) DO NOTHING;

  -- 2. Create Stripe subscription
  INSERT INTO public.stripe_subscriptions (
    id, user_id, stripe_subscription_id, stripe_customer_id,
    tier_id, billing_period, stripe_price_id, status,
    current_period_start, current_period_end, cancel_at_period_end
  ) VALUES (
    gen_random_uuid(),
    test_user_id,
    'sub_test_12345',
    'cus_test_12345',
    'apex',
    'monthly',
    'price_1SjoFoGaFjDjLXLxUYoYJZN0',
    'active',
    now(),
    now() + interval '1 month',
    false
  ) ON CONFLICT (stripe_subscription_id) DO NOTHING;

  -- 3. Assign partner role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (test_user_id, 'partner')
  ON CONFLICT (user_id) DO UPDATE SET role = 'partner';

  -- 4. Create partner profile
  INSERT INTO public.partner_profiles (
    id, user_id, contact_name, company_name, industry,
    account_status, onboarding_completed
  ) VALUES (
    gen_random_uuid(),
    test_user_id,
    'Test Partner',
    'Test Company Inc.',
    'Technology',
    'active',
    true
  ) ON CONFLICT (user_id) DO NOTHING
  RETURNING id INTO test_partner_profile_id;

  -- Get partner profile ID if already exists
  IF test_partner_profile_id IS NULL THEN
    SELECT id INTO test_partner_profile_id
    FROM public.partner_profiles
    WHERE user_id = test_user_id;
  END IF;

  -- 5. Create campaign
  INSERT INTO public.campaigns (
    id, user_id, partner_profile_id, name, description,
    tier_id, stripe_subscription_id, campaign_type, status, start_date
  ) VALUES (
    gen_random_uuid(),
    test_user_id,
    test_partner_profile_id,
    'Apex PR Campaign',
    'Premium PR and media outreach campaign with comprehensive coverage',
    'apex',
    'sub_test_12345',
    'subscription',
    'active',
    now()
  ) RETURNING id INTO test_campaign_id;

  -- 6. Create campaign milestones
  INSERT INTO public.campaign_milestones (campaign_id, title, description, deliverable_type, status, due_date)
  VALUES
    (test_campaign_id, 'Press Release - Product Launch', 'Draft and distribute press release for Q1 product launch', 'press_release', 'completed', now() - interval '5 days'),
    (test_campaign_id, 'Podcast Interview Booking', 'Secure interview on top industry podcast', 'podcast_booking', 'in_progress', now() + interval '7 days'),
    (test_campaign_id, 'Editorial Placement - TechCrunch', 'Secure feature article in TechCrunch', 'editorial_placement', 'pending', now() + interval '14 days'),
    (test_campaign_id, 'Media Kit Refresh', 'Update electronic press kit with new assets', 'media_kit', 'completed', now() - interval '10 days'),
    (test_campaign_id, 'LinkedIn Thought Leadership', 'Publish 3 LinkedIn articles', 'content', 'in_progress', now() + interval '21 days');

  -- 7. Create campaign activity
  INSERT INTO public.campaign_activity (campaign_id, activity_type, title, description, actor_name, created_at)
  VALUES
    (test_campaign_id, 'campaign_created', 'Campaign Started', 'Apex PR Campaign has been created and assigned', 'System', now() - interval '15 days'),
    (test_campaign_id, 'milestone_completed', 'Press Release Completed', 'Press release drafted and distributed to 50+ media outlets', 'Sarah Johnson', now() - interval '5 days'),
    (test_campaign_id, 'comment_added', 'Great coverage!', 'We secured 3 media pickups from the press release', 'Sarah Johnson', now() - interval '4 days'),
    (test_campaign_id, 'milestone_completed', 'Media Kit Updated', 'New brand assets and company overview added', 'Design Team', now() - interval '10 days'),
    (test_campaign_id, 'status_changed', 'Milestone In Progress', 'Podcast interview booking now in progress - reached out to 5 shows', 'Sarah Johnson', now() - interval '2 days');

  -- 8. Create payment records
  INSERT INTO public.stripe_payments (
    user_id, stripe_payment_intent_id, stripe_invoice_id, stripe_customer_id,
    stripe_subscription_id, amount_total, currency, payment_type, tier_id, status, created_at
  ) VALUES
    (test_user_id, 'pi_test_001', 'in_test_001', 'cus_test_12345', 'sub_test_12345', 80000, 'eur', 'subscription', 'apex', 'succeeded', now() - interval '15 days'),
    (test_user_id, 'pi_test_002', 'in_test_002', 'cus_test_12345', 'sub_test_12345', 80000, 'eur', 'subscription', 'apex', 'succeeded', now() - interval '45 days');

  -- 9. Create ala carte services catalog
  INSERT INTO public.ala_carte_services (service_id, name, description, price_amount, currency, stripe_price_id, is_active)
  VALUES
    ('press_release_basic', 'Press Release - Basic', 'Single press release up to 400 words with distribution', 15000, 'eur', 'price_test_pr_basic', true),
    ('press_release_premium', 'Press Release - Premium', 'Premium press release up to 800 words with targeted distribution', 30000, 'eur', 'price_test_pr_premium', true),
    ('epk_refresh', 'EPK Refresh', 'Update your electronic press kit with new content and design', 25000, 'eur', 'price_test_epk', true),
    ('podcast_booking', 'Podcast Interview Booking', 'Secure interview on industry-relevant podcast', 20000, 'eur', 'price_test_podcast', true),
    ('social_audit', 'Social Media Audit', 'Comprehensive audit of your social media presence', 18000, 'eur', 'price_test_social', true)
  ON CONFLICT (service_id) DO NOTHING;

  -- 10. Create sample ala carte purchase
  INSERT INTO public.ala_carte_purchases (
    user_id, service_id, stripe_payment_intent_id, amount_paid, currency, status, created_at, fulfilled_at
  )
  SELECT
    test_user_id,
    id,
    'pi_test_alacarte_001',
    15000,
    'eur',
    'completed',
    now() - interval '8 days',
    now() - interval '3 days'
  FROM public.ala_carte_services
  WHERE service_id = 'press_release_basic'
  LIMIT 1;

  RAISE NOTICE 'Test data created successfully for user ID: %', test_user_id;
  RAISE NOTICE 'Partner Profile ID: %', test_partner_profile_id;
  RAISE NOTICE 'Campaign ID: %', test_campaign_id;

END $$;

-- Display summary of created test data
SELECT 'Test Data Summary' as info;
SELECT 'Stripe Customers' as table_name, count(*) as count FROM stripe_customers WHERE stripe_customer_id LIKE 'cus_test%'
UNION ALL
SELECT 'Stripe Subscriptions', count(*) FROM stripe_subscriptions WHERE stripe_subscription_id LIKE 'sub_test%'
UNION ALL
SELECT 'Partner Profiles', count(*) FROM partner_profiles WHERE contact_name = 'Test Partner'
UNION ALL
SELECT 'Campaigns', count(*) FROM campaigns WHERE name LIKE '%Test%' OR name LIKE '%Apex PR%'
UNION ALL
SELECT 'Campaign Milestones', count(*) FROM campaign_milestones
UNION ALL
SELECT 'Campaign Activity', count(*) FROM campaign_activity
UNION ALL
SELECT 'Stripe Payments', count(*) FROM stripe_payments WHERE stripe_customer_id = 'cus_test_12345'
UNION ALL
SELECT 'Ala Carte Services', count(*) FROM ala_carte_services
UNION ALL
SELECT 'Ala Carte Purchases', count(*) FROM ala_carte_purchases;
