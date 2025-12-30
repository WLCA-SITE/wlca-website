# Agent Seeding - Quick Start Guide

## What's Ready

✅ **6 agents in agents.json:**
- Heather Wing (published)
- Ingrid De La Mare Kenny (published)
- Marklen Kennedy (published)
- Brenden Wing (published)
- Jill Keller (published)
- Lindsay Staloff (placeholder - not published)

✅ **Seed script created:** `scripts/seed-agents.mjs`

✅ **Storage bucket ready:** `agent-images` bucket exists in Supabase

## What You Need To Do

### Step 1: Copy Agent Images

Copy these 6 image files to `agent-seed/images/` folder:

```
agent-seed/images/heather-wing.jpg
agent-seed/images/ingrid-delamare-kenny.jpg
agent-seed/images/marklen-kennedy.jpg
agent-seed/images/brenden-wing.jpg
agent-seed/images/jill-keller.jpg
agent-seed/images/lindsay-staloff.jpg  (optional - not published yet)
```

**Image specs:**
- Format: JPG, PNG, WebP, or GIF
- Size: 800x800px minimum (square recommended)
- File size: Under 5MB each

### Step 2: Get Supabase Service Role Key

1. Go to: https://supabase.com/dashboard/project/ugpqpwsmpnwzhhpupqkm/settings/api
2. Scroll to "Project API keys"
3. Copy the **service_role** key (the secret one - NOT anon key)
4. Keep it safe - this has admin access!

### Step 3: Run the Seed Script

```bash
# Set the service role key (replace with your actual key)
export SUPABASE_SERVICE_ROLE_KEY="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."

# Run the seed script
node scripts/seed-agents.mjs
```

### Step 4: Verify on Website

After seeding, check that agents appear on:
- Homepage team section
- `/agents` page (if exists)
- Individual agent pages

## What the Script Does

For each agent:
1. ✅ Creates auth account (email: {firstname}@westlevy.com, password: WlCa_12-25!!)
2. ✅ Uploads profile image to Supabase Storage
3. ✅ Assigns 'agent' role
4. ✅ Creates agent profile with bio & specialties
5. ✅ Publishes profile (except Lindsay)

## After Seeding

### Security: Change Passwords (Optional)
All agents are created with password: **WlCa_12-25!!**

Agents can change their password after logging in:
1. Visit `/agent-login` or `/auth`
2. Sign in with their {firstname}@westlevy.com email
3. Access their portal at `/portal`
4. Change password in their dashboard settings (if desired)

### Update Lindsay's Profile Later

When you have Lindsay's bio:
1. Edit `agent-seed/agents.json`
2. Update her bio_short, bio_full, specialties, role
3. Change `"published": true` and `"featured": true`
4. Re-run: `node scripts/seed-agents.mjs`

The script uses upsert, so it updates existing profiles without duplicating.

## Troubleshooting

**"SUPABASE_SERVICE_ROLE_KEY environment variable is required"**
- You forgot to export the service role key
- Run: `export SUPABASE_SERVICE_ROLE_KEY="your-key"`

**"Image file not found"**
- Check that images are in `agent-seed/images/` folder
- Verify filenames match exactly (case-sensitive)
- Script will continue without image (shows warning)

**"User already registered"**
- Agent account already exists (not an error)
- Script will update profile instead of creating duplicate

**Images not showing on site**
- Check Supabase Storage: https://supabase.com/dashboard/project/ugpqpwsmpnwzhhpupqkm/storage/buckets/agent-images
- Verify images were uploaded to `agent-profiles/{user-id}.jpg` paths
- Check frontend is fetching from correct storage path

## Need Help?

See full documentation: [agent-seed/README.md](./README.md)

---

**Ready to seed?** Just copy images and run the script! 🚀
