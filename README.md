# 🤖 AI Career Counselor

An intelligent, full-stack chat application designed to provide personalized career advice and guidance using Google's Gemini AI. Built with a modern, type-safe tech stack.

**Live Demo:** [https://your-project-name.vercel.app](https://career-ai-counselor.vercel.app)

## Screenshots

| Dark Mode | Light Mode |
| :---: | :---: |
| ![Dark Mode Screenshot](link-to-your-dark-mode-image.png) | ![Light Mode Screenshot](link-to-your-light-mode-image.png) |


## About The Project

This application serves as an AI-powered career counselor. Users can sign in with their Google account to start a conversation, and the AI provides meaningful guidance. All chat sessions are saved, and users can continue their conversations at any time. The project is built with a focus on type-safety, performance, and a modern user experience.

---

## Features Implemented

-   **AI Chat Interface:** Real-time, responsive chat with an AI career counselor powered by Google Gemini.
-   **Full CRUD for Chats:** Users can create, rename, and delete their chat sessions.
-   **Dynamic Chat Naming:** New chats are automatically named based on the user's first query.
-   **Secure User Authentication:** Google OAuth sign-in and sign-out functionality using NextAuth.js.
-   **Protected API Routes:** All user data and chat sessions are private to the logged-in user.
-   **Message Persistence:** All conversations are saved to a PostgreSQL database.
-   **Pagination:** Chat history uses infinite scrolling to efficiently load past sessions.
-   **Enhanced UI/UX:**
    -   Collapsible sidebar for a better mobile experience.
    -   Dark/Light theme toggle.
    -   "Counselor is typing..." indicator.
    -   Optimistic UI updates for a snappy feel.
    -   Skeleton loaders for smooth content loading.

---

## Tech Stack

-   **Framework:** [Next.js](https://nextjs.org/) (App Router)
-   **Language:** [TypeScript](https://www.typescriptlang.org/)
-   **API Layer:** [tRPC](https://trpc.io/)
-   **ORM:** [Drizzle ORM](https://orm.drizzle.team/)
-   **Database:** [PostgreSQL](https://www.postgresql.org/) (hosted on [Neon](https://neon.tech/))
-   **Authentication:** [NextAuth.js (Auth.js)](https://next-auth.js.org/)
-   **UI:** [Tailwind CSS](https://tailwindcss.com/) & [React](https://react.dev/)
-   **State Management:** [TanStack Query](https://tanstack.com/query/latest)
-   **AI:** [Google Gemini API](https://ai.google.dev/)
-   **Deployment:** [Vercel](https://vercel.com/)

---

## Getting Started

To get a local copy up and running, follow these simple steps.

### Prerequisites

-   Node.js (v18 or later)
-   npm
-   A PostgreSQL database (e.g., from [Neon](https://neon.tech/))

### Installation

1.  Clone the repo
    ```sh
    git clone [https://github.com/your-username/career-counselor-ai.git](https://github.com/gauravkumarit8/career-ai-counselor)
    ```
2.  Install NPM packages
    ```sh
    npm install
    ```
3.  Set up your environment variables by creating a `.env.local` file in the root of the project and adding the following:
    ```env
    DATABASE_URL="..."
    GEMINI_API_KEY="..."
    GOOGLE_CLIENT_ID="..."
    GOOGLE_CLIENT_SECRET="..."
    NEXTAUTH_URL="http://localhost:3000"
    NEXTAUTH_SECRET="..." # Generate with `openssl rand -hex 32`
    ```
4.  Push the database schema to your database provider:
    ```sh
    npm run db:push
    ```
5.  Run the development server:
    ```sh
    npm run dev
    ```