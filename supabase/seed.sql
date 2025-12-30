-- West Levy Creative - Development Seed Data
-- Purpose: Populate local database with realistic test data
-- Safe to run multiple times (uses INSERT ... ON CONFLICT)

-- ============================================
-- IMPORTANT NOTES
-- ============================================
-- This seed file only includes data that DOESN'T require auth.users
-- (because auth.users are managed by GoTrue, not SQL inserts)
--
-- Data included:
-- ✓ Content pages (no user dependency)
-- ✓ General inquiries (agent_id can be NULL)
--
-- Data NOT included (requires manual setup after creating auth users):
-- ✗ User roles (requires auth.users)
-- ✗ Agent profiles (requires auth.users)
-- ✗ Agent media/sections/socials (requires agent profiles)
-- ✗ Profiles (requires auth.users)
--
-- FOR COMPLETE SETUP:
-- 1. Run `supabase start` (loads this seed file)
-- 2. Open Studio: http://127.0.0.1:54323
-- 3. Create auth users: Authentication → Users → Add User
-- 4. Run the setup queries at the bottom of this file

-- ============================================
-- CONTENT PAGES
-- ============================================
insert into public.content_pages (slug, title, body_json, published, created_at, updated_at)
values
  (
    'about',
    'About West Levy Creative',
    '{
      "type": "doc",
      "content": [
        {
          "type": "heading",
          "attrs": {"level": 1},
          "content": [{"type": "text", "text": "About Us"}]
        },
        {
          "type": "paragraph",
          "content": [
            {"type": "text", "text": "West Levy Creative is a boutique PR and creative agency specializing in strategic communications and brand development."}
          ]
        },
        {
          "type": "paragraph",
          "content": [
            {"type": "text", "text": "Our team of seasoned professionals brings decades of combined experience in public relations, social media, and content strategy."}
          ]
        }
      ]
    }'::jsonb,
    true,
    now() - interval '90 days',
    now() - interval '10 days'
  ),
  (
    'services',
    'Our Services',
    '{
      "type": "doc",
      "content": [
        {
          "type": "heading",
          "attrs": {"level": 1},
          "content": [{"type": "text", "text": "Services"}]
        },
        {
          "type": "paragraph",
          "content": [
            {"type": "text", "text": "We offer comprehensive PR, social media, and content strategy services tailored to your needs."}
          ]
        },
        {
          "type": "heading",
          "attrs": {"level": 2},
          "content": [{"type": "text", "text": "Public Relations"}]
        },
        {
          "type": "paragraph",
          "content": [
            {"type": "text", "text": "Strategic media relations, press releases, crisis management, and thought leadership."}
          ]
        },
        {
          "type": "heading",
          "attrs": {"level": 2},
          "content": [{"type": "text", "text": "Social Media"}]
        },
        {
          "type": "paragraph",
          "content": [
            {"type": "text", "text": "Platform strategy, content creation, community management, and influencer partnerships."}
          ]
        }
      ]
    }'::jsonb,
    true,
    now() - interval '90 days',
    now() - interval '15 days'
  )
on conflict (slug) do update set
  updated_at = now();

-- ============================================
-- GENERAL INQUIRIES (no specific agent)
-- ============================================
insert into public.inquiries (
  id, agent_id, name, email, inquiry_type, message,
  source, metadata, status, created_at
)
values
  (
    '60000000-0000-0000-0000-000000000001'::uuid,
    null,
    'Jane Smith',
    'jane.smith@example.com',
    'New Business',
    'I''m interested in discussing PR strategy for our upcoming product launch. We''re a tech startup in the AI space.',
    'website',
    '{"referrer": "google", "utm_campaign": "product-launch"}'::jsonb,
    'new',
    now() - interval '3 days'
  ),
  (
    '60000000-0000-0000-0000-000000000002'::uuid,
    null,
    'Bob Johnson',
    'bob@techstartup.io',
    'Consultation',
    'We need help with crisis communications planning after a recent security incident.',
    'linkedin',
    '{"referrer": "linkedin", "company": "TechStartup Inc"}'::jsonb,
    'new',
    now() - interval '7 days'
  ),
  (
    '60000000-0000-0000-0000-000000000003'::uuid,
    null,
    'Emily Davis',
    'emily@brandco.com',
    'Social Media',
    'Looking for someone to revamp our social media strategy. We''ve plateaued at 50k followers and want to grow.',
    'website',
    '{"referrer": "direct", "budget": "medium"}'::jsonb,
    'new',
    now() - interval '1 day'
  ),
  (
    '60000000-0000-0000-0000-000000000004'::uuid,
    null,
    'General Inquiry',
    'info@potential-client.com',
    'General',
    'I''d like to learn more about West Levy Creative''s services and see some case studies.',
    'website',
    '{"referrer": "google", "page": "/about"}'::jsonb,
    'new',
    now() - interval '5 hours'
  )
