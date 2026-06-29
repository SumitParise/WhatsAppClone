# Enterprise WhatsApp Web Clone

This is a production-ready, enterprise-grade clone of WhatsApp Web, engineered with a **.NET 10 Clean Architecture** backend and a **React 19 + TypeScript + Vite + Tailwind CSS v4** frontend. Real-time updates (messaging, online indicators, typing indicators, read receipts, and reactions) are powered by **ASP.NET Core SignalR**. Caching is handled via **Redis**, and databases are structured in normalized **PostgreSQL** schemas.

---

## Tech Stack

### Backend
- **Core**: .NET 10 Web API, ASP.NET Core
- **Database**: PostgreSQL with Entity Framework Core
- **Cache & Presence State**: Redis
- **Architecture**: Domain-Driven Design (Clean Architecture)
- **Patterns**: Repository Pattern, Unit of Work, CQRS (MediatR), validation pipelines (FluentValidation)
- **Mapping**: AutoMapper
- **Security**: JWT tokens & secure HttpOnly Refresh Tokens, PBKDF2 cryptography for secure password hashing
- **Real-Time Layer**: SignalR Hubs (PresenceHub, ChatHub)

### Frontend
- **Core**: React 19, TypeScript, Vite
- **Styling**: Tailwind CSS v4, Lucide Icons, Framer Motion (smooth UI slides & modal pops)
- **State Management**: Redux Toolkit, TanStack React Query v5
- **Forms**: React Hook Form with Zod schema verification
- **Network client**: Axios with automatic concurrent token refresh queues

### DevOps & Containers
- Docker, Docker Compose

---

## Architecture Directory

```text
workspace/
├── client/                     # React 19 Frontend Web Client
│   ├── src/
│   │   ├── api/                # Axios configuration and token refresh queue
│   │   ├── components/         # Shared components (Avatar, Modals, Drawers)
│   │   ├── pages/              # Login, Register, Dashboard Workspace
│   │   ├── redux/              # Redux slices (Auth, Chats, Messages)
│   │   └── services/           # SignalR WebSockets client and API calls
├── src/                        # .NET 10 Clean Architecture Backend
│   ├── Domain/                 # Enterprise entities, enums, rules
│   ├── Application/            # CQRS commands, queries, MediatR logic, DTOs
│   ├── Infrastructure/         # JWT generation, file storage, Redis implementations
│   ├── Persistence/            # DbContext, migrations, repositories, unit of work
│   └── API/                    # Web API endpoints, Middleware, SignalR Hubs
└── docker-compose.yml          # DevOps service orchestrator
```

---

## Quick Start (Docker Compose)

The easiest way to run the entire environment (frontend, backend, database, and Redis cache) is using Docker Compose.

### 1. Requirements
Ensure you have [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed on your machine.

### 2. Run the Stack
Open your terminal in the project root directory and execute:

```bash
docker-compose up --build -d
```

This will automatically pull, build, link, and startup:
- PostgreSQL at `localhost:5432`
- Redis at `localhost:6379`
- Backend API at `http://localhost:5000` (Swaggers / OpenAPIs at `http://localhost:5000/openapi/v1.json`)
- React Web App at `http://localhost:5173`

---

## Manual Local Development Setup

If you prefer to run the components locally for debugging:

### 1. Database & Cache (Docker fallback)
You can launch PostgreSQL and Redis via Docker Compose while running code on your IDEs:

```bash
docker-compose up -d db redis
```

### 2. Run Backend Web API
Navigate to the `src` folder:

```bash
cd src
dotnet restore
dotnet build
dotnet ef database update --project Persistence/WhatsAppClone.Persistence.csproj --startup-project API/WhatsAppClone.API.csproj
dotnet run --project API/WhatsAppClone.API.csproj
```

*Note: The application automatically applies migrations and seeds 5 test users on startup!*

**Test Accounts (Password: `Password123!` for all):**
1. `alice@whatsapp.com`
2. `bob@whatsapp.com`
3. `charlie@whatsapp.com`
4. `diana@whatsapp.com`
5. `ethan@whatsapp.com`

### 3. Run Frontend React App
Navigate to the `client` folder:

```bash
cd client
npm install
npm run dev
```

Open `http://localhost:5173` in your browser. Open multiple private browser windows to test real-time chat between accounts!
