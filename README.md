# 🌿 ROOTS — Project Management & Team Collaboration Platform

ROOTS is a full-stack project management and team collaboration platform that empowers teams to organize workspaces, manage projects with Kanban boards, track milestones, and stay aligned through real-time activity feeds and notifications — all with built-in role-based access control.

## ✨ Features

- **Workspaces** — Create isolated team spaces with invite-code-based onboarding
- **Kanban Board** — Drag-and-drop task management across To Do, In Progress, Review, and Done columns
- **Milestones** — Track project goals with due dates and completion status
- **Calendar View** — Visualize task deadlines and upcoming milestones
- **Role-Based Access Control (RBAC)** — Owner, Manager, and Member roles with granular permissions
- **Activity Feed** — Real-time log of all project and task actions
- **Notifications** — In-app alerts for assignments, comments, and status changes
- **Dashboard** — Overview of project progress, overdue tasks, and upcoming deadlines
- **User Profiles** — Customizable profiles with avatar generation and bio
- **Password Recovery** — Forgot/reset password flow with token-based verification

## 🛠 Tech Stack

| Layer    | Technology                       |
| -------- | -------------------------------- |
| Frontend | React 18, Vite, Tailwind CSS    |
| Backend  | Node.js, Express.js             |
| Database | MongoDB, Mongoose               |
| Auth     | JSON Web Tokens (JWT), bcryptjs |

## 🚀 Setup

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas connection string)

### Installation

```bash
git clone https://github.com/your-username/roots.git
cd roots

cd server && npm install
cd ../client && npm install
```

### Environment Variables

Create a `server/.env` file using the example:

```bash
cp server/.env.example server/.env
```

Create a `client/.env` file using the example:

```bash
cp client/.env.example client/.env
```

| Variable       | Description                          | Default                        |
| -------------- | ------------------------------------ | ------------------------------ |
| `MONGO_URI`    | MongoDB connection string            | `mongodb://localhost:27017/roots` |
| `JWT_SECRET`   | Secret key for signing JSON Web Tokens | `your_jwt_secret_here`        |
| `PORT`         | Backend server port                  | `5000`                         |
| `CLIENT_URL`   | Frontend origin for CORS             | `http://localhost:5173`        |
| `VITE_API_URL` | API base URL used by the frontend    | `http://localhost:5000/api`    |

### Seed the Database

```bash
cd server
npm run seed
```

### Run the Application

**Backend:**

```bash
cd server
npm run dev
```

**Frontend:**

```bash
cd client
npm run dev
```

The backend runs on `http://localhost:5000` and the frontend on `http://localhost:5173`.

## 🗄 Database Schema

ROOTS uses 10 MongoDB collections:

| Model             | Description                                                      |
| ----------------- | ---------------------------------------------------------------- |
| **User**          | Stores user credentials, profile info, avatar seed, and reset tokens |
| **Workspace**     | Team workspaces with name, description, owner, and invite code   |
| **WorkspaceMember** | Maps users to workspaces with roles (owner / manager / member)   |
| **Project**       | Projects within a workspace with dates, status, and owner        |
| **ProjectMember** | Maps users to projects they belong to                            |
| **Task**          | Tasks with title, assignees, priority, status, labels, and attachments |
| **Comment**       | Comments on tasks with body text                                 |
| **Milestone**     | Project milestones with due dates and completion tracking         |
| **Activity**      | Audit log of actions across workspaces and projects              |
| **Notification**  | Per-user notifications with read/unread state                    |

## 📡 API Endpoints

All endpoints except Auth (register/login/forgot/reset) require a valid JWT in the `Authorization: Bearer <token>` header.

### Auth

| Method | Endpoint                  | Description               |
| ------ | ------------------------- | ------------------------- |
| POST   | `/api/auth/register`      | Register a new user       |
| POST   | `/api/auth/login`         | Log in and receive JWT    |
| POST   | `/api/auth/logout`        | Log out                   |
| GET    | `/api/auth/me`            | Get current user profile  |
| PUT    | `/api/auth/profile`       | Update profile            |
| PUT    | `/api/auth/change-password` | Change password          |
| POST   | `/api/auth/forgot-password` | Request password reset   |
| POST   | `/api/auth/reset-password`  | Reset password with token |

### Workspaces