on conflict (id) do nothing;

-- ============================================
-- POST-SETUP QUERIES
-- ============================================
-- After `supabase start` completes, follow these steps to create complete test data:
--
-- STEP 1: Create Auth Users in Studio
-- 1. Open http://127.0.0.1:54323
-- 2. Go to Authentication → Users → Add User
-- 3. Create two users:
--    - agent@westlevy.com (password: TestPassword123!)
--    - admin@westlevy.com (password: AdminPassword123!)
-- 4. Copy their UUIDs (you'll need them below)
--
-- STEP 2: Insert User Roles
-- Replace AGENT_UUID and ADMIN_UUID with the actual UUIDs from Step 1:
--
-- insert into public.user_roles (user_id, role) values
--   ('AGENT_UUID', 'agent'),
--   ('ADMIN_UUID', 'admin');
--
-- STEP 3: Create Agent Profiles
-- Replace AGENT_UUID and ADMIN_UUID with actual UUIDs:
--
-- insert into public.agent_profiles (
--   user_id, slug, honorific, first_name, last_name, role_title, short_bio, full_bio,
--   phone, email, website, calendly_url, contact_email, portfolio_url, portfolio_label,
--   specialties, profile_completeness, is_featured, is_published
-- ) values
-- (
--   'AGENT_UUID',
--   'sarah-johnson',
--   'Ms.',
--   'Sarah',
--   'Johnson',
--   'Senior PR Strategist',
--   'Award-winning PR professional with 10+ years experience in tech and entertainment.',
--   array[
--     'Sarah Johnson has spent over a decade shaping narratives for Fortune 500 companies and emerging startups.',
--     'Her approach combines traditional media relations with cutting-edge digital strategies.',
--     'Sarah has secured placements in The New York Times, TechCrunch, and Variety.'
--   ],
--   '+1-555-0101',
--   'sarah@westlevy.com',
--   'https://sarahjohnson.com',
--   'https://calendly.com/sarah-johnson',
--   'sarah.contact@westlevy.com',
--   'https://portfolio.sarahjohnson.com',
--   'View Portfolio',
--   array['PR Strategy', 'Media Relations', 'Crisis Management', 'Brand Development'],
--   100,
--   true,
--   true
-- ),
-- (
--   'ADMIN_UUID',
--   'michael-chen',
--   'Mr.',
--   'Michael',
--   'Chen',
--   'Content & Social Media Director',
--   'Creative storyteller specializing in viral content and influencer partnerships.',
--   array[
--     'Michael Chen has built his career at the intersection of creativity and data.',
--     'He led social media strategies for brands reaching over 50 million followers.',
--     'His campaigns have generated over 1 billion impressions across platforms.'
--   ],
--   '+1-555-0202',
--   'michael@westlevy.com',
--   'https://michaelchen.io',
--   'https://calendly.com/michael-chen',
--   'michael.contact@westlevy.com',
--   'https://work.michaelchen.io',
--   'Case Studies',
--   array['Social Media', 'Content Strategy', 'Influencer Marketing', 'Video Production'],
--   95,
--   true,
--   true
-- );
--
-- STEP 4: Add Agent Media
-- Get the agent_profile IDs from the previous insert, then:
--
-- insert into public.agent_media (agent_id, url, type, is_primary, sort_order) values
--   ((select id from agent_profiles where slug = 'sarah-johnson'), 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=800', 'image', true, 0),
--   ((select id from agent_profiles where slug = 'michael-chen'), 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=800', 'image', true, 0);
--
-- STEP 5: Add Social Links
-- insert into public.agent_socials (agent_id, platform, handle, url) values
--   ((select id from agent_profiles where slug = 'sarah-johnson'), 'linkedin', 'sarahjohnsonpr', 'https://linkedin.com/in/sarahjohnsonpr'),
--   ((select id from agent_profiles where slug = 'sarah-johnson'), 'twitter', '@sarahjpr', 'https://twitter.com/sarahjpr'),
--   ((select id from agent_profiles where slug = 'michael-chen'), 'instagram', '@michaelchen', 'https://instagram.com/michaelchen'),
--   ((select id from agent_profiles where slug = 'michael-chen'), 'linkedin', 'michaelchen', 'https://linkedin.com/in/michaelchen');
--
-- STEP 6: Link Inquiries to Agents (optional)
-- update public.inquiries
-- set agent_id = (select id from agent_profiles where slug = 'sarah-johnson')
-- where id in ('60000000-0000-0000-0000-000000000001', '60000000-0000-0000-0000-000000000002');

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these to verify seed data loaded:
--
-- select 'content_pages' as table_name, count(*) as count from public.content_pages
-- union all
-- select 'inquiries', count(*) from public.inquiries;
--
-- Expected results:
-- content_pages: 2
-- inquiries: 4
