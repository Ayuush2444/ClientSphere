# ClientSphere

### Enterprise CRM, Sales Pipeline & Workflow Automation Platform

\<p align="center">   A full-stack CRM platform for managing customer relationships, tracking sales opportunities, and automating business workflows. \</p>

\<p align="center">   \<img src="[https://img.shields.io/badge/Next.js-Frontend-black?logo=next.js](https://img.shields.io/badge/Next.js-Frontend-black?logo=next.js)" alt="Next.js" />   \<img src="[https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js&logoColor=white](https://img.shields.io/badge/Node.js-Backend-339933?logo=node.js\&logoColor=white)" alt="Node.js" />   \<img src="[https://img.shields.io/badge/TypeScript-Language-3178C6?logo=typescript&logoColor=white](https://img.shields.io/badge/TypeScript-Language-3178C6?logo=typescript\&logoColor=white)" alt="TypeScript" />   \<img src="[https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql\&logoColor=white)" alt="PostgreSQL" />   \<img src="[https://img.shields.io/badge/Redis-Queue%20%26%20Cache-DC382D?logo=redis&logoColor=white](https://img.shields.io/badge/Redis-Queue%20%26%20Cache-DC382D?logo=redis\&logoColor=white)" alt="Redis" />   \<img src="[https://img.shields.io/badge/Docker-Containerization-2496ED?logo=docker&logoColor=white](https://img.shields.io/badge/Docker-Containerization-2496ED?logo=docker\&logoColor=white)" alt="Docker" /> \</p>

---

## Overview

**ClientSphere** is an enterprise-oriented Customer Relationship Management (CRM) platform designed to streamline sales operations, organize customer information, and improve visibility across the sales lifecycle.

The platform brings leads, contacts, companies, opportunities, and sales activities into a centralized workspace. It combines a modern web interface with a modular backend architecture and a dedicated intelligence service for data-driven sales insights.

Beyond traditional CRM functionality, ClientSphere incorporates background job processing to support asynchronous operations such as lead scoring, CSV imports, and automated workflows.

The project is designed with maintainability, security, scalability, and clear separation of responsibilities in mind.

## Key Features

### Customer & Lead Management

- Create, view, update, and manage customer leads.
- Maintain centralized contact and company records.
- Track lead status and progression through the sales lifecycle.
- Support CSV-based lead imports.
- Detect potential duplicate lead records.

### Sales Pipeline & Opportunities

- Organize opportunities into configurable sales pipelines.
- Track opportunity stages, deal values, and expected closing dates.
- Assign opportunity owners and collaborate with team members.
- Monitor opportunity progress and sales activity.
- Support structured opportunity management.

### Intelligence & Automation

- Integrate a Python-based intelligence service.
- Generate lead scores using configurable scoring logic.
- Process lead-scoring requests asynchronously.
- Use Redis and BullMQ for background job management.
- Support automated sales workflows and future intelligence enhancements.

### Authentication & Authorization

- User registration and login.
- JWT-based authentication.
- Refresh-token lifecycle management and revocation.
- Role-based access control (RBAC).
- Protected API endpoints and request validation.

### Activity Tracking

- Record interactions and activities associated with customers and opportunities.
- Maintain visibility into sales-related actions.
- Support activity history for better follow-up and accountability.

### Developer Experience

- Modular Express API architecture.
- Prisma ORM with PostgreSQL.
- API documentation through OpenAPI and Swagger UI.
- Docker-based local development environment.
- Dedicated testing infrastructure.

## Technology Stack

| Layer             | Technology                | Responsibility                              |
| ----------------- | ------------------------- | ------------------------------------------- |
| Frontend          | Next.js, React            | CRM interface and application routing       |
| Language          | TypeScript                | Type safety across frontend and backend     |
| Styling           | Tailwind CSS              | Responsive user interface                   |
| Backend           | Node.js, Express.js       | REST APIs and business logic                |
| Intelligence      | Python, FastAPI, Pydantic | Lead scoring and sales intelligence         |
| Database          | PostgreSQL                | Persistent relational data                  |
| ORM               | Prisma                    | Database access and schema management       |
| Queue             | Redis, BullMQ             | Background jobs and asynchronous processing |
| Authentication    | JWT, Refresh Tokens       | Authentication and session management       |
| API Documentation | OpenAPI, Swagger UI       | API reference and testing                   |
| Infrastructure    | Docker, Docker Compose    | Containerized development environment       |