| Method | Endpoint                                  | Description              | Access |
| ------ | ----------------------------------------- | ------------------------ | ------ |
| GET    | `/api/workspaces`                         | List user's workspaces   | All    |
| POST   | `/api/workspaces`                         | Create a workspace       | All    |
| GET    | `/api/workspaces/:id`                     | Get workspace details    | All    |
| PUT    | `/api/workspaces/:id`                     | Update workspace         | Owner  |
| POST   | `/api/workspaces/join`                    | Join via invite code     | All    |
| GET    | `/api/workspaces/:id/members`             | List workspace members   | All    |
| PUT    | `/api/workspaces/:id/members/:userId/role` | Update member role       | Owner  |
| DELETE | `/api/workspaces/:id/members/:userId`     | Remove a member          | Owner  |

### Projects

| Method | Endpoint                                 | Description            | Access        |
| ------ | ---------------------------------------- | ---------------------- | ------------- |
| GET    | `/api/projects/workspace/:workspaceId`   | List workspace projects | All           |
| POST   | `/api/projects/workspace/:workspaceId`   | Create a project       | Owner, Manager |
| GET    | `/api/projects/:id`                      | Get project details    | All           |
| PUT    | `/api/projects/:id`                      | Update project         | Owner, Manager |
| PATCH  | `/api/projects/:id/archive`              | Archive project        | Owner, Manager |
| DELETE | `/api/projects/:id`                      | Delete project         | Owner, Manager |
| POST   | `/api/projects/:id/members`              | Add project member     | Owner, Manager |
| DELETE | `/api/projects/:id/members/:userId`      | Remove project member  | Owner, Manager |

### Tasks

| Method | Endpoint                          | Description          | Access |
| ------ | --------------------------------- | -------------------- | ------ |
| GET    | `/api/tasks/project/:projectId`   | List project tasks   | All    |
| POST   | `/api/tasks/project/:projectId`   | Create a task        | All    |
| GET    | `/api/tasks/:id`                  | Get task details     | All    |
| PUT    | `/api/tasks/:id`                  | Update a task        | All    |
| PATCH  | `/api/tasks/:id/status`           | Update task status   | All    |
| DELETE | `/api/tasks/:id`                  | Delete a task        | All    |

### Comments

| Method | Endpoint                       | Description        | Access |
| ------ | ------------------------------ | ------------------ | ------ |
| GET    | `/api/comments/task/:taskId`   | List task comments | All    |
| POST   | `/api/comments/task/:taskId`   | Add a comment      | All    |
| DELETE | `/api/comments/:id`            | Delete a comment   | All    |

### Milestones

| Method | Endpoint                              | Description          | Access |
| ------ | ------------------------------------- | -------------------- | ------ |
| GET    | `/api/milestones/project/:projectId`  | List milestones      | All    |
| POST   | `/api/milestones/project/:projectId`  | Create a milestone   | All    |
| PUT    | `/api/milestones/:id`                 | Update a milestone   | All    |
| DELETE | `/api/milestones/:id`                 | Delete a milestone   | All    |

### Activities

| Method | Endpoint                                   | Description               | Access |
| ------ | ------------------------------------------ | ------------------------- | ------ |
| GET    | `/api/activities/workspace/:workspaceId`   | Workspace activity feed   | All    |
| GET    | `/api/activities/project/:projectId`       | Project activity feed     | All    |

### Notifications

| Method | Endpoint                        | Description             | Access |
| ------ | ------------------------------- | ----------------------- | ------ |
| GET    | `/api/notifications`            | List user notifications | All    |
| PATCH  | `/api/notifications/:id/read`   | Mark one as read        | All    |
| PATCH  | `/api/notifications/read-all`   | Mark all as read        | All    |

### Dashboard

| Method | Endpoint                                 | Description          | Access |
| ------ | ---------------------------------------- | -------------------- | ------ |
| GET    | `/api/dashboard/workspace/:workspaceId`  | Workspace dashboard  | All    |

## 🔐 Demo Credentials

| Role    | Email              | Password  |
| ------- | ------------------ | --------- |
| Owner   | owner@roots.dev    | Demo@123  |
| Manager | manager@roots.dev  | Demo@123  |
| Member  | member@roots.dev   | Demo@123  |

Run `npm run seed` from the `server/` directory to populate the database with demo data including users, a workspace, projects, tasks, comments, milestones, activity logs, and notifications.

## 📁 Project Structure

```
roots/
├── client/                 # React frontend
│   ├── src/
│   ├── .env.example
│   └── package.json
├── server/                 # Express backend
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

This project is built for educational and portfolio purposes.
