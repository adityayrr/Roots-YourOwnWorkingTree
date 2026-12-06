# 🌿 ROOTS — Project Management & Team Collaboration Platform

ROOTS is a full-stack Project Management & Team Collaboration platform built around a calm, matte overgrown-cave aesthetic. Teams can organize isolated workspaces, manage projects across interactive Kanban boards and list views, track milestones and calendar deadlines, and collaborate through real-time activity feeds and notifications — backed by JWT authentication and strict role-based access control.

## 🌐 Live Deployment & Demo

| Resource | Link |
| --- | --- |
| **Live Web App (Vercel)** | [https://roots-collab.vercel.app](https://roots-collab.vercel.app) |
| **Backend REST API (Render)** | [https://roots-api-jgji.onrender.com](https://roots-api-jgji.onrender.com) |
| **Video Walkthrough** | `<PASTE_YOUR_PUBLIC_VIDEO_LINK_HERE>` |

> **Note:** The backend is hosted on Render's free tier and may take 30–50 seconds to wake up on the very first request after 15 minutes of inactivity.

## ✨ Key Features

- **Authentication & Security** — Register, login, logout, profile updates, password change, and token-based forgot/reset password flow using `bcryptjs` password hashing and `JWT` access tokens.
- **Quick Demo Login** — One-click `Owner`, `Manager`, and `Member` role login buttons on `/login` for instant walkthroughs.
- **Workspaces & Invite Codes** — Create workspaces, switch active spaces, copy 6-character invite codes (e.g., `MOSS-492`), and join via the modal or inline Quick Join bar with duplicate-membership validation.
- **Role-Based Access Control (RBAC)** — `Owner`, `Manager`, and `Member` roles enforced strictly on backend Express middleware (returning `403 Forbidden` on unauthorized routes, not just hidden in the UI).
- **Workspace Dashboard** — Live MongoDB-aggregated metrics (Active Projects, Tasks Assigned, Overdue Tasks, Completed Tasks), segmented XP-style project progress bars, Upcoming Deadlines, Tasks Assigned to Me, and Recent Activity.
- **Kanban Board & List View** — Drag-and-drop tasks across `To Do`, `In Progress`, `Review`, and `Done` columns, switch to List View, filter by Assignee, Priority, or Status, and toggle `My Focus` to isolate your assigned tasks.
- **Task Collaboration** — Multi-member task assignment, labels, attachment links, comments with author and timestamp, automatic activity logging, and in-app notifications.
- **Milestones & Calendar** — Vertical milestone timelines with completion tracking and a monthly calendar grid highlighting task deadlines and milestones.
- **Overgrown Cave UI System** — Matte midnight-black dot-matrix canvas (`#0A0D0B`), crisp Spotify green (`#1DB954`) accents, **Doto** dot-matrix headings paired with **JetBrains Mono**, deterministic pixel-art character avatars, an interactive workspace-bound **Sidebar Cave Diorama**, and **Adaptive Overgrowth Vines** that grow or trim cleanly based on each section's item count.

## 🛠 Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite, React Router DOM, Tailwind CSS, Axios, Lucide React |
| **Typography & UI** | Google Fonts (`Doto`, `JetBrains Mono`), Custom Crisp-Edge Pixel SVGs |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas, Mongoose |
| **Authentication** | JSON Web Tokens (JWT), `bcryptjs` |
| **Deployment** | Vercel (Frontend), Render (Backend), MongoDB Atlas (Database) |

## 🚀 Local Setup & Installation

### Prerequisites

- Node.js 18+
- MongoDB Atlas cluster or local MongoDB instance

### 1. Clone & Install Dependencies

```bash
git clone [https://github.com/adityayrr/Roots-YourOwnWorkingTree.git](https://github.com/adityayrr/Roots-YourOwnWorkingTree.git)
cd Roots-YourOwnWorkingTree

cd server && npm install
cd ../client && npm install
```

### 2. Configure Environment Variables

Copy the example environment files and fill in your values (never commit `.env` files to GitHub):

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

| Variable | Location | Description | Example / Default |
| --- | --- | --- | --- |
| `MONGO_URI` | `server/.env` | MongoDB connection string (include `/roots` database name) | `mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/roots?retryWrites=true&w=majority` |
| `JWT_SECRET` | `server/.env` | Secret key for signing JWT access tokens | `your_jwt_secret_here` |
| `PORT` | `server/.env` | Backend Express server port | `5000` |
| `CLIENT_URL` | `server/.env` | Allowed frontend origin for CORS (no trailing slash) | `http://localhost:5173` |
| `VITE_API_URL` | `client/.env` | Backend API base URL ending in `/api` (no trailing slash) | `http://localhost:5000/api` |

### 3. Seed Demo Data

Populate MongoDB with 3 demo users, the `Cavern Studio` workspace (`MOSS-492`), 2 projects (`OVERGROWTH`, `SPORE API`), 10 tasks, comments, milestones, activity logs, and notifications:

```bash
cd server
npm run seed
```

### 4. Run Locally

**Start Backend (`http://localhost:5000`):**

```bash
cd server
npm run dev
```

**Start Frontend (`http://localhost:5173`):**

```bash
cd client
npm run dev
```

## 🔐 Demo Credentials

| Role | Name | Email | Password | Permissions |
| --- | --- | --- | --- | --- |
| **Owner** | Aarav Sharma | `owner@roots.dev` | `Demo@123` | Full workspace, role, member, project, and task control |
| **Manager** | Priya Nair | `manager@roots.dev` | `Demo@123` | Create/edit/archive projects, manage project members, tasks, and milestones |
| **Member** | Rohan Verma | `member@roots.dev` | `Demo@123` | View workspace projects, create/update tasks, post comments; blocked (`403`) from admin actions |

**Demo Workspace Invite Code:** `MOSS-492` (`Cavern Studio`)

## 🗄 Database Schema

ROOTS persists all application state across 10 MongoDB collections via Mongoose:

| Model | Key Fields & Role |
| --- | --- |
| **User** | `name`, `email`, `passwordHash`, `avatarSeed`, `bio`, `resetToken`, `resetTokenExpiry` |
| **Workspace** | `name`, `description`, `ownerId`, `inviteCode` |
| **WorkspaceMember** | `workspaceId`, `userId`, `role` (`owner` / `manager` / `member`) with unique compound index |
| **Project** | `workspaceId`, `name`, `description`, `ownerId`, `startDate`, `endDate`, `status` |
| **ProjectMember** | `projectId`, `userId` with unique compound index |
| **Task** | `projectId`, `workspaceId`, `title`, `description`, `assigneeIds`, `priority`, `status`, `dueDate`, `labels`, `attachments`, `createdBy` |
| **Comment** | `taskId`, `userId`, `body`, `createdAt` |
| **Milestone** | `projectId`, `title`, `description`, `dueDate`, `isCompleted` |
| **Activity** | `workspaceId`, `projectId`, `actorId`, `action`, `entityType`, `entityId`, `timestamp` |
| **Notification** | `userId`, `workspaceId`, `message`, `type`, `entityId`, `isRead` |

## 📡 REST API Endpoints

All private endpoints require a valid JWT in the `Authorization: Bearer <token>` header.

### Auth

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register a new user account | Public |
| `POST` | `/api/auth/login` | Authenticate user and return JWT | Public |
| `POST` | `/api/auth/logout` | Log out current session | Authenticated |
| `GET` | `/api/auth/me` | Fetch current authenticated user | Authenticated |
| `PUT` | `/api/auth/profile` | Update name, bio, and avatar seed | Authenticated |
| `PUT` | `/api/auth/change-password` | Change password with current password check | Authenticated |
| `POST` | `/api/auth/forgot-password` | Generate password reset token | Public |
| `POST` | `/api/auth/reset-password` | Reset password using valid token | Public |

### Workspaces

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| `GET` | `/api/workspaces` | List workspaces the user belongs to | Authenticated |
| `POST` | `/api/workspaces` | Create a new workspace | Authenticated |
| `GET` | `/api/workspaces/:id` | Get workspace details | Member+ |
| `PUT` | `/api/workspaces/:id` | Update workspace details | Owner |
| `POST` | `/api/workspaces/join` | Join a workspace via 6-char invite code | Authenticated |
| `GET` | `/api/workspaces/:id/members` | List workspace members and roles | Member+ |
| `PUT` | `/api/workspaces/:id/members/:userId/role` | Update a member's role | Owner |
| `DELETE` | `/api/workspaces/:id/members/:userId` | Remove a member from the workspace | Owner |

### Projects

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| `GET` | `/api/projects/workspace/:workspaceId` | List projects in a workspace | Member+ |
| `POST` | `/api/projects/workspace/:workspaceId` | Create a new project | Owner, Manager |
| `GET` | `/api/projects/:id` | Get project details | Member+ |
| `PUT` | `/api/projects/:id` | Update project details | Owner, Manager |
| `PATCH` | `/api/projects/:id/archive` | Archive or unarchive a project | Owner, Manager |
| `DELETE` | `/api/projects/:id` | Permanently delete a project | Owner, Manager |
| `POST` | `/api/projects/:id/members` | Add a member to a project | Owner, Manager |
| `DELETE` | `/api/projects/:id/members/:userId` | Remove a member from a project | Owner, Manager |

### Tasks

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| `GET` | `/api/tasks/project/:projectId` | List project tasks (supports `assignee`, `priority`, `status`, `myFocus` filters) | Member+ |
| `POST` | `/api/tasks/project/:projectId` | Create a task | Member+ |
| `GET` | `/api/tasks/:id` | Get single task details | Member+ |
| `PUT` | `/api/tasks/:id` | Update task fields | Member+ |
| `PATCH` | `/api/tasks/:id/status` | Move task across Kanban columns | Member+ |
| `DELETE` | `/api/tasks/:id` | Delete a task | Member+ |

### Comments, Milestones, Activities, Notifications & Dashboard

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| `GET` | `/api/comments/task/:taskId` | List comments on a task | Member+ |
| `POST` | `/api/comments/task/:taskId` | Add a comment to a task | Member+ |
| `DELETE` | `/api/comments/:id` | Delete a comment | Member+ |
| `GET` | `/api/milestones/project/:projectId` | List project milestones | Member+ |
| `POST` | `/api/milestones/project/:projectId` | Create a milestone | Member+ |
| `PUT` | `/api/milestones/:id` | Update milestone details or completion | Member+ |
| `DELETE` | `/api/milestones/:id` | Delete a milestone | Member+ |
| `GET` | `/api/activities/workspace/:workspaceId` | Fetch workspace activity feed | Member+ |
| `GET` | `/api/activities/project/:projectId` | Fetch project activity feed | Member+ |
| `GET` | `/api/notifications` | Fetch logged-in user notifications | Authenticated |
| `PATCH` | `/api/notifications/:id/read` | Mark a single notification as read | Authenticated |
| `PATCH` | `/api/notifications/read-all` | Mark all notifications as read | Authenticated |
| `GET` | `/api/dashboard/workspace/:workspaceId` | Fetch aggregated workspace dashboard stats | Member+ |

## 📁 Project Structure

```text
Roots-YourOwnWorkingTree/
├── client/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   └── pixel/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── pages/
│   │   └── services/
│   ├── vercel.json
│   ├── .env.example
│   └── package.json
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── roleMiddleware.js
│   │   └── errorMiddleware.js
│   ├── models/
│   ├── routes/
│   ├── utils/
│   │   ├── seed.js
│   │   ├── logActivity.js
│   │   └── createNotification.js
│   ├── index.js
│   ├── .env.example
│   └── package.json
└── README.md
```

## 📄 License

Built by Aditya as a Full-Stack Web Development Capstone Project.