## System Architecture

ClientSphere follows a modular architecture that separates the user interface, business logic, intelligence processing, and background execution.

```mermaid
flowchart TD
    U[User] --> W[Next.js Web Application]
    W --> A[Express REST API]
    A --> D[(PostgreSQL)]
    A --> R[(Redis)]
    R --> Q[BullMQ Job Queue]
    Q --> WK[Background Worker]
    WK --> I[FastAPI Intelligence Service]
    I --> WK
    WK --> D
    A --> S[Swagger / OpenAPI]
```

### Architecture Components

| Component            | Description                                                                     |
| -------------------- | ------------------------------------------------------------------------------- |
| Web Application      | Provides the CRM dashboard, customer management, and sales pipeline interface.  |
| Express API          | Handles authentication, authorization, validation, and CRM business operations. |
| Intelligence Service | Provides lead-scoring and sales intelligence functionality.                     |
| PostgreSQL           | Stores users, leads, contacts, companies, opportunities, and related records.   |
| Redis                | Supports queue processing and caching.                                          |
| BullMQ Worker        | Executes background tasks independently of user-facing API requests.            |

## Project Structure

```text
clientsphere/
│
├── apps/
│   ├── web/                      # Next.js frontend
│   │   └── src/
│   │       ├── app/
│   │       ├── components/
│   │       ├── hooks/
│   │       └── lib/
│   │
│   └── api/                      # Express backend
│       └── src/
│           ├── config/
│           ├── middleware/
│           ├── modules/
│           ├── routes/
│           ├── services/
│           └── server.ts
│
├── services/
│   └── intelligence/             # FastAPI intelligence service
│       ├── app/
│       └── tests/
│
├── db/                           # Database-related resources
├── packages/                     # Shared packages and contracts
├── workers/                      # Background job processors
├── tests/                        # Integration and end-to-end tests
│
├── docs/
│   ├── architecture/
│   └── api/
│
├── deploy/                       # Deployment configurations
├── evidence/
│   ├── screenshots/
│   └── test-reports/
│
├── docker-compose.yml
└── README.md
```

*The structure above describes the intended organization; update it to reflect the actual files in the repository.*

## Getting Started

Follow these steps to run ClientSphere locally.

### Prerequisites

Make sure the following tools are installed:

- [Node.js](https://nodejs.org/) and npm
- [Python 3.13](https://www.python.org/)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/)

### 1. Clone the Repository

```bash
git clone <YOUR_REPOSITORY_URL>
cd clientsphere
```

### 2. Configure Environment Variables

Create the required environment files:

```text
clientsphere/
├── .env
├── apps/
│   ├── api/.env
│   └── web/.env.local
```

Configure the variables required by each service.

Example configuration:

**Root `.env`**

```env
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/clientsphere
REDIS_URL=redis://localhost:6379
```

**API environment**

```env
API_PORT=5000
WEB_ORIGIN=http://localhost:3000

JWT_ACCESS_SECRET=replace_with_a_secure_secret
JWT_REFRESH_SECRET=replace_with_a_different_secure_secret
```

**Web environment**

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api/v1
```

> These are illustrative examples. Match the variable names and configuration to the actual application code. Use strong, unique secrets and never commit real credentials.

### 3. Start Infrastructure

Start the database and Redis services using Docker Compose:

```bash
docker compose build
docker compose up -d
```

Verify the containers:

```bash
docker compose ps
```

### 4. Install Dependencies

From the repository root:

```bash
npm install
```

Install Python dependencies:

```bash
cd services/intelligence
pip install -r requirements.txt
```

### 5. Run Database Migrations

Run the database migration command configured by the API project.

For example, if Prisma Migrate is configured:

```bash
cd apps/api
npx prisma migrate dev
npx prisma generate
```

Use the migration workflow already established in the repository. Do not run migrations against an existing database without checking its migration history first.

### 6. Start the Application

From the repository root, use the configured development scripts:

```bash
npm run dev
```

If services are started separately, use their respective development commands.

## Application Endpoints

| Service               | Local URL                                                        |
| --------------------- | ---------------------------------------------------------------- |
| Web Application       | [http://localhost:3000](http://localhost:3000)                   |
| Express API           | [http://localhost:5000](http://localhost:5000)                   |
| Swagger Documentation | [http://localhost:5000/api/docs](http://localhost:5000/api/docs) |
| Intelligence API      | [http://localhost:8000](http://localhost:8000)                   |
| FastAPI Documentation | [http://localhost:8000/docs](http://localhost:8000/docs)         |

These addresses assume the services are configured to use the ports shown above.

## API Overview

The Express API provides REST endpoints for the platform's primary CRM operations.

| Module         | Example Endpoint        | Purpose                         |
| -------------- | ----------------------- | ------------------------------- |
| Authentication | `/api/v1/auth`          | Registration, login, and logout |
| Leads          | `/api/v1/leads`         | Lead management                 |
| Contacts       | `/api/v1/contacts`      | Contact management              |
| Companies      | `/api/v1/companies`     | Company management              |
| Opportunities  | `/api/v1/opportunities` | Sales opportunity management    |
| Pipelines      | `/api/v1/pipelines`     | Pipeline and stage management   |
| Activities     | `/api/v1/activities`    | Activity tracking               |

*Endpoint examples are illustrative. Refer to the generated OpenAPI documentation for implemented routes and request schemas.*

## Background Processing

ClientSphere uses Redis and BullMQ to handle asynchronous tasks outside the main request-response cycle.

Potential background workflows include:

- Lead scoring and prioritization.
- CSV lead imports and validation.
- Duplicate detection.
- Automated sales workflow execution.
- Notifications and follow-up processing.

The worker architecture allows longer-running operations to execute independently from the Express API.

## Security Considerations

Security is a core consideration in the application architecture.

The platform is designed to incorporate:

- JWT-based authentication.
- Refresh-token rotation and revocation.
- Role-based access control.
- Protected routes and API authorization middleware.
- Request validation and safe input handling.
- Environment-based secret management.
- API rate limiting.
- Database access controls and relational constraints.

Sensitive credentials should be stored in environment variables and excluded from version control.

## Testing

Testing is important for verifying API behavior, business logic, and application reliability.

### API Tests

```bash
npm run test:api
```

### Python Tests

```bash
cd services/intelligence
python -m pytest
```

### Areas to Test

- Authentication and authorization.
- Lead, contact, and company operations.
- Opportunity creation and updates.
- Role-based access restrictions.
- Lead-scoring behavior.
- CSV import validation and duplicate handling.
- Background job execution and retry behavior.
- API error handling and input validation.

Record actual test results and coverage before publishing project evidence.

## Development Commands

The following commands represent the intended project workflow. Ensure each script exists in the root `package.json` before using it.

| Command                | Purpose                           |
| ---------------------- | --------------------------------- |
| `npm run dev`          | Start the development environment |
| `npm run build:api`    | Build the Express API             |
| `npm run build:web`    | Build the Next.js application     |
| `npm run test:api`     | Run API tests                     |
| `docker compose up -d` | Start infrastructure containers   |
| `docker compose down`  | Stop containers                   |

## Roadmap

The following roadmap describes areas for continued development. Completion status should be updated as features are implemented and tested.

- [ ] Complete CRM dashboard and responsive layouts.
- [ ] Implement authentication and refresh-token revocation.
- [ ] Complete lead, contact, and company management.
- [ ] Implement opportunity and sales pipeline workflows.
- [ ] Add opportunity team collaboration.
- [ ] Complete lead scoring through the intelligence service.
- [ ] Implement CSV imports and duplicate detection.
- [ ] Add background job retries and failure handling.
- [ ] Expand automated API and integration tests.
- [ ] Complete Swagger documentation.
- [ ] Add deployment configuration and production monitoring.

## Documentation & Project Evidence

Additional technical documentation and implementation evidence are maintained in:

```text
docs/
├── architecture/
└── api/

evidence/
├── screenshots/
└── test-reports/
```

This documentation can include:

- System architecture diagrams.
- Database schema and entity relationships.
- API specifications.
- Application screenshots.
- Test reports and coverage summaries.
- Deployment and infrastructure evidence.

## Contributing

Contributions and suggestions are welcome.

1. Fork the repository.
2. Create a feature branch.
3. Implement and test your changes.
4. Commit with a descriptive message.
5. Open a pull request with a clear explanation.

Please keep changes modular and follow the existing project conventions.

## License

A license has not yet been specified. Add an appropriate license before distributing or publishing the project.

---

\<p align="center">
&#x20; \<strong>ClientSphere\</strong>\<br/>
&#x20; Bringing customer relationships, sales operations, and workflow automation together.
\</p>
