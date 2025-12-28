/**
 * Canonical Agent Schema
 *
 * This is the ONLY surface area agent page components ever touch.
 *
 * Hard rules:
 * - No rich text
 * - No HTML
 * - No Markdown
 * - No color/font/spacing fields
 * - Images are URLs only
 *
 * If an agent wants "style", they don't get it.
 * That is what keeps this luxury.
 */
export interface Agent {
  id: string
  firstName: string
  lastName: string
  titlePrimary: string
  titleSecondary?: string
  shortDescriptor?: string
  bioLong: string
  headshotUrl: string
  accentImageUrl?: string
  achievementImageUrl?: string
  expertiseImageUrl?: string
  displayOrder: number
  isActive: boolean
}

/**
 * Adapter: Maps database AgentProfile to canonical Agent
 *
 * This is the firewall. Components never see the complex database schema.
 */
import type { AgentProfile } from '@/hooks/useAgentProfile'

export function toCanonicalAgent(profile: AgentProfile): Agent {
  // Sort media by sort_order
  const sortedMedia = (profile.media || []).sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0))

  // Banner image is PRIMARY (hero background)
  const bannerImage = sortedMedia.find(m => m.type === 'banner' && m.is_primary)
    || sortedMedia.find(m => m.type === 'banner')
    || sortedMedia[0]

  // Headshot is SECONDARY (side column portrait)
  const headshotImage = sortedMedia.find(m => m.type === 'portrait' && m.is_primary)
    || sortedMedia.find(m => m.type === 'portrait')
    || (sortedMedia.length > 1 ? sortedMedia[1] : sortedMedia[0])

  // Achievement image is TERTIARY (second image for achievements section)
  const achievementImage = sortedMedia.length > 2 ? sortedMedia[1] : undefined

  // Expertise image is QUATERNARY (third image for "Where I Excel" section)
  const expertiseImage = sortedMedia.length > 2 ? sortedMedia[2] : undefined

  const bioLong = Array.isArray(profile.full_bio) && profile.full_bio.length > 0
    ? profile.full_bio.join('\n\n')
    : profile.full_bio || profile.short_bio || ''

  return {
    id: profile.id,
    firstName: profile.first_name,
    lastName: profile.last_name,
    titlePrimary: profile.role_title || 'Senior Publicist',
    titleSecondary: undefined,
    shortDescriptor: profile.short_bio || '',
    bioLong,
    accentImageUrl: bannerImage?.url || '', // Hero banner
    headshotUrl: headshotImage?.url || '',  // Profile portrait
    achievementImageUrl: achievementImage?.url, // Second image for achievements
    expertiseImageUrl: expertiseImage?.url, // Third image for expertise section
    displayOrder: 0,
    isActive: true
  }
}
