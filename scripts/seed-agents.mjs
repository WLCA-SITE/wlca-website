#!/usr/bin/env node

/**
 * Seed Agents Script
 *
 * This script seeds agent accounts and profiles into the Supabase database.
 * It reads from agent-seed/agents.json and uploads images from agent-seed/images/
 *
 * Usage: node scripts/seed-agents.mjs
 */

import { createClient } from '@supabase/supabase-js';
import { readFileSync, readdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

// Initialize Supabase client with service role key for admin operations
const supabaseUrl = process.env.VITE_SUPABASE_URL || 'https://ugpqpwsmpnwzhhpupqkm.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseServiceKey) {
  console.error('❌ SUPABASE_SERVICE_ROLE_KEY environment variable is required');
  console.error('   Get it from: https://supabase.com/dashboard/project/_/settings/api');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

// Read agents data
const agentsPath = join(projectRoot, 'agent-seed', 'agents.json');
const agents = JSON.parse(readFileSync(agentsPath, 'utf-8'));

console.log(`\n🚀 Starting agent seeding process...`);
console.log(`📊 Found ${agents.length} agents to seed\n`);

let successCount = 0;
let errorCount = 0;

for (const agent of agents) {
  console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
  console.log(`👤 Processing: ${agent.first_name} ${agent.last_name}`);
  console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);

  try {
    // Step 1: Check if user already exists
    console.log(`\n1️⃣  Checking existing user...`);
    const { data: existingUser, error: lookupError } = await supabase.auth.admin.listUsers();

    if (lookupError) {
      throw new Error(`Failed to lookup users: ${lookupError.message}`);
    }

    let userId;
    const userExists = existingUser?.users?.find(u => u.email === agent.email);

    if (userExists) {
      console.log(`   ✅ User already exists: ${agent.email}`);
      userId = userExists.id;
    } else {
      // Step 2: Create auth user
      console.log(`\n2️⃣  Creating auth account...`);
      const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
        email: agent.email,
        password: agent.password,
        email_confirm: true, // Auto-confirm email
        user_metadata: {
          full_name: `${agent.first_name} ${agent.last_name}`,
        }
      });

      if (createError) {
        throw new Error(`Failed to create user: ${createError.message}`);
      }

      userId = newUser.user.id;
      console.log(`   ✅ Created user: ${agent.email} (${userId})`);
    }

    // Step 3: Upload profile image (if exists)
    console.log(`\n3️⃣  Uploading profile image...`);
    const imagePath = join(projectRoot, 'agent-seed', 'images', agent.image_filename);

    let imageUrl = null;
    try {
      const imageBuffer = readFileSync(imagePath);
      const fileExt = agent.image_filename.split('.').pop();
      const storagePath = `agent-profiles/${userId}.${fileExt}`;

      // Delete existing image if present
      await supabase.storage
        .from('agent-images')
        .remove([storagePath]);

      // Upload new image
      const { error: uploadError } = await supabase.storage
        .from('agent-images')
        .upload(storagePath, imageBuffer, {
          contentType: `image/${fileExt}`,
          upsert: true
        });

      if (uploadError) {
        console.log(`   ⚠️  Image upload failed: ${uploadError.message}`);
        console.log(`   ⚠️  Continuing without image...`);
      } else {
        // Get public URL for the uploaded image
        const { data: { publicUrl } } = supabase.storage
          .from('agent-images')
          .getPublicUrl(storagePath);

        imageUrl = publicUrl;
        console.log(`   ✅ Uploaded image: ${storagePath}`);
      }
    } catch (imgError) {
      console.log(`   ⚠️  Image file not found: ${imagePath}`);
      console.log(`   ⚠️  Continuing without image...`);
    }

    // Step 4: Assign 'agent' role
    console.log(`\n4️⃣  Assigning agent role...`);
    const { error: roleError } = await supabase
      .from('user_roles')
      .upsert({
        user_id: userId,
        role: 'agent'
      }, {
        onConflict: 'user_id'
      });

    if (roleError) {
      throw new Error(`Failed to assign role: ${roleError.message}`);
    }
    console.log(`   ✅ Assigned role: agent`);

    // Step 5: Create/update agent profile
    console.log(`\n5️⃣  Creating agent profile...`);

    // Generate slug from name
    const slug = `${agent.first_name}-${agent.last_name}`.toLowerCase().replace(/\s+/g, '-');

    const profileData = {
      user_id: userId,
      slug: slug,
      first_name: agent.first_name,
      last_name: agent.last_name,
      honorific: agent.honorific || null,
      email: agent.email,
      phone: agent.phone || null,
      role_title: agent.role,
      short_bio: agent.bio_short,
      full_bio: agent.bio_full,
      specialties: agent.specialties,
      calendly_url: agent.calendly_url || null,
      is_published: agent.published,
      is_featured: agent.featured,
      updated_at: new Date().toISOString()
    };

    const { error: profileError } = await supabase
      .from('agent_profiles')
      .upsert(profileData, {
        onConflict: 'user_id'
      });

    if (profileError) {
      throw new Error(`Failed to create profile: ${profileError.message}`);
    }
    console.log(`   ✅ Created profile for ${agent.first_name} ${agent.last_name}`);

    // Step 6: Insert portrait image into agent_media table (if uploaded)
    if (imageUrl) {
      console.log(`\n6️⃣  Linking portrait image to profile...`);

      // Get the profile ID we just created/updated
      const { data: profileRecord } = await supabase
        .from('agent_profiles')
        .select('id')
        .eq('user_id', userId)
        .single();

      if (profileRecord) {
        // Check if portrait already exists
        const { data: existingPortrait } = await supabase
          .from('agent_media')
          .select('id')
          .eq('agent_id', profileRecord.id)
          .eq('type', 'portrait')
          .single();

        if (existingPortrait) {
          // Update existing portrait
          const { error: updateError } = await supabase
            .from('agent_media')
            .update({
              url: imageUrl,
              is_primary: true,
              sort_order: 0
            })
            .eq('id', existingPortrait.id);

          if (updateError) {
            console.log(`   ⚠️  Failed to update portrait: ${updateError.message}`);
          } else {
            console.log(`   ✅ Updated portrait image`);
          }
        } else {
          // Insert new portrait
          const { error: mediaError } = await supabase
            .from('agent_media')
            .insert({
              agent_id: profileRecord.id,
              url: imageUrl,
              type: 'portrait',
              is_primary: true,
              sort_order: 0
            });

          if (mediaError) {
            console.log(`   ⚠️  Failed to insert portrait: ${mediaError.message}`);
          } else {
            console.log(`   ✅ Linked portrait image to profile`);
          }
        }
      }
    }

    console.log(`\n✅ Successfully seeded ${agent.first_name} ${agent.last_name}`);
    successCount++;

  } catch (error) {
    console.error(`\n❌ Error seeding ${agent.first_name} ${agent.last_name}:`);
    console.error(`   ${error.message}`);
    errorCount++;
  }
}

// Final summary
console.log(`\n\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
console.log(`📊 SEEDING COMPLETE`);
console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
console.log(`✅ Successful: ${successCount}`);
console.log(`❌ Failed: ${errorCount}`);
console.log(`📝 Total: ${agents.length}`);
console.log(`\n`);

if (errorCount > 0) {
  process.exit(1);
}
