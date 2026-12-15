# DevTrack — Full-Stack Developer Project & Task Management Platform

DevTrack is a full-stack MERN (MongoDB, Express.js, React, Node.js) project and task management platform built for the **Frigga Cloud Labs Software Developer Intern** technical assessment. It enables developers to organize projects, track completion metrics from an interactive dashboard, and manage tasks across a three-column Kanban board.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Key Features](#key-features)
3. [Technology Stack](#technology-stack)
4. [Application Architecture](#application-architecture)
5. [Folder Structure](#folder-structure)
6. [Database Design](#database-design)
7. [API Documentation](#api-documentation)
8. [Local Setup](#local-setup)
9. [Environment Variables](#environment-variables)
10. [Testing & Verification](#testing--verification)
11. [Deployment Guide](#deployment-guide)
12. [Screenshots](#screenshots)
13. [Live Demo Links](#live-demo-links)
14. [Known Limitations](#known-limitations)
15. [CodeZero AI Development Experience](#codezero-ai-development-experience)

---

## Problem Statement

Developers juggling multiple side projects, feature milestones, and bug fixes often struggle with bloated enterprise tools or fragmented sticky notes. DevTrack provides a fast, developer-focused workspace with clean project scoping, instant task prioritization, due-date tracking, and a streamlined three-stage Kanban board backed by persistent REST APIs.

---

## Key Features

- **Developer Dashboard**:
  - Live summary cards for **Total Projects**, **Total Tasks**, **Completed Tasks**, and **Pending & In Progress** (including overdue task count).
  - Overall workspace completion progress bar and per-project progress bars with task breakdowns.
- **Project Management**:
  - Create, view, edit (name, description, status: `Active`, `On Hold`, `Completed`), and delete projects with cascade deletion of associated tasks.
  - Search projects by name or description and filter by project status.
- **Task Management**:
  - Create, view, edit, and delete tasks with title, description, priority (`Low`, `Medium`, `High`), status (`To Do`, `In Progress`, `Completed`), and UTC-safe due dates (with overdue indicators).
  - Dedicated **All Tasks** view (`/tasks`) to manage and associate tasks across any project.
- **Interactive Kanban Board**:
  - Three columns: **To Do**, **In Progress**, and **Completed**.
  - Move tasks via **HTML5 drag-and-drop**, directional (`←` / `→`) buttons, or quick status dropdowns — persisted immediately to MongoDB.
- **Search, Filtering & Sorting**:
  - Search tasks by title or description (safe regex escaping on the backend).
  - Filter by project, status, and priority.
  - Sort by newest, oldest, earliest due date, priority, or title.
- **User Experience & Reliability**:
  - Responsive layouts for desktop, tablet, and mobile viewports.
  - Loading skeletons, empty states, retryable error banners, toast notifications, and confirmation modals before destructive actions.
  - Client-side and server-side form validation with consistent JSON error responses.

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 5, React Router v6, Tailwind CSS 3 |
| **Backend** | Node.js (ESM), Express.js, `express-validator`, `helmet`, `cors`, `express-rate-limit` |
| **Database** | MongoDB / MongoDB Atlas with Mongoose 8 |
| **Hosting Targets** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |
| **AI Tooling** | Frigga Cloud CodeZero VS Code extension (initial scaffolding & base implementation) |

---

## Application Architecture

```text
┌─────────────────────────────┐         HTTPS / REST JSON          ┌──────────────────────────────────┐
│   React + Vite Frontend     │ ─────────────────────────────────► │   Express.js REST API (Node.js)  │
│   (Vercel / localhost:5173) │      VITE_API_URL + /api/*         │   (Render / localhost:5000)      │
│                             │ ◄───────────────────────────────── │                                  │
│  • Dashboard & Projects     │    { success, data / error }       │  • Helmet, CORS, Rate Limiting   │
│  • Kanban Board (DnD)       │                                    │  • express-validator Middleware  │
│  • Global All Tasks View    │                                    │  • Centralized Error Handler     │
└─────────────────────────────┘                                    └────────────────┬─────────────────┘
                                                                                    │ Mongoose ODM
                                                                                    ▼
                                                                   ┌──────────────────────────────────┐
                                                                   │      MongoDB / MongoDB Atlas     │
                                                                   │   Collections: projects, tasks   │
                                                                   └──────────────────────────────────┘
```

- **Dev Proxy vs. Production**: In local development, `client/vite.config.js` proxies `/api/*` requests directly to `http://127.0.0.1:5000` when `VITE_API_URL` is unset. In production (Vercel), `client/src/api/http.js` prepends `import.meta.env.VITE_API_URL` to every request.
- **Error Handling**: All async Express controllers are wrapped with `asyncHandler`, forwarding operational errors (`AppError`), Mongoose `CastError`/`ValidationError`, malformed JSON errors, and database selection failures to a centralized JSON error handler.

---

## Folder Structure

```text
DevTrack/
├── .code0/
│   └── tasks/
│       └── 6b1f6174d7eb80308e12b4db.md   # CodeZero task plan record
├── .gitignore
├── README.md
├── client/
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── api/
│   │   │   ├── http.js                   # Fetch wrapper with VITE_API_URL support
│   │   │   ├── projects.js               # Project & dashboard stats API client
│   │   │   └── tasks.js                  # Task CRUD & Kanban status API client
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── ConfirmModal.jsx      # Reusable delete confirmation dialog
│   │   │   │   ├── Modal.jsx             # Accessible modal wrapper
│   │   │   │   └── ToastProvider.jsx     # Success/error toast notifications
│   │   │   ├── kanban/
│   │   │   │   └── KanbanBoard.jsx       # 3-column Kanban board with drag-and-drop
│   │   │   ├── layout/
│   │   │   │   └── Navbar.jsx            # Responsive navigation bar
│   │   │   ├── projects/
│   │   │   │   └── ProjectModal.jsx      # Create & edit project modal
│   │   │   └── tasks/
│   │   │       ├── TaskCard.jsx          # Draggable task card with quick status controls
│   │   │       └── TaskModal.jsx         # Create & edit task modal
│   │   ├── hooks/
│   │   │   ├── useProjects.js            # Projects + dashboard stats hook
│   │   │   └── useTasks.js               # Filtered & sorted tasks hook
│   │   ├── pages/
│   │   │   ├── HomePage.jsx              # Dashboard metrics & projects grid
│   │   │   ├── NotFoundPage.jsx          # 404 fallback page
│   │   │   ├── ProjectBoardPage.jsx      # Single project board, filters, & Kanban
│   │   │   └── TasksPage.jsx             # Global cross-project task manager
│   │   ├── utils/
│   │   │   ├── constants.js              # Statuses, priorities, sort options
│   │   │   └── date.js                   # UTC-safe deadline formatting & overdue helper
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vercel.json                       # SPA rewrite rules for Vercel
│   └── vite.config.js
└── server/
    ├── src/
    │   ├── config/
    │   │   └── db.js                     # MongoDB Atlas connection & state helper
    │   ├── controllers/
    │   │   ├── projectController.js      # Project CRUD, task stats aggregation, cascade delete
    │   │   └── taskController.js         # Task CRUD, search/filter/sort, Kanban status update
    │   ├── middleware/
    │   │   ├── asyncHandler.js           # Async route error wrapper & error helper
    │   │   ├── errorHandler.js           # Centralized JSON error middleware
    │   │   └── validate.js               # express-validator rules for params, query, & body
    │   ├── models/
    │   │   ├── Project.js                # Project Mongoose schema (timestamps enabled)
    │   │   └── Task.js                   # Task Mongoose schema (ref: Project, indexes, timestamps)
    │   ├── routes/
    │   │   ├── projectRoutes.js
    │   │   └── taskRoutes.js
    │   ├── utils/
    │   │   ├── AppError.js               # Operational HTTP error class
    │   │   └── escapeRegex.js            # Regex metacharacter escaping for search
    │   ├── app.js                        # Express app, Helmet, CORS, rate limiter, routes
    │   └── index.js                      # Server bootstrap (connects DB before listening)
    ├── .env.example
    └── package.json
```

---

## Database Design

### `Project` (`server/src/models/Project.js`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `name` | `String` | Required, trimmed, max 100 chars |
| `description` | `String` | Trimmed, default `""`, max 1000 chars |
| `status` | `String` | Enum `['active', 'on_hold', 'completed']`, default `'active'`, indexed |
| `createdAt` / `updatedAt` | `Date` | Managed automatically via `{ timestamps: true }` |

### `Task` (`server/src/models/Task.js`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `projectId` | `ObjectId` | Ref `'Project'`, required, indexed (one-to-many relationship) |
| `title` | `String` | Required, trimmed, max 200 chars |
| `description` | `String` | Trimmed, default `""`, max 2000 chars |
| `status` | `String` | Enum `['todo', 'in_progress', 'completed']`, default `'todo'`, indexed |
| `priority` | `String` | Enum `['low', 'medium', 'high']`, default `'medium'`, indexed |
| `deadline` | `Date` | Optional, nullable |
| `createdAt` / `updatedAt` | `Date` | Managed automatically via `{ timestamps: true }` |

Deleting a project via `DELETE /api/projects/:id` automatically removes all tasks referencing its `projectId`.

---

## API Documentation

All responses follow a uniform JSON envelope:
- Success: `{ "success": true, "data": ... }`
- Error: `{ "success": false, "error": { "message": "...", "statusCode": 400 } }`

### Health Endpoints
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/` | Basic API running check (`200`) |
| `GET` | `/api/health` | Database connectivity & uptime check (`200` connected, `503` degraded) |

### Projects Endpoints (`/api/projects`)
| Method | Endpoint | Description | Query / Body |
|---|---|---|---|
| `GET` | `/api/projects/stats` | Global dashboard counts & completion rate | — |
| `GET` | `/api/projects` | List projects with aggregated `taskStats` | `?search=&status=` |
| `POST` | `/api/projects` | Create a new project (`201`) | `{ name, description?, status? }` |
| `GET` | `/api/projects/:id` | Get project details, `taskStats`, & tasks | — |
| `PUT` | `/api/projects/:id` | Update project fields | `{ name?, description?, status? }` |
| `DELETE` | `/api/projects/:id` | Delete project and cascade delete its tasks | — |

### Tasks Endpoints (`/api/tasks`)
| Method | Endpoint | Description | Query / Body |
|---|---|---|---|
| `GET` | `/api/tasks` | List tasks with filtering & sorting | `?project=&status=&priority=&search=&sortBy=&order=` |
| `POST` | `/api/tasks` | Create a task under a project (`201`) | `{ projectId, title, description?, status?, priority?, deadline? }` |
| `GET` | `/api/tasks/:id` | Get single task by ID | — |
| `PUT` | `/api/tasks/:id` | Update task fields (or reassign project) | `{ projectId?, title?, description?, status?, priority?, deadline? }` |
| `PATCH` | `/api/tasks/:id/status` | Move task between Kanban columns | `{ status: 'todo' \| 'in_progress' \| 'completed' }` |
| `DELETE` | `/api/tasks/:id` | Delete a task | — |

Supported `sortBy` values: `createdAt`, `updatedAt`, `deadline`, `priority`, `title` (`order`: `asc` | `desc`).

---

## Local Setup

### Prerequisites
- **Node.js** 18+ (verified on Node v22.12.0) and **npm** 9+
- **MongoDB Atlas** free M0 cluster (or a local MongoDB instance)

### 1. MongoDB Atlas Setup
1. Sign in to [MongoDB Atlas](https://www.mongodb.com/atlas) and create a free **M0** cluster.
2. Under **Database Access**, create a database user with a strong password and `Read and write to any database` (or scoped `readWrite` on `devtrack`).
3. Under **Network Access**, add your current IP address (or `0.0.0.0/0` temporarily for Render connectivity — see security best practices below).
4. Click **Connect → Drivers** and copy the SRV connection string:
   `mongodb+srv://<username>:<password>@<cluster-url>/devtrack?retryWrites=true&w=majority`

### 2. Backend Setup
```bash
cd server
npm install
cp .env.example .env    # Windows PowerShell: Copy-Item .env.example .env
# Edit .env and set MONGODB_URI to your MongoDB Atlas URI
npm run dev             # Starts Express API at http://localhost:5000
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev             # Starts Vite dev server at http://localhost:5173
```
Open `http://localhost:5173` in your browser. Requests to `/api/*` are proxied automatically to `http://127.0.0.1:5000`.

---

## Environment Variables

### Backend (`server/.env.example`)
| Variable | Description | Example |
|---|---|---|
| `MONGODB_URI` | MongoDB Atlas (or local) connection string | `mongodb+srv://<user>:<pass>@cluster.mongodb.net/devtrack?retryWrites=true&w=majority` |
| `PORT` | HTTP listening port (Render injects this automatically) | `5000` |
| `CLIENT_URL` | Comma-separated allowed CORS origins (no trailing slash) | `http://localhost:5173` (Production: `https://your-app.vercel.app`) |
| `NODE_ENV` | Runtime environment (`development` \| `production`) | `development` |

*(Note: `db.js` checks `MONGODB_URI` first and falls back to `MONGO_URI` for backwards compatibility with older `.env` files.)*

### Frontend (`client/.env.example`)
| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Base URL of the Express backend in production (leave unset locally to use Vite's `/api` proxy) | `https://your-devtrack-api.onrender.com` |

---

## Testing & Verification

### Commands
```bash
# Backend JS syntax check (PowerShell)
Get-ChildItem -Recurse server\src -Filter *.js | ForEach-Object { node --check $_.FullName }

# Frontend production build
cd client
npm run build

# API health & CRUD verification (when backend + MongoDB are running)
curl http://localhost:5000/api/health
curl -X POST http://localhost:5000/api/projects -H "Content-Type: application/json" -d '{"name":"Sprint 1","status":"active"}'
```

### Verified Checks (Observed in Environment)
- **Backend syntax (`node --check`)**: Passed for all 14 backend modules under `server/src/`.
- **Frontend production build (`npm --prefix client run build`)**: Passed (`vite build` compiled 53 modules to `client/dist/` cleanly with 0 errors).
- **Real Express HTTP & Mongoose schema checks**: Verified Mongoose `Project` & `Task` schema validation, `server/src/index.js` non-zero exit on missing/unreachable DB URI, `/api/health` (`503` when disconnected), JSON `404` on unknown routes, `400` on malformed JSON / invalid ObjectIds / invalid query & body inputs, and CORS origin allow/deny rules.
- **Browser end-to-end UI QA (against an in-memory mock Mongoose persistence layer)**: Verified Dashboard metrics, form validation, Project Create/Edit/Delete, Task Create/Edit/Delete on both the Project Board and All Tasks pages, Kanban moves (`To Do` → `In Progress` → `Completed`), search/filter/sort controls, 404 fallback route, mobile layout (`390x844`), zero console errors, and zero failed HTTP requests.
- **Note**: Live MongoDB Atlas persistence was not executed in this workspace because no local `mongod` service is installed and production MongoDB Atlas credentials are intentionally left for your configuration.

---

## Deployment Guide

### Render (Backend)
1. Push your repository to GitHub.
2. In Render, click **New + → Web Service** and connect `sarveshm555/DevTrack`.
3. Configure service settings:
   - **Root Directory**: `server`
   - **Environment**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
4. Add Environment Variables:
   - `MONGODB_URI`: Your MongoDB Atlas connection string
   - `CLIENT_URL`: Your deployed Vercel frontend URL (e.g., `https://devtrack.vercel.app`)
   - `NODE_ENV`: `production`
   - *(Do not hardcode `PORT`; Render injects it automatically.)*
5. Deploy and verify `https://<your-render-service>.onrender.com/api/health` returns `200 OK` with `"database": "connected"`.

### Vercel (Frontend)
1. In Vercel, click **Add New… → Project** and import `sarveshm555/DevTrack`.
2. Configure project settings:
   - **Root Directory**: `client`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Add Environment Variable:
   - `VITE_API_URL`: `https://<your-render-service>.onrender.com` (no trailing slash)
4. Deploy. `client/vercel.json` is already configured to rewrite SPA routes (such as `/projects/:id` and `/tasks`) to `/index.html`.
5. Copy the resulting `https://...vercel.app` URL back into Render's `CLIENT_URL` environment variable if needed and redeploy/save on Render.

---

## Screenshots

> Screenshots will be added here after deploying the frontend and backend to Vercel and Render.

- *Dashboard Overview*: _(Pending deployment screenshot)_
- *Project Kanban Board*: _(Pending deployment screenshot)_
- *All Tasks & Filters View*: _(Pending deployment screenshot)_

---

## Live Demo Links

- **Frontend (Vercel)**: `Pending deployment`
- **Backend API (Render)**: `Pending deployment`
- **Health Check**: `Pending deployment`

---

## Known Limitations

- **Single-Workspace Mode**: User authentication/multi-tenancy is intentionally omitted to match the assessment scope; all projects and tasks live in a shared workspace.
- **No Drag Reordering Within Same Column**: Drag-and-drop moves tasks across columns (`To Do`, `In Progress`, `Completed`); intra-column manual ordering is controlled via the sort selector.
- **Dependency Advisories**: `npm audit` flags advisories in `mongoose@8.5.0` (`mongodb` driver), `react-router-dom@6.26.0`, and `vite@5.4.x` whose upstream fixes require major breaking upgrades (`mongoose@9.x`, `react-router-dom@7.x`, `vite@8.x`). Left on current stable versions pending explicit upgrade approval.
- **Pre-Existing Cleanup**: An empty stray `-p/` directory and unused `bcryptjs`/`jsonwebtoken` dependencies in `server/package.json` were preserved pending explicit removal approval.

---

## CodeZero AI Development Experience

During this assessment, Frigga Cloud's **CodeZero** VS Code extension was used on branch `code0/c-users-sarvesh-code0-plans-devtrack-architecture-analysis` (tracked via [`.code0/tasks/6b1f6174d7eb80308e12b4db.md`](.code0/tasks/6b1f6174d7eb80308e12b4db.md)) to plan and generate the initial DevTrack foundation across 9 commits (`8e1f673` through `aa28ca4`). Later stabilization, missing feature completion, QA testing, and deployment configuration were completed separately.

### 1. Architecture Analysis & Project Scaffolding (`8e1f673`, `9ed1035`, `fb2e3bf`)
- **What I asked CodeZero to do**: Analyze the requirements for DevTrack and recommend folder structures, Mongoose schemas, REST endpoints, validation/error handling, and a step-by-step plan before modifying files.
- **What CodeZero produced**: Created a structured 9-task plan (`6b1f6174d7eb80308e12b4db`), initialized `client/` (React + Vite + Tailwind CSS) and `server/` (Express + Mongoose + security middleware), and set up the Express entrypoint, `AppError`, `asyncHandler`, and centralized `errorHandler`.
- **Independent verification & later improvements**: Reviewed the generated scaffold and found that `server/src/index.js` didn't import `server/src/config/db.js`, called `app.listen()` before awaiting MongoDB connection, and lacked `trust proxy` and `/api/health`. Updated startup sequencing, CORS normalization, and health reporting afterward.
- **What I learned**: Starting with an explicit architectural plan keeps client and server responsibilities cleanly separated, while reviewing generated startup code catches subtle lifecycle issues (like listening before DB readiness).

### 2. MongoDB Models & Projects/Tasks REST APIs (`d43086e`, `c1be405`, `0f6c50f`)
- **What I asked CodeZero to do**: Implement the `Project` and `Task` Mongoose schemas and REST CRUD controllers, validation rules, and Express routes.
- **What CodeZero produced**: Built `Project.js` and `Task.js` with `projectId` indexing and enums, `validate.js` with `express-validator`, and full project/task controllers including cascade task deletion when deleting a project.
- **Independent verification & later improvements**: Audited controllers and validators and discovered manual `createdAt`/`updatedAt` fields (which don't auto-update on edits), unescaped `$regex` search (which crashes on regex characters like `[` or `+`), unwhitelisted `req.body` updates, and missing `isMongoId()` parameter checks. Upgraded schemas to `{ timestamps: true }`, added regex escaping, whitelisted update fields, and added dashboard/task aggregation stats.
- **What I learned**: Generated CRUD code often satisfies the happy path first; security and edge-case reviews (escaping search regexes, whitelisting update payloads, validating route params) are essential before production.

### 3. Frontend Data Layer & Kanban Components (`4cbabd8`, `1a5bc53`)
- **What I asked CodeZero to do**: Build the API client wrappers, custom React hooks (`useProjects`, `useTasks`), navigation layout, project list page, and 3-column Kanban board.
- **What CodeZero produced**: Implemented `api/http.js`, `api/projects.js`, `api/tasks.js`, `HomePage.jsx`, `ProjectBoardPage.jsx`, `KanbanBoard.jsx`, and `TaskCard.jsx` with `←` / `→` status movement.
- **Independent verification & later improvements**: Tested the UI and identified missing `VITE_API_URL` support in `http.js`, a Vite proxy rewrite bug (`/api` stripped before hitting Express), missing Dashboard metrics, missing Edit Project / Edit Task workflows, missing search/filter/sort UI controls, and `window.confirm` dialogs. Extended the existing components with `VITE_API_URL`, Dashboard summary cards, Edit modals, drag-and-drop Kanban, `/tasks` view, toast notifications, and confirmation modals.
- **What I learned**: Preserving a clean data layer (`api/*` + `hooks/*`) makes it straightforward to layer in richer UX features without rewriting API communication.

### 4. Debugging & Build Polish (`aa28ca4`)
- **What I asked CodeZero to do**: Polish and verify the generated codebase so both frontend and backend compile and initialize cleanly.
- **What CodeZero produced**: Converted `client/postcss.config.js` from CommonJS `module.exports` to ESM `export default` for `"type": "module"`, fixed broken relative imports in `KanbanBoard.jsx` (`../tasks/TaskCard.jsx`) and `TaskCard.jsx` (`../../utils/constants.js`), removed deprecated Mongoose 8 connection options (`useNewUrlParser`, `useUnifiedTopology`), added `dotenv.config()`, and created `.gitignore`, `server/.env.example`, and initial `README.md`.
- **Independent verification & later improvements**: Ran `npm run build`, `node --check`, and live browser QA in the follow-up verification phase, catching and fixing two additional runtime issues: an IPv6 `::1:5000` Vite proxy failure on Windows (`target: 'http://127.0.0.1:5000'`) and a `TaskModal` state-reset bug caused by a non-memoized default `projects = []` prop.
- **What I learned**: Build-time checks alone do not catch runtime integration bugs like proxy host resolution or React prop identity resets — automated API checks and live browser testing are indispensable.
