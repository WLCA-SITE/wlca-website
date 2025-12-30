# Agent Seeding

This directory contains data and images for seeding West Levy Creative agents into the database.

## Directory Structure

```
agent-seed/
├── agents.json          # Agent data (bios, specialties, contact info)
├── images/              # Agent profile photos
│   ├── heather-wing.jpg
│   ├── ingrid-delamare-kenny.jpg
│   ├── marklen-kennedy.jpg
│   ├── brenden-wing.jpg
│   ├── jill-keller.jpg
│   └── lindsay-staloff.jpg
└── README.md            # This file
```

## Current Status

**6 agents ready to seed:**

| Agent | Status | Published |
|-------|--------|-----------|
| Heather Wing | ✅ Complete | Yes |
| Ingrid De La Mare Kenny | ✅ Complete | Yes |
| Marklen Kennedy | ✅ Complete | Yes |
| Brenden Wing | ✅ Complete | Yes |
| Jill Keller | ✅ Complete | Yes |
| Lindsay Staloff | ⚠️ Placeholder | No |

## Prerequisites

1. **Copy agent images** to `agent-seed/images/` folder with these exact filenames:
   - `heather-wing.jpg`
   - `ingrid-delamare-kenny.jpg`
   - `marklen-kennedy.jpg`
   - `brenden-wing.jpg`
   - `jill-keller.jpg`
   - `lindsay-staloff.jpg` (optional - agent not published yet)

2. **Get Supabase Service Role Key**:
   - Go to https://supabase.com/dashboard/project/ugpqpwsmpnwzhhpupqkm/settings/api
   - Copy the "service_role" key (NOT the anon key)
   - Set environment variable: `export SUPABASE_SERVICE_ROLE_KEY="your-key-here"`

3. **Verify Supabase Storage Bucket**:
   - Bucket name: `agent-images`
   - Must exist before running script
   - Check at: https://supabase.com/dashboard/project/ugpqpwsmpnwzhhpupqkm/storage/buckets

## Running the Seed Script

```bash
# Set service role key
export SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# Run the seed script
node scripts/seed-agents.mjs
```

## What the Script Does

For each agent in `agents.json`:

1. **Creates Auth Account** (if doesn't exist)
   - Email: from `agents.json` ({firstname}@westlevy.com)
   - Password: `WlCa_12-25!!` (agents can change in dashboard)
   - Email confirmed automatically

2. **Uploads Profile Image**
   - Reads from `agent-seed/images/{image_filename}`
   - Uploads to Supabase Storage: `agent-images/agent-profiles/{user_id}.{ext}`
   - Skips if image file not found (continues with warning)

3. **Assigns Agent Role**
   - Creates entry in `user_roles` table
   - Role: `agent`

4. **Creates Agent Profile**
   - Inserts into `agent_profiles` table
   - Includes: bio, specialties, contact info, publish status
   - Uses upsert (updates if already exists)

## After Seeding

### For Published Agents (Heather, Ingrid, Marklen, Brenden, Jill):
- Visible on public agent pages immediately
- Can log in at `/agent-login` with: {firstname}@westlevy.com / WlCa_12-25!!
- Can access `/portal` after login
- Can change password in dashboard settings

### For Lindsay Staloff:
- Not published yet (published: false)
- Account created but profile hidden from public
- Update bio in `agents.json` and re-run script when ready
- Change `published: true` to make visible

## Updating Agent Data

To update an existing agent:

1. Edit `agent-seed/agents.json`
2. Update relevant fields (bio, specialties, etc.)
3. Re-run the seed script: `node scripts/seed-agents.mjs`

The script uses `upsert`, so it will update existing records without creating duplicates.

## Image Requirements

- **Format**: JPEG, PNG, WebP, or GIF
- **Size**: Recommended 800x800px minimum (square)
- **File Size**: Under 5MB per image
- **Naming**: Must match `image_filename` in `agents.json` exactly

## Troubleshooting

### "SUPABASE_SERVICE_ROLE_KEY environment variable is required"
- You forgot to set the service role key
- Run: `export SUPABASE_SERVICE_ROLE_KEY="your-key"`

### "Image file not found"
- Image missing from `agent-seed/images/` folder
- Check filename matches exactly (case-sensitive)
- Script will continue without image (shows warning)

### "Failed to create user: User already registered"
- User account already exists (not an error)
- Script will use existing account and update profile

### "Failed to upload image: Bucket not found"
- `agent-images` storage bucket doesn't exist
- Create it in Supabase Dashboard → Storage

## Database Schema

The script interacts with these tables:

- `auth.users` - Authentication accounts
- `user_roles` - Role assignments (agent, partner, admin)
- `agent_profiles` - Public agent profiles (bios, specialties)
- `agent-images` storage bucket - Profile photos

## Security Notes

- Service role key has **admin access** - keep it secret
- Never commit `.env` file with real keys
- All agents use shared initial password: WlCa_12-25!!
- Agents can change password in their portal dashboard after login
- Images in storage are public (linked to public profiles)

---

**Last Updated**: 2025-12-30
**Agent Count**: 6 (5 published, 1 placeholder)
