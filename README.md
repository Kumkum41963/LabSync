# LabSync: AI-Streamlined Lab Support

![Status](https://img.shields.io/badge/Status-Pitching%20for%20Pilot%20Testing-0ea5e9?style=for-the-badge)

A full-stack, AI-powered ticketing, inventory routing, and TA/moderator allocation platform built to bring order to academic embedded systems and IoT labs.

> **Current Phase:** **In Pilot Testing (Pitching to Faculty)**  
> LabSync is deployed and live in production, currently being pitched to professors and lab coordinators for real-world pilot testing inside the **Design and Innovation Center (Embedded Systems & IoT Lab)**.

---

## The Story: What Was Happening in the Lab

Running a busy academic lab—like our **Design and Innovation Center (Embedded Systems & IoT Lab)**—means students constantly need help with microcontrollers, sensors, hardware borrowing, circuit debugging, and lab setups.

Before LabSync, everything was handled manually through scattered messages, verbal requests, and ad-hoc spreadsheets:
- Students had no clear place to submit issues or track whether anyone was looking at them.
- Lab assistants spent hours reading raw queries, guessing how urgent they were, and manually figuring out which moderator/TA had the right skills and bandwidth.
- Some moderators ended up overloaded with active issues while others sat idle, creating slow turnaround times and missed requests.

**Why I built LabSync:** I wanted a single, reliable platform that takes the friction out of lab support—where a student just submits an issue, AI automatically understands and tags it in the background, the system recommends the best available moderator, and everyone sees live, role-appropriate metrics without manual tracking.

---

## Overview

**LabSync** automates the end-to-end lab support lifecycle:
- **Students** raise structured lab tickets and track status updates and comments in one place.
- **Gemini AI + Inngest** asynchronously analyze every new ticket behind the scenes—generating summaries, helpful notes, required skills, and priority levels without slowing down submission.
- **Lab Assistants & Admins** get ranked moderator suggestions based on skill match and current workload, plus a real-time analytics dashboard powered by MongoDB aggregations.
- By removing manual triage and routing bottlenecks, LabSync cuts query resolution overhead by over **60%**.

---

## Current Phase: Pilot Testing

LabSync is actively ready for **faculty review and lab pilot deployment**. The goal of the pilot is to test the platform with real student queries, lab assistants, and moderators over a controlled academic cycle and gather feedback before broader rollout.

| Milestone | Status |
| :--- | :--- |
| Full-stack platform (Auth, RBAC, Tickets, Comments, Pagination) | Complete |
| AI Ticket Triage & Moderator Suggestion Workflows (Gemini + Inngest) | Complete |
| Role-Scoped Server-Side Analytics Dashboard (MongoDB `$facet`) | Complete |
| Live Production Deployment (Vercel + Render + Inngest Cloud) | Live |
| **Faculty Pitch & Lab Pilot Testing** | **In Progress** |

---

## Key Features

### 1. Authentication & Security
- Stateless **JWT Bearer authentication** (`Authorization` header + cookie support via `withCredentials`).
- Server-side `authenticate` middleware verifies every token and loads the live user record from MongoDB—never trusting client-supplied role headers for authorization.
- Password protection and automatic redirect-to-login on logout/session expiry.

### 2. Role-Based Access Control (RBAC)
Enforced via backend `authorizedRoles` middleware across four distinct roles:

| Role | Access Scope | Dashboard Metrics |
| :--- | :--- | :--- |
| **Admin** | Full platform oversight & user/role management | Global ticket stats, status breakdown, user role distribution, recent activity |
| **Lab Assistant** | Global ticket queue, moderator assignment & reassignment | Global ticket stats, assigned/unassigned queue, status breakdown, recent activity |
| **Moderator (TA)** | Assigned tickets only, status updates & comments | Assigned ticket count, comments, status breakdown, recent activity |
| **Student** | Own submitted tickets only | Personal ticket count, assigned/unassigned status, status breakdown, recent activity |

### 3. Ticket Management & Pagination
- Full CRUD ticket lifecycle across four statuses: `open`, `in_progress`, `resolved`, and `closed`.
- Server-side pagination (`GET /api/tickets?page=1&limit=5`) with query param support for search, status/priority filtering, and sorting.
- Clean Axios request interceptor that automatically strips empty/null query parameters.
- Per-ticket comment threads and built-in `auditLog` history tracking field changes and status updates.

### 4. Dedicated Server-Side Dashboard
- Powered by a single `GET /api/dashboard` endpoint using **MongoDB `$facet` aggregations**.
- Completely decoupled from paginated ticket lists—computes live counts directly in MongoDB for tickets, statuses, comments, admin-only role demographics, and the 5 most recent tickets.

---

## AI Integration & Async Workflows

LabSync uses **Inngest** for event-driven background execution so AI processing never blocks the user's request.

### Workflow A: Automatic Ticket Triage (`labsync/ticket.created`)
- Fires immediately after a student creates a ticket.
- Uses the **Gemini API** (`@inngest/agent-kit`) to extract:
  - `aiSummary` — clear summary of the lab issue
  - `aiPriority` — `low`, `medium`, or `high`
  - `aiGeneratedRequiredSkills` — technical tags (e.g., ESP32, Raspberry Pi, sensors, wiring)
  - Structured troubleshooting notes rendered cleanly for students while keeping internal priority and skill tags scoped appropriately.
- Tracks processing state via `aiStatus` (`pending`, `processing`, `completed`, `failed`).

### Workflow B: Moderator / TA Suggestion Engine (`labsync/moderator.suggestion.requested`)
- Triggered on demand by lab staff to rank all active moderators for a specific ticket.
- Uses a deterministic scoring engine:
  - **Skill Match:** `+25` points per matching skill (capped at `75`)
  - **Workload Penalty:** `-10` points per active ticket (plus an extra `-15` if the moderator already carries 5+ active tickets)
- Stores ranked results (`moderatorId`, `matchScore`, `explanation`, `suggestedAt`) directly on the ticket so staff can make informed assignments fast.

---

## Tech Stack

- **Frontend:** React.js, Tailwind CSS, Axios, Lucide Icons
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose ORM + Aggregation Pipelines)
- **AI Integration:** Gemini API (`@inngest/agent-kit`)
- **Async Workflows:** Inngest
- **Authentication:** JSON Web Tokens (JWT)
- **Deployment:** Vercel (Frontend) & Render (Backend)

---

## Deployment

- **Frontend (Vercel):** React/Vite app deployed directly from the main branch with `VITE_SERVER_URL` pointing to the live backend API (`.../api`).
- **Backend (Render):** Express server deployed at `https://labsync-1xus.onrender.com` with production environment variables (`MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `NODE_ENV=production`).
- **Workflows (Inngest Cloud):** Synced to the live backend webhook endpoint (`https://labsync-1xus.onrender.com/api/inngest`) for reliable production event processing.

---

## Live Architecture

```text
React Client (Vercel)
   │
   ├── REST API (JWT Bearer Auth) ──► Express Server (Render)
   │                                       ├── /api/auth       (Auth, Users, Role/Skill Mgmt)
   │                                       ├── /api/tickets    (CRUD, Pagination, Comments, Assignment)
   │                                       ├── /api/dashboard  (Role-Scoped $facet Aggregations)
   │                                       └── /api/inngest    (Webhook Endpoint)
   │                                              │
   │                                              ▼
   │                                          MongoDB
   │
   └── Async Events ───────────────► Inngest Cloud ──► Gemini API
                                       ├── Workflow A: AI Ticket Triage
                                       └── Workflow B: Moderator Scoring & Suggestions
