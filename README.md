# West Levy Creative — Visibility & Influence Platform

A modern, editorial-first digital platform for **West Levy Creative**, a global visibility and creative communications agency.
This project powers the public-facing website and future internal tools that support brand authority, media presence, and cultural influence.

Built with **taste, intention, and scalability** — without unnecessary complexity.

---

## Overview

West Levy Creative is a next-generation PR and creative strategy agency focused on:

* Earned media & editorial presence
* Brand narrative & positioning
* Cultural influence & visibility systems
* Founder- and brand-led authority building

This repository contains the **core web platform** that delivers the public site experience and lays the groundwork for future internal tools.

This is **not** a CMS template, marketplace, or real estate platform.
It is a **bespoke, editorial-grade system** designed for clarity, control, and longevity.

---

## Core Features

### Public Website

* Editorial, design-forward brand experience
* Fully custom layouts (no page builders)
* Services, About, Pricing, and Contact flows
* Optimized for clarity, credibility, and conversion

### Content Architecture

* Structured content models (pages, sections)
* Designed for future AI-assisted workflows
* Clear separation of content, presentation, and data

### Contact & Inquiries

* Centralized inquiry capture
* Built on Supabase for reliability and security
* Extensible for routing, tagging, and analytics

---

## Tech Stack

**Frontend**

* React 18 + TypeScript
* Vite
* Tailwind CSS
* shadcn/ui (selectively, where appropriate)

**Backend**

* Supabase (PostgreSQL, Auth, Storage)
* Row Level Security (RLS) enforced
* Read-first architecture for public content

**Infrastructure**

* GitHub (versioned source of truth)
* Modern CI-friendly setup
* Designed for low-cost operation and future scale

---

## Project Structure

```txt
west-levy-hub/
├── src/
│   ├── components/       # Reusable UI components
│   ├── pages/            # Public-facing pages
│   ├── hooks/            # Custom React hooks
│   ├── integrations/     # Supabase client & services
│   └── lib/              # Utilities and helpers
├── supabase/
│   └── migrations/       # Database schema & policies
├── public/               # Static assets
├── docs/                 # Internal documentation
└── scripts/              # Development & maintenance scripts
```

---

## Database Schema (High-Level)

Core tables include:

* `content_pages` — structured page content
* `agent_sections` — modular content blocks (future use)
* `inquiries` — contact and lead submissions
* `profiles` / `user_roles` — reserved for future internal tools

All tables are protected by **Row Level Security (RLS)**.

---

## Design Philosophy

* **Editorial first** — typography and spacing do the work
* **No templates** — every layout is intentional
* **Restraint over noise**
* **Free tools, high standards**
* **Built to scale, not bloated to impress**

This platform favors **clarity and authority** over trend chasing.

---

## Development

### Prerequisites

* Node.js 18+
* npm

### Setup

```bash
npm install
cp .env.example .env
npm run dev
```

For database setup and migrations, see:

* `docs/supabase-setup.md`

---

## Status

This project is under **active development** and is evolving alongside West Levy Creative’s growth.

The current focus is:

* Public site excellence
* Performance and polish
* Editorial integrity

---

## License

**Proprietary** — West Levy Creative
All rights reserved.

---

## Contact

For questions or collaboration inquiries:
📧 **[brendenwing@gmail.com](mailto:brendenwing@gmail.com)**
