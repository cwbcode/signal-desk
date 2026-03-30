# SignalDesk

SignalDesk is a phone-first, mobile-responsive web app for independent workers and tiny service businesses. It helps a solo operator turn messy inbound work opportunities into organized leads, drafted quotes, tracked jobs, and simple business insight.

This is NOT a full CRM, not a social inbox aggregator, not invoicing software, and not a giant AI platform. It's a realistic, coherent MVP foundation designed for practical daily use.

## Stack
- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Database**: Prisma + SQLite (using Prisma 7 and Better-SQLite3 adapter)
- **Validation**: Zod (all inputs and data mutations)
- **Architecture**: Domain models, schemas, services, server actions, UI components, and App Router pages.

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Setup the Database
Run the setup script which will apply Prisma migrations and seed the database with realistic sample data:
```bash
npm run db:setup
```

*(Note: The database runs on SQLite locally for ease of development but is configured to be easily swappable to PostgreSQL. The DB file is saved as `dev.db` at the project root.)*

### 3. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Key Features

1. **Dashboard Overview**: A quick view of new leads, follow-ups needed, active jobs, unpaid jobs, and a timeline of recent activity.
2. **Lead Management**: 
   - Capture leads with details (source, urgency, budget signal, raw message).
   - "Mock AI" utilities that generate helpful summaries and draft replies.
   - Status tracking from "New" to "Quote Drafted" to either Won/Lost/Archived.
   - Assign follow-up dates.
3. **Job Tracking**:
   - Convert a won lead directly into a job.
   - Track job progress (Quoted, Scheduled, In Progress, Completed, Unpaid, Paid).
   - Track quoted vs. final amounts.
4. **Insights**:
   - Dynamic charts and patterns evaluating win rates, busiest lead sources, and most requested services over time.

## Design Philosophy

- **Phone-first**: The interface features a bottom navigation bar on mobile devices and a sidebar on desktop.
- **Layered Architecture**: Clear separation of concern between `actions` (server actions), `services` (business logic), `schemas` (validation), and UI.
- **No-Hype**: Real-world functionality for service businesses without over-engineered platform fluff. 
