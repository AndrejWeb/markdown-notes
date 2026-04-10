# 📝 Markdown Note-Taking App

A feature-rich markdown note-taking application with a three-panel layout, real-time preview, folder organization, tags, and full-text search. Built with **Vue.js 3** and **Express 5**, featuring a dark-themed editor with split-view mode, auto-save, and rich markdown toolbar.

---

## 🛠️ Technologies

![Vue.js](https://img.shields.io/badge/Vue.js_3-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js_24-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_7-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![Pinia](https://img.shields.io/badge/Pinia-FFD859?style=for-the-badge&logo=vuedotjs&logoColor=black)
![JWT](https://img.shields.io/badge/JWT-000000?style=for-the-badge&logo=jsonwebtokens&logoColor=white)

---
![](screenshots/01.png)
![](screenshots/02.png)
![](screenshots/03.png)
![](screenshots/04.png)
---

## ✨ Features

### Core
- 📝 **Markdown Editor** - Write in markdown with syntax highlighting and toolbar
- 👁️ **Live Preview** - Real-time rendered preview of your markdown
- ↔️ **Split View** - Side-by-side editor and preview mode
- 💾 **Auto-Save** - Debounced auto-save as you type (500ms)
- 📁 **Folder Organization** - Hierarchical folder tree with icons and colors
- 🏷️ **Tags** - Color-coded tags for categorization
- 🔍 **Full-Text Search** - Search notes by title and content
- 📌 **Pin & Favorite** - Pin important notes, mark favorites
- 🗑️ **Soft Delete** - Trash with restore and permanent delete
- 📋 **Duplicate Notes** - Quick note duplication
- 📊 **Dashboard Stats** - Note counts, folder stats, recent activity

### Technical
- 🔐 **JWT Authentication** — Secure HttpOnly cookie-based auth with bcrypt
- 🛡️ **Security Hardened** — Rate limiting, input validation, XSS protection, security headers
- 📱 **Responsive Design** - Mobile-friendly with panel switching
- 🎨 **Dark Theme** - Beautiful dark UI with Tailwind CSS v4
- ⚡ **Fast Build** - Vite + SWC for instant hot reload
- 🐳 **Fully Dockerized** - One command to run everything
- 🏗️ **Clean Architecture** - Service layer, route handlers, middleware

---

## 📐 Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Frontend (Nginx)                       │
│                Vue 3 + Pinia + Tailwind CSS              │
│  ┌──────────┐  ┌──────────┐  ┌────────────────────┐     │
│  │ Sidebar   │  │ Notes    │  │ Markdown Editor    │     │
│  │ • Folders │  │ List     │  │ • Edit / Preview   │     │
│  │ • Tags    │  │ • Sort   │  │ • Split View       │     │
│  │ • Search  │  │ • Filter │  │ • Toolbar           │     │
│  │ • Stats   │  │ • Pin    │  │ • Auto-save         │     │
│  └──────────┘  └──────────┘  └────────────────────┘     │
│                       │  /api proxy                       │
└───────────────────────┼──────────────────────────────────┘
                        │
┌───────────────────────┼──────────────────────────────────┐
│               Backend (Express 5)                         │
│  ┌──────────┐  ┌──────────────┐  ┌─────────────────┐    │
│  │  Routes   │→│   Services    │→│    Mongoose      │    │
│  │ • Auth    │  │ • AuthService │  │    Models        │    │
│  │ • Notes   │  │ • NoteService │  │ • User           │    │
│  │ • Folders │  │ • FolderSvc   │  │ • Note           │    │
│  │ • Tags    │  │ • TagService  │  │ • Folder         │    │
│  └──────────┘  └──────────────┘  │ • Tag             │    │
│                                   └────────┬──────────┘    │
└────────────────────────────────────────────┼──────────────┘
                                             │
┌────────────────────────────────────────────┼──────────────┐
│                    MongoDB 7                │              │
│                                             │              │
└─────────────────────────────────────────────┘──────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- **Docker** and **Docker Compose** installed on your machine
- **Git** (to clone the repository)

### Installation & Running

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd markdown-notes
   ```

2. **Start the application**
   ```bash
   docker compose up -d --build
   ```

3. **Wait for services to be ready** (about 30 seconds for first build)
   ```bash
   docker compose ps
   ```

4. **Access the application**
   - 🌐 **Frontend**: [http://localhost:3005](http://localhost:3005)
   - 🔌 **API**: [http://localhost:8014/api](http://localhost:8014/api)

### Demo Account

| Email | Password |
|-------|----------|
| `demo@example.com` | `Password1` |

> **Note:** Seeding only occurs when the database is empty and `SEED_DATABASE=true` (default). Set `SEED_DATABASE=false` in production.

---

## 🐳 Docker Services

| Service | Port | Description |
|---------|------|-------------|
| **frontend** | `3005` | Nginx serving Vue.js SPA + API proxy |
| **api** | `8014` | Express 5 REST API |
| **db** | `27021` | MongoDB 7 database |

### Commands

```bash
# Start all services
docker compose up -d --build

# View logs
docker compose logs -f api
docker compose logs -f frontend

# Stop all services
docker compose down

# Reset database (wipe all data)
docker compose down -v
docker compose up -d --build
```

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login (sets HttpOnly cookie) |
| `POST` | `/api/auth/logout` | Logout (clears cookie) |
| `GET` | `/api/auth/me` | Get current user profile |
| `PUT` | `/api/auth/profile` | Update user profile |

### Notes
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/notes` | List notes (with filters & pagination) |
| `GET` | `/api/notes/:id` | Get a single note |
| `POST` | `/api/notes` | Create a new note |
| `PUT` | `/api/notes/:id` | Update a note |
| `DELETE` | `/api/notes/:id` | Soft delete (move to trash) |
| `POST` | `/api/notes/:id/restore` | Restore from trash |
| `DELETE` | `/api/notes/:id/permanent` | Permanently delete |
| `POST` | `/api/notes/:id/duplicate` | Duplicate a note |
| `POST` | `/api/notes/:id/move` | Move to another folder |
| `POST` | `/api/notes/:id/pin` | Toggle pin status |
| `POST` | `/api/notes/:id/favorite` | Toggle favorite status |
| `DELETE` | `/api/notes/trash/empty` | Empty trash |
| `GET` | `/api/notes/stats` | Get user's note statistics |

### Folders
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/folders` | List all folders |
| `GET` | `/api/folders/tree` | Get folder tree with children |
| `POST` | `/api/folders` | Create a folder |
| `PUT` | `/api/folders/:id` | Update a folder |
| `DELETE` | `/api/folders/:id` | Delete a folder |

### Tags
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/tags` | List all tags with note counts |
| `POST` | `/api/tags` | Create a tag |
| `PUT` | `/api/tags/:id` | Update a tag |
| `DELETE` | `/api/tags/:id` | Delete a tag |
| `POST` | `/api/notes/:noteId/tags/:tagId` | Add tag to note |
| `DELETE` | `/api/notes/:noteId/tags/:tagId` | Remove tag from note |

### Query Parameters for Notes

| Parameter | Type | Description |
|-----------|------|-------------|
| `folderId` | string | Filter by folder ID |
| `tag` | string | Filter by tag ID |
| `search` | string | Search in title and content |
| `pinned` | `true`/`false` | Filter pinned notes |
| `favorite` | `true`/`false` | Filter favorite notes |
| `trashed` | `true`/`false` | Filter trashed notes |
| `sort` | string | Sort by field (updatedAt, createdAt, title) |
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 20, max: 100) |

---

## 🔒 Security

### Authentication & Session Management
- **HttpOnly Cookies** — JWT tokens are stored in HttpOnly cookies (not localStorage), preventing XSS-based token theft
- **Password Policy** — Minimum 8 characters with uppercase, lowercase, and number required
- **bcrypt Hashing** — Passwords hashed with bcrypt (12 salt rounds)
- **JWT Expiry** — Tokens expire after 7 days
- **Logout Endpoint** — Server-side cookie clearing via `POST /api/auth/logout`

### Input Validation & Sanitization
- **Zod Schema Validation** — All inputs validated with strict schemas including max lengths
- **DOMPurify** — Markdown HTML output sanitized before rendering to prevent XSS
- **ObjectId Validation** — MongoDB ObjectId parameters validated with regex before use
- **Pagination Limits** — Query `limit` capped at 100, `page` enforced as positive integer
- **Search Length Limit** — Search queries capped at 200 characters

### Rate Limiting
- **Auth Endpoints** — 10 requests per 15 minutes per IP on login/register
- **API Endpoints** — 100 requests per minute per IP globally

### Security Headers
Both Nginx and Express set:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Content-Security-Policy` (backend)

### Data Protection
- **User Ownership Validation** — All note/folder/tag operations verify user ownership
- **Parent Folder IDOR Protection** — Folder parentId changes validated for ownership
- **Recursive Depth Limit** — Folder deletion limited to 50 levels deep to prevent DoS
- **Error Sanitization** — 500 errors return generic message; stack traces never exposed to client
- **Environment Variables** — DB credentials and JWT secret configurable via environment variables

### Environment Configuration
For production, set these environment variables:
```bash
MONGO_USER=your_db_user
MONGO_PASSWORD=your_strong_password
JWT_SECRET=your-64-char-random-secret-string
SEED_DATABASE=false
```

---

## 🗂️ Project Structure

```
markdown-notes/
├── backend/
│   ├── src/
│   │   ├── config/         # Database & app configuration
│   │   ├── middleware/      # Auth, validation, error handling, rate limiting, security headers
│   │   ├── models/          # Mongoose schemas (User, Note, Folder, Tag)
│   │   ├── routes/          # Express route handlers
│   │   ├── seed/            # Database seeder with demo data
│   │   ├── services/        # Business logic layer
│   │   └── index.ts         # App entry point
│   ├── package.json
│   └── tsconfig.json
├── frontend/
│   ├── src/
│   │   ├── api/             # API client with _id → id normalization
│   │   ├── components/
│   │   │   ├── editor/      # MarkdownEditor, Preview, Toolbar
│   │   │   ├── folders/     # FolderTree, FolderForm
│   │   │   ├── tags/        # TagManager
│   │   │   └── ui/          # Badge, Button, Input, Modal, etc.
│   │   ├── pages/           # Login, Register, MainLayout
│   │   ├── router/          # Vue Router configuration
│   │   ├── stores/          # Pinia stores (auth, notes)
│   │   └── types.ts         # TypeScript interfaces
│   ├── package.json
│   └── vite.config.ts
├── docker/
│   ├── api/Dockerfile
│   └── frontend/
│       ├── Dockerfile
│       └── nginx.conf
├── docker-compose.yml
├── README.md
└── LICENSE
```

---

## 📝 Demo Data

The application comes pre-seeded with:

- **1 User** - Demo account
- **5 Folders** - Personal, Work, Projects, Learning, Side Projects
- **8 Tags** - javascript, typescript, react, vue, nodejs, python, devops, design
- **14 Active Notes** - Various markdown notes with rich content
- **2 Trashed Notes** - For testing trash/restore functionality

### Sample Notes Include
- Project Architecture Plan (pinned & favorited)
- Weekly Team Meeting Notes (pinned)
- Docker Deployment Checklist
- Vue 3 Composition API Notes
- TypeScript Generics Deep Dive
- React Hooks Patterns
- And more...

---

## 📝 License

MIT License with Attribution Clause

Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

1. The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

2. **Attribution Clause for Commercial Use**: If this software, or any derivative work based on it, is used for commercial purposes, the following conditions must be met:
   - A visible link to [https://aaweb.tech](https://aaweb.tech) must be included in the product, website, or application (e.g., in the footer, about page, or credits section).
   - The link must be accompanied by the text: **"Built upon an original idea and codebase from [aaweb.tech](https://aaweb.tech)"** or similar attribution that clearly credits the original source.
   - This attribution is greatly appreciated and helps support the continued development of open-source projects.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
