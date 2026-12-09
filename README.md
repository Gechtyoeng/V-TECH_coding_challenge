# Todo App

A simple Todo CRUD application built with **Next.js, TypeScript, Tailwind CSS, and Supabase**.

## Tech Stack

- Next.js
- TypeScript
- Tailwind CSS
- Supabase (Database)
- Vercel (Deployment)

## Features

- Create todos
- View todos
- Update todos
- Delete todos
- Store todos in Supabase

## Getting Started

### 1. Clone the repository

```bash
git clone <your-repository-url>
cd <project-folder>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
SUPABASE_SECRET_KEY=your_service_role_key
```

Keep your service role key secret. Never expose it in client-side code or commit it to GitHub.

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deployment

The application is deployed on **Vercel**. Configure the required environment variables in your Vercel project settings before deployment.

---

**Built with Next.js and Supabase.**
