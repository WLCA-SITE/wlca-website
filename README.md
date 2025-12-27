# West Levy Creative - Real Estate Agent Website

Modern agent portal and public-facing website platform for real estate professionals.

## Features

- **Agent Portal**: Full-featured profile management system
- **Public Profiles**: Showcase agents with bios, media galleries, and social links
- **Content Management**: Dynamic page creation and management
- **Contact System**: Inquiry routing to specific agents
- **Image Management**: Drag-and-drop image uploads with Supabase Storage
- **Role-Based Access**: Granular permissions (user, agent, admin, super_admin)

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **UI Framework**: shadcn/ui + Tailwind CSS
- **Backend**: Supabase (Auth, PostgreSQL, Storage)
- **Database**: PostgreSQL with Row Level Security (RLS)
- **Deployment**: Lovable Platform

## Quick Start

### Prerequisites
- Node.js 18+
- npm
- Supabase project (see [docs/supabase-setup.md](docs/supabase-setup.md))

### Setup

1. **Clone and install dependencies:**
   ```bash
   git clone <repository-url>
   cd westlevy-website
   npm install
   ```

2. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   Then edit `.env` with your Supabase credentials (see `.env.example` for details)

3. **Apply database migrations:**

   See [docs/supabase-setup.md](docs/supabase-setup.md) for complete migration instructions.

   Migrations must be applied in chronological order from `supabase/migrations/`

4. **Start development server:**
   ```bash
   npm run dev
   ```

## Project Structure

```
westlevy-website/
├── src/
│   ├── components/       # React components
│   │   ├── content/      # Content display components
│   │   ├── portal/       # Portal-specific components
│   │   └── ui/           # shadcn/ui components
│   ├── hooks/            # Custom React hooks
│   ├── integrations/     # Supabase client configuration
│   ├── pages/            # Page components
│   └── lib/              # Utility functions
├── supabase/
│   └── migrations/       # Database migrations
├── scripts/              # Development scripts
├── docs/                 # Documentation
└── public/               # Static assets
```

## Documentation

- **[Supabase Setup Guide](docs/supabase-setup.md)** - Complete database setup and migration guide
- **[Scripts Documentation](scripts/README.md)** - Database management scripts

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

### Database Scripts

See [scripts/README.md](scripts/README.md) for database management utilities.

## Database Schema

### Core Tables

- **`profiles`** - User profiles for all authenticated users
- **`user_roles`** - Role assignments (user, agent, admin, super_admin)
- **`agent_profiles`** - Agent-specific data with publish status
- **`agent_media`** - Image galleries for agents
- **`agent_socials`** - Social media links
- **`agent_sections`** - Custom content sections
- **`content_pages`** - CMS pages
- **`portfolio_items`** - Agent portfolio entries
- **`inquiries`** - Contact form submissions

### Key Features

- Optimized RLS policies for security and performance
- Automated profile creation on user signup
- Role-based access control with helper functions
- Storage policies with file type and size validation (5MB max, images only)
- Performance indexes on critical columns

## Security

- All tables protected by Row Level Security (RLS)
- Service role key required for schema changes only
- Anon key for public operations (respects RLS)
- See [docs/supabase-setup.md#security-checklist](docs/supabase-setup.md#security-checklist)

## Contributing

1. Create a feature branch
2. Make changes with appropriate tests
3. Run linting: `npm run lint`
4. Create descriptive commits
5. Submit pull request

## License

Proprietary - West Levy Creative

## Support

For questions or issues, contact: brendenwing@gmail.com
