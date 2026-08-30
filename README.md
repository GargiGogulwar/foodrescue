# 🍲 FoodRescue

**Turning Surplus Food Into Hope.**

FoodRescue is a full-stack platform that connects restaurants, hostels, bakeries,
caterers, and event organizers who have surplus edible food with NGOs and
volunteers who can collect and distribute that food to people in need.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Features](#features)
3. [Architecture](#architecture)
4. [Technology Stack](#technology-stack)
5. [MongoDB Schema](#mongodb-schema)
6. [API Documentation](#api-documentation)
7. [Local Installation](#local-installation)
8. [Docker Instructions](#docker-instructions)
9. [Demo Credentials](#demo-credentials)
10. [Folder Structure](#folder-structure)
11. [Future Deployment: Terraform, Ansible & AWS](#future-deployment-terraform-ansible--aws)

---

## Problem Statement

Every day, restaurants, hostels, bakeries, and event caterers throw away large
quantities of perfectly edible surplus food simply because there is no fast,
reliable channel connecting that surplus to the NGOs and volunteers already
working to feed people in need. FoodRescue closes that gap with a simple
platform: a donor lists surplus food in minutes, a nearby NGO claims it, and
the pickup-to-distribution journey is tracked end-to-end.

## Features

**Food Donors** can register, log in, create/edit/delete food listings, and
track listings through Available → Claimed → Picked Up → Distributed.

**NGOs / Volunteers** can register, log in, search and filter available food
by area/type/quantity, claim listings, and update pickup status through to
distribution.

**Admins** get a read-only overview of all users, listings, claims, and
platform-wide statistics, including pending and expired listings.

The platform enforces **strict, valid status transitions** at the API level —
a listing can only move `Available → Claimed → Picked Up → Distributed`, and
any invalid jump (e.g. marking something "Distributed" before it was picked
up) is rejected with a `400` error.

## Architecture

```
┌──────────────┐      HTTP/JSON       ┌──────────────┐      Motor/PyMongo      ┌──────────────┐
│   Next.js     │ ───────────────────▶ │   FastAPI     │ ───────────────────────▶ │   MongoDB     │
│  (Frontend)   │ ◀─────────────────── │   (Backend)   │ ◀─────────────────────── │  (Database)   │
└──────────────┘     JWT-authenticated └──────────────┘                          └──────────────┘
```

- The Next.js frontend proxies all `/api/*` requests to the FastAPI backend
  via `next.config.js` rewrites, so the browser never needs to know the
  backend's real address and CORS issues are avoided in production.
- The FastAPI backend exposes a REST API, validates all input with Pydantic,
  authenticates requests with JWT bearer tokens, and enforces role-based
  authorization (donor / ngo / admin) on every protected route.
- MongoDB stores three collections: `users`, `foodListings`, and `claims`,
  with indexes on the fields used for filtering and lookups.

## Technology Stack

| Layer            | Technology                                  |
|-------------------|----------------------------------------------|
| Frontend          | Next.js 14 (App Router), React 18, TypeScript |
| Styling           | Tailwind CSS                                  |
| Backend           | Python FastAPI                                |
| Database          | MongoDB                                       |
| Driver            | PyMongo Async (native async client)           |
| Authentication    | JWT (python-jose)                             |
| Password hashing  | bcrypt                                        |
| Containerization  | Docker + Docker Compose                       |
| Future deployment | Terraform + Ansible + AWS EC2                 |

> **Note on the database driver:** the spec called for Motor or Beanie. During
> development, Motor's release available in this environment was incompatible
> with the installed PyMongo version. Since PyMongo 4.9+ ships a native
> async API (`pymongo.AsyncMongoClient`) that Motor itself is being
> superseded by, the backend uses that native async client instead — same
> `async`/`await` interface, one less dependency, actively maintained by the
> MongoDB driver team.

No external API keys, Firebase, Supabase, Clerk, or Auth0 are used anywhere in
this project. Everything runs against a local (or self-hosted) MongoDB instance.

## MongoDB Schema

### `users`
| Field         | Type     | Notes                          |
|---------------|----------|---------------------------------|
| `_id`         | ObjectId | primary key                    |
| `name`        | string   |                                 |
| `email`       | string   | unique, indexed                |
| `passwordHash`| string   | bcrypt hash, never returned    |
| `role`        | string   | `donor` \| `ngo` \| `admin`    |
| `phone`       | string   |                                 |
| `area`        | string   |                                 |
| `createdAt`   | datetime |                                 |

### `foodListings`
| Field           | Type     | Notes                                                        |
|-----------------|----------|----------------------------------------------------------------|
| `_id`           | ObjectId | primary key                                                    |
| `title`         | string   |                                                                  |
| `foodType`      | string   | Cooked Meals / Bakery / Fruits / Vegetables / Packaged Food / Beverages / Other |
| `quantity`      | number   | must be > 0                                                    |
| `unit`          | string   |                                                                  |
| `area`          | string   | indexed                                                        |
| `pickupAddress` | string   |                                                                  |
| `pickupBefore`  | datetime | must be in the future at creation                              |
| `description`   | string   |                                                                  |
| `foodPreference`| string   | Vegetarian / Non Vegetarian                                    |
| `donorId`       | string   | references `users._id`, indexed                                |
| `status`        | string   | Available / Claimed / Picked Up / Distributed / Expired, indexed |
| `createdAt`     | datetime |                                                                  |
| `updatedAt`     | datetime |                                                                  |

### `claims`
| Field           | Type     | Notes                                     |
|-----------------|----------|---------------------------------------------|
| `_id`           | ObjectId | primary key                                |
| `foodId`        | string   | references `foodListings._id`, indexed     |
| `ngoId`         | string   | references `users._id`, indexed            |
| `donorId`       | string   | references `users._id`, indexed            |
| `status`        | string   | Claimed / Picked Up / Distributed          |
| `claimedAt`     | datetime |                                              |
| `pickedUpAt`    | datetime \| null |                                       |
| `distributedAt` | datetime \| null |                                       |

## API Documentation

Interactive Swagger docs are available at `http://localhost:8000/docs` once
the backend is running. Summary below:

### Auth
| Method | Endpoint             | Auth   | Description                  |
|--------|-----------------------|--------|-------------------------------|
| POST   | `/api/auth/register`  | Public | Create a donor or NGO account |
| POST   | `/api/auth/login`     | Public | Log in, returns a JWT         |
| GET    | `/api/auth/me`        | Bearer | Get the current user's profile |

### Food
| Method | Endpoint                | Auth          | Description                                   |
|--------|---------------------------|---------------|-------------------------------------------------|
| POST   | `/api/foods`               | Donor only    | Create a food listing                          |
| GET    | `/api/foods`                | Public        | List/search/filter listings (status, area, foodType, foodPreference, minQuantity, search, mine) |
| GET    | `/api/foods/{id}`           | Public        | Get one listing's full details                 |
| PUT    | `/api/foods/{id}`           | Owning donor  | Edit a listing (only while `Available`)        |
| DELETE | `/api/foods/{id}`           | Owning donor  | Delete a listing (only while `Available`/`Expired`) |

### Claims
| Method | Endpoint                          | Auth       | Description                              |
|--------|--------------------------------------|------------|--------------------------------------------|
| POST   | `/api/claims/{foodId}`               | NGO only   | Claim an `Available` listing               |
| GET    | `/api/claims/my`                     | NGO/Donor  | List the current user's claims             |
| PUT    | `/api/claims/{claimId}/pickup`       | Owning NGO | `Claimed` → `Picked Up`                    |
| PUT    | `/api/claims/{claimId}/distribute`   | Owning NGO | `Picked Up` → `Distributed`                |
| GET    | `/api/claims/food/{foodId}`          | NGO/Donor  | Get the claim tied to a specific listing   |

### Admin
| Method | Endpoint            | Auth  | Description                         |
|--------|-----------------------|-------|---------------------------------------|
| GET    | `/api/admin/stats`     | Admin | Platform-wide statistics             |
| GET    | `/api/admin/users`     | Admin | All registered users                 |
| GET    | `/api/admin/foods`     | Admin | All food listings                    |
| GET    | `/api/admin/claims`    | Admin | All claims                           |

All error responses use the shape `{"detail": "..."}` or, for validation
errors, `{"detail": "Validation error", "errors": [{"field": ..., "message": ...}]}`.

## Local Installation

### Prerequisites
- Node.js 20+
- Python 3.11+
- MongoDB running locally (`mongod`) or via Docker: `docker run -d -p 27017:27017 mongo:7`

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # adjust if your MongoDB isn't on localhost:27017

# Seed demo data (10 users, 20 listings)
python -m app.seed

# Start the API
uvicorn app.main:app --reload --port 8000
```

The API is now live at `http://localhost:8000` (docs at `/docs`).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The app is now live at `http://localhost:3000`. It proxies `/api/*` requests
to `http://localhost:8000` automatically in dev mode.

### 3. Verify

1. Open `http://localhost:3000` — the landing page should render.
2. Register a new Donor account, or log in with a seeded demo account (see
   [Demo Credentials](#demo-credentials)).
3. As a donor, create a food listing.
4. Log out, register/log in as an NGO, and claim that listing from the
   "Available Food" tab.
5. Mark it "Picked Up" then "Distributed" — watch both dashboards update.

## Docker Instructions

The entire stack — MongoDB, backend, and frontend — starts with one command
from the project root:

```bash
cp .env.example .env     # optional: customize JWT_SECRET etc.
docker compose up --build
```

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:8000` (docs at `/docs`)
- MongoDB: `mongodb://localhost:27017`

To seed demo data into the Dockerized MongoDB:

```bash
docker compose exec backend python -m app.seed
```

To stop everything:

```bash
docker compose down          # keep data
docker compose down -v       # also wipe the MongoDB volume
```

## Demo Credentials

All seeded accounts use the password: **`password123`**

| Role  | Email                        |
|-------|-------------------------------|
| Admin | admin@foodrescue.com          |
| Donor | spiceroute@donor.com          |
| Donor | sunrisehostel@donor.com       |
| Donor | goldencrust@donor.com         |
| NGO   | helpinghands@ngo.com          |
| NGO   | foodforall@ngo.com            |
| NGO   | sevabharti@ngo.com            |

(Run `python -m app.seed` to (re)create these — see the printed list for the
full set of 10 demo users.)

## Folder Structure

```
foodrescue/
├── backend/
│   ├── app/
│   │   ├── auth/            # JWT + password hashing, role guards
│   │   ├── models/           # Pydantic request/response schemas
│   │   ├── routers/          # auth, foods, claims, admin route handlers
│   │   ├── config.py         # environment-driven settings
│   │   ├── database.py       # MongoDB client, collections, indexes
│   │   ├── main.py           # FastAPI app entrypoint
│   │   └── seed.py           # demo data seeding script
│   ├── requirements.txt
│   ├── Dockerfile
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── app/               # Next.js App Router pages
│   │   │   ├── page.tsx                 # Landing page
│   │   │   ├── about/page.tsx
│   │   │   ├── login/page.tsx
│   │   │   ├── register/page.tsx
│   │   │   ├── donor/dashboard/page.tsx
│   │   │   ├── ngo/dashboard/page.tsx
│   │   │   ├── admin/dashboard/page.tsx
│   │   │   └── foods/[id]/page.tsx
│   │   ├── components/        # Navbar, Footer, FoodCard, StatusBadge, etc.
│   │   ├── context/            # AuthContext (global session state)
│   │   ├── lib/                 # axios API client
│   │   └── types/               # shared TypeScript types
│   ├── package.json
│   ├── tailwind.config.ts
│   └── Dockerfile
├── terraform/            # placeholder for future AWS infra-as-code
├── ansible/              # placeholder for future EC2 configuration
├── docker-compose.yml
├── .env.example
└── README.md
```

## Future Deployment: Terraform, Ansible & AWS

The application is intentionally structured so that the same Docker images
built for local development can be deployed unchanged to AWS:

1. **Terraform** (`/terraform`) will provision a VPC, an EC2 instance (or ASG),
   security groups, and an Elastic IP / load balancer.
2. **Ansible** (`/ansible`) will configure that EC2 instance — installing
   Docker and Docker Compose, cloning this repository, writing a production
   `.env`, and running `docker compose up -d --build`.
3. **AWS EC2** hosts the running containers; MongoDB can either run in its
   own container backed by an EBS volume, or be swapped for a managed
   MongoDB Atlas cluster by changing only the `MONGODB_URL` environment
   variable — no application code changes required.

See `terraform/README.md` and `ansible/README.md` for the planned structure
and workflow in more detail.

---

Built to reduce food waste, one rescued meal at a time. 🌱
