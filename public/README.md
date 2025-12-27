# Public Assets Organization

This folder contains all static assets served directly by Vite.

## 📁 Folder Structure

```
public/
├── logos/              # Brand logos and wordmarks
├── team/               # Team member photos
├── banners/            # Hero banners and background images
├── icons/              # SVG icons and small graphics
├── graphics/           # Miscellaneous graphics and screenshots
├── favicon.png         # Site favicon (53KB)
└── robots.txt          # SEO crawling rules
```

## 🖼️ Current Assets

### Logos (`/logos/`)
- **logo-on-light.png** (53KB) - Primary logo for light backgrounds ✅ Used in header
- **logo-on-dark.png** (97KB) - Logo variant for dark backgrounds

**Usage in code:**
```tsx
<img src="/logos/logo-on-light.png" alt="West Levy" />
<img src="/logos/logo-on-dark.png" alt="West Levy" />
```

### Team Photos (`/team/`)
- **brenden-wing.jpg** (3.7MB) ⚠️ **NEEDS OPTIMIZATION**
- **heather-wing.jpg** (396KB) ⚠️ **NEEDS OPTIMIZATION**
- **ingrid.jpg** (108KB)
- **marklen.jpg** (114KB)

**Note:** Team photos are managed through the agent portal and stored in Supabase Storage.
These files are reference images - upload them via the portal for automatic optimization.

**How to add team member photos:**
1. Go to Portal → Profile
2. Use the Image Upload component
3. Images are automatically:
   - Cropped to square
   - Optimized for web
   - Stored in Supabase with proper permissions

### Banners (`/banners/`)
- **west-levy-banner.jpg** (273KB)
- **bg-img.jpg** (14KB)

**Usage:**
```tsx
<img src="/banners/west-levy-banner.jpg" alt="Banner" />
<div style={{ backgroundImage: 'url(/banners/bg-img.jpg)' }} />
```

### Icons (`/icons/`)
- **placeholder.svg** (3.2KB) - Placeholder icon

### Graphics (`/graphics/`)
- **screenshot-reference.png** (2.8MB) - Reference screenshot

## ⚠️ Images Needing Optimization

### High Priority:
1. **brenden-wing.jpg** - 3.7MB → Should be ~200KB
   - Resize to 800x800px max
   - Save as JPEG at 80% quality
   - Or convert to WebP for better compression

2. **heather-wing.jpg** - 396KB → Should be ~150KB
   - Resize to 800x800px max
   - Save as JPEG at 80% quality

3. **graphics/screenshot-reference.png** - 2.8MB
   - Should be moved to docs or deleted
   - Not needed in public assets

### Recommended Tools:
- **Online:** [TinyPNG](https://tinypng.com/), [Squoosh](https://squoosh.app/)
- **CLI:** `npm install -g sharp-cli` then `sharp -i input.jpg -o output.jpg resize 800 800`
- **Mac:** Preview → Tools → Adjust Size → Export as JPEG

## 📝 Best Practices

### Adding New Assets

1. **Organize by type:**
   ```bash
   # Logos
   cp ~/Downloads/new-logo.svg public/logos/

   # Team photos
   cp ~/Downloads/john-doe.jpg public/team/

   # Banners
   cp ~/Downloads/hero.jpg public/banners/
   ```

2. **Optimize before adding:**
   - Images < 200KB for photos
   - Images < 50KB for logos/graphics
   - Use WebP format when possible
   - Resize to actual display dimensions

3. **Naming convention:**
   - Use lowercase with hyphens: `team-photo-2024.jpg`
   - Be descriptive: `hero-banner-home.jpg` not `banner1.jpg`
   - Include size variants: `logo-small.png`, `logo-large.png`

### Using Assets in Code

**Direct reference (for public/ files):**
```tsx
// React component
<img src="/logos/logo-on-light.png" alt="Logo" />

// CSS/background
background-image: url('/banners/west-levy-banner.jpg');
```

**URLs in development:**
```
http://localhost:8081/logos/logo-on-light.png
http://localhost:8081/team/brenden-wing.jpg
http://localhost:8081/banners/west-levy-banner.jpg
```

**URLs in production:**
```
https://yourdomain.com/logos/logo-on-light.png
https://yourdomain.com/team/brenden-wing.jpg
```

## 🚫 What NOT to Store Here

- **User-uploaded images** → Use Supabase Storage
- **Dynamic content** → Store in database
- **Large files (>1MB)** → Optimize first
- **Environment secrets** → Use `.env` file
- **Build artifacts** → Automatically generated

## 🔄 Asset Pipeline

```
Local files → public/ → Vite dev server → Browser
            ↓
         Production build → dist/ → Deployed
```

Files in `public/` are:
- ✅ Served at root URL
- ✅ Not processed by Vite
- ✅ Available in both dev and production
- ✅ Cached by browsers

## 📦 Related Documentation

- **Image uploads:** See `src/components/portal/ImageUpload.tsx`
- **Supabase Storage:** See `docs/supabase-setup.md`
- **Team management:** Agent Portal → Profile tab

## 🎯 Quick Reference

| Asset Type | Folder | Max Size | Format | Optimization |
|------------|--------|----------|--------|--------------|
| Logo | `/logos/` | 100KB | PNG/SVG | Required |
| Team Photo | `/team/` | 200KB | JPG/WebP | Required |
| Banner | `/banners/` | 300KB | JPG/WebP | Required |
| Icon | `/icons/` | 50KB | SVG | Preferred |
| Graphic | `/graphics/` | 200KB | PNG/JPG | Required |

---

**Last Updated:** December 27, 2025
**Maintained By:** West Levy Creative Team
