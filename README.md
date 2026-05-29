# ContentHub CMS

A production-grade **Content Management System** inspired by Forbes, built with **Node.js**, **Express**, and **MongoDB**. Solves the engineering challenge of managing a high-volume editorial operation: multi-author workflows with role-based publishing controls, structured content with SEO metadata, editorial review pipelines, hierarchical categories, media asset management, and full-text article search.

## Problem Statement

Enterprise publishing platforms require strict editorial governance — writers submit drafts, editors review and publish, admins manage the platform. Content must be SEO-optimised with per-article metadata, organised in hierarchical categories, and discoverable via full-text search. MongoDB's flexible document model is ideal here: article schemas evolve as publishing requirements change without costly migrations. ContentHub implements all of this in a clean, scalable API.

## Features

- **Editorial Workflow** — `draft → in_review → published → archived` state machine
- **Role-Based Access** — Writers, Editors, Admins with granular permissions
- **Article Management** — Full CRUD with slug routing, read-time calculation, scheduled publishing
- **SEO Metadata** — Per-article `metaTitle`, `metaDescription`, `canonicalUrl`, `noIndex`
- **Category System** — Hierarchical categories with article count tracking
- **Tag Taxonomy** — Flexible multi-tag system with normalised lowercase storage
- **Author Profiles** — Rich profiles with social links, bio, and article index
- **Media Assets** — Centralised media registry with dimensions, alt text, and usage tracking
- **Full-Text Search** — MongoDB text indexes across title, content, and excerpt
- **View Counting** — Incremented on read, only for published articles

## Tech Stack

| Layer      | Technology    |
|------------|---------------|
| Runtime    | Node.js 18+   |
| Framework  | Express 4     |
| Database   | MongoDB 7+ (Mongoose 8) |
| Auth       | JWT           |
| Logging    | Winston       |

## Getting Started

```bash
git clone https://github.com/Momahmoses/contenthub-cms.git
cd contenthub-cms
npm install
cp .env.example .env

# Start MongoDB (local)
mongod

# Seed database with categories and admin user
npm run seed

npm run dev
```

Server starts on `http://localhost:5004`.

**Default Admin:** `admin@contenthub.com` / `Admin@1234`

## API Reference

### Auth
| Method | Endpoint              | Description     |
|--------|-----------------------|-----------------|
| POST   | `/api/v1/auth/register` | Register      |
| POST   | `/api/v1/auth/login`    | Login         |
| GET    | `/api/v1/auth/me`       | Current user  |

### Articles
| Method | Endpoint                       | Description                     | Auth   |
|--------|--------------------------------|---------------------------------|--------|
| GET    | `/api/v1/articles`             | List articles (filterable)      | Public |
| GET    | `/api/v1/articles/:slug`       | Get article + increment views   | Public |
| POST   | `/api/v1/articles`             | Create article                  | Writer |
| PATCH  | `/api/v1/articles/:id`         | Update article                  | Writer |
| DELETE | `/api/v1/articles/:id`         | Delete article                  | Editor |
| POST   | `/api/v1/articles/:id/submit`  | Submit draft for review         | Writer |

### Categories
| Method | Endpoint                 | Auth   |
|--------|--------------------------|--------|
| GET    | `/api/v1/categories`     | Public |
| POST   | `/api/v1/categories`     | Editor |
| PATCH  | `/api/v1/categories/:id` | Admin  |

### Authors
| Method | Endpoint             | Description              | Auth   |
|--------|----------------------|--------------------------|--------|
| GET    | `/api/v1/authors`    | List all authors         | Public |
| GET    | `/api/v1/authors/:id`| Author profile + articles| Public |
| PATCH  | `/api/v1/authors/me` | Update own profile       | Writer |

### Media
| Method | Endpoint           | Auth   |
|--------|--------------------|--------|
| GET    | `/api/v1/media`    | Writer |
| POST   | `/api/v1/media`    | Writer |
| DELETE | `/api/v1/media/:id`| Writer |

## Article Status Flow

```
draft ──► in_review ──► published ──► archived
  ▲                                       │
  └───────────────────────────────────────┘
```

## Architecture

```
src/
├── config/       # Mongoose connection
├── controllers/  # auth, article
├── middleware/   # JWT auth + RBAC, error handler (Mongoose-aware)
├── models/       # User, Article, Category, MediaAsset (Mongoose schemas)
├── routes/       # auth, article, category, media, author
└── utils/        # Winston logger, response helpers
database/
└── seed.js       # Seeds categories and admin user
```

## License

MIT — MOMAH MOSES .C.
