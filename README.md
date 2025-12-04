# RileyOS

A production-grade "Life OS" web app tailored for a single power user. Built with Next.js, TypeScript, Prisma, and Tailwind CSS.

## Features

- **Fitness**: Track workouts, exercise templates, sets, reps, and 1RM estimates.
- **Finance**: Track accounts, holdings, and portfolio value over time (manual or CSV import).
- **Study**: Manage courses, assignments, due dates, and grades.
- **Habits**: Daily/weekly habit tracker with streak visualization.
- **Relationships**: Log interactions with friends/family/dates.
- **Automation**: Kanban board for personal projects and automation ideas.

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS, Recharts, React Query.
- **Backend**: Next.js API Routes, Prisma ORM, NextAuth.js.
- **Database**: SQLite (local file).

## Getting Started

### Prerequisites

- Node.js 18+
- npm

### Installation

1.  Install dependencies:
    ```bash
    npm install
    ```

2.  Initialize the database:
    ```bash
    # Generate Prisma client
    npx prisma generate

    # Push schema to SQLite database
    npx prisma db push

    # Seed the database with demo data
    npm run prisma:seed
    ```

3.  Run the development server:
    ```bash
    npm run dev
    ```

4.  Open [http://localhost:3000](http://localhost:3000) with your browser.

### Authentication

The app uses a simple email-based credential login (simulated).
- **Email**: `demo@example.com`
- **Password**: (Any, or none required for this demo setup)

## Project Structure

- `/app`: Next.js App Router pages and API routes.
- `/components`: Shared UI components.
- `/lib`: Utility functions and configuration (Prisma, Auth).
- `/prisma`: Database schema and seed script.

## Customization

- To change the database to PostgreSQL or MySQL, update `prisma/schema.prisma` and the `.env` configuration (not currently used for SQLite).
- Modify `tailwind.config.ts` to change the theme colors.
