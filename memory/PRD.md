# Portfolio + CMS — Product Requirements Document

## Original Problem Statement
Build a modern, responsive personal portfolio website inspired by https://fajarrachmadi.my.id with:
- Sections: Hero, About, Skills, Projects/Portfolio, Experience/Education, Contact
- Built-in CMS so the owner can edit text, images, and projects (add/edit/delete) without touching source code
- Dark/light mode toggle, mobile-first, smooth animations, SEO-friendly
- Admin-only editing with login

## Stack Decision
- Frontend: React 19, React Router, Tailwind, Shadcn UI (admin), Framer Motion, Sonner
- Backend: FastAPI + Motor (MongoDB), bcrypt, PyJWT
- Auth: JWT Bearer tokens (24h), single seeded admin user

## User Personas
- **Portfolio owner (admin)**: Logs in via /admin/login, edits profile/projects/skills/experiences from a dashboard, reads contact submissions.
- **Visitor**: Browses public portfolio, submits contact form.

## Core Requirements (Static)
- Public portfolio at `/` with all sections pulled from MongoDB
- Admin dashboard under `/admin/*`, protected by JWT
- CRUD for Projects, Skills, Experiences
- Edit-in-place for Profile singleton
- Contact submissions stored in DB, visible in admin Inbox (read/delete)
- Theme toggle (persisted in localStorage)

## What's Been Implemented (2026-02)
- Backend: `/api/auth/login`, `/api/auth/me`, `/api/content`, `/api/profile`, `/api/projects`, `/api/skills`, `/api/experiences`, `/api/contacts` (incl. `{id}/read`)
- Admin seeded from `backend/.env` (ADMIN_EMAIL / ADMIN_PASSWORD), password re-syncs on change
- Seed data: John Asep (BS Computer Science), 3 projects, 13 skills, 3 timeline entries
- Frontend: Public home with hero, about, skills grid, tetris-style project grid, timeline, contact form
- Admin pages: Login, Profile editor with live preview, Projects CRUD (image URL, tech tags, featured flag), Skills CRUD (by category), Experiences CRUD (work/education), Inbox with unread counter
- Dark/light theme toggle, framer-motion scroll reveals, Satoshi + IBM Plex Sans typography
- Testing: 12/12 backend pytest + full Playwright frontend flows — all green

## Test Credentials
See `/app/memory/test_credentials.md` (admin@portfolio.com / admin123)

## Backlog (P1 / P2)
- P1: Image uploads (object storage) instead of URL-only inputs
- P1: Drag-and-drop re-ordering for projects/skills/experiences
- P1: Email notification on new contact submission (Resend/SendGrid)
- P2: Blog/writing section
- P2: Analytics for visitor tracking
- P2: Password change flow for admin, forgot-password
- P2: Rich-text editor for bio/project descriptions (Markdown)
- P2: Multi-image gallery per project
- P2: SEO meta editor in CMS

## Next Tasks
Await user feedback after showcase; pick from P1 backlog based on priorities.
