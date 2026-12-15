# BookWebStore - Version 2

BookWebStore is a full-stack online bookstore application. Version 2 is organized as three separate applications: a customer-facing React frontend, an admin React frontend, and an Express backend API.

## Features

- Customer registration and login
- Browse books and filter books by genre
- Add books to a shopping cart
- Checkout and Razorpay payment integration
- Order tracking page
- Admin registration and login
- Admin dashboard for adding and managing books
- JWT-based authentication with HTTP-only cookies
- Supabase database integration
- Redis connection for server-side caching and session-related data
- Light and dark theme state managed with Redux Toolkit

## Project Structure

```text
BookWebStore/
|-- backend/          Express API, authentication, books, cart, and admin routes
|-- user-frontend/    Customer storefront built with React and Vite
|-- admin-frontend/   Admin dashboard built with React and Vite
`-- README.md
```

## Technology Stack

### Frontend

- React 18
- Vite
- React Router
- Redux Toolkit and React Redux
- Tailwind CSS
- Styled Components
- Lucide React icons

### Backend

- Node.js
- Express 5
- Supabase
- Redis
- PostgreSQL client support
- JSON Web Tokens
- bcrypt
- cookie-parser and CORS

## Prerequisites

- Node.js 18 or newer
- npm
- A Supabase project
- A Redis instance
- Razorpay credentials for payment checkout

## Installation

Clone the repository and install dependencies in each application:

```bash
git clone <repository-url>
cd BookWebStore

cd backend
npm install

cd ../user-frontend
npm install

cd ../admin-frontend
npm install
```

## Environment Variables

Create a `.env` file inside `backend/`:

```env
PORT=5000
NODE_ENV=development
JWT_SECRET=replace_with_a_long_random_secret
REDIS_URL=redis://localhost:6379
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Nodemailer email credentials
EMAIL_USER=your_email@example.com
EMAIL_PASS=your_email_password_or_app_password

```

Create `.env` files in both `user-frontend/` and `admin-frontend/`:

```env
VITE_API_URL=http://localhost:5000
```

Add the Razorpay key to `user-frontend/.env`:

```env
VITE_RAZORPAY_KEY=your_razorpay_key_id
```

Never commit `.env` files or expose the Supabase service-role key in either frontend.

## Running The Project

Open three terminals from the project root.

### 1. Start the backend

```bash
cd backend
npm start
```

The API runs at `http://localhost:5000` by default.

### 2. Start the user frontend

```bash
cd user-frontend
npm run dev
```

Vite normally serves the customer application at `http://localhost:5173`.

### 3. Start the admin frontend

```bash
cd admin-frontend
npm run dev
```

Vite normally serves the admin application at `http://localhost:5174` when the user frontend is already using port 5173.

## Available Scripts

Both frontend applications provide:

```bash
npm run dev       # Start the Vite development server
npm run build     # Create a production build
npm run lint      # Run ESLint
npm run preview   # Preview the production build
```

The backend provides:

```bash
npm start         # Start the API
```

## Production Notes

Deploy the API and the two frontends as three separate applications. A Vercel “Build Completed” message only confirms the selected project built; it does not mean the API is running.

### 1. Push the latest code

Deploy the **new code changes**, not the previous deployment. Commit and push the updated files to the branch connected to your deployment provider. Then deploy that latest commit. Do not stage or commit your existing unrelated changes by accident.

### 2. Deploy the backend (Render example)

Create a Render **Web Service** connected to this repository:

- Root Directory: `backend`
- Build Command: `npm ci`
- Start Command: `npm start`
- Do not set `PORT`; Render supplies it.

Add the backend environment variables in Render's dashboard, not in Git: `NODE_ENV=production`, `JWT_SECRET`, `USER_URL`, `ADMIN_URL`, `SUPABASE_URL`, `SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`. Also add `REDIS_URL` if Redis is used. For password-reset email, set `EMAIL_USER` and `EMAIL_PASS`.

For Gmail password-reset email, set `EMAIL_USER` to the sending Gmail address and `EMAIL_PASS` to a newly generated Google App Password (enter it without spaces). Put these in `backend/.env` for local development and in Render's Environment settings for production. Do not commit `.env` or paste the app password into source files, chat, or frontend `VITE_` variables.

After deployment, open `https://<your-api-host>/` and confirm it returns `{"status":"ok"}`. Use that HTTPS origin as the API URL in the next step.

### 3. Deploy each frontend (Vercel)

Create a Vercel project for each frontend, both connected to the same repository:

| Project | Root Directory | Required environment variables |
| --- | --- | --- |
| Customer site | `user-frontend` | `VITE_API_URL=https://<your-api-host>`; `VITE_RAZORPAY_KEY` if checkout is enabled |
| Admin site | `admin-frontend` | `VITE_API_URL=https://<your-api-host>` |

Use the Vite build command `npm run build` and output directory `dist`. Set the environment variables for the Production environment, save, and redeploy each project—Vite embeds them during the build.

### 4. Set production origins and verify login

Set `USER_URL` and `ADMIN_URL` in Render to the exact deployed frontend origins, including `https://` and excluding any path. Redeploy the backend after changing them.

Authentication uses `SameSite=Strict` cookies. For login, cart, and other cookie-authenticated features, use a custom domain with all three apps on the same site (for example, `shop.example.com`, `admin.example.com`, and `api.example.com`). Separate default `vercel.app` and `onrender.com` domains are different sites, so browsers may not send the auth cookie.

Keep backend secrets only in the backend hosting dashboard; never put them in frontend `VITE_` variables or commit the local `.env` file.

## Version 2

This README documents the Version 2 structure of BookWebStore, including the separated user and admin applications, the Express API, authentication, cart and checkout flow, and the Supabase and Redis integrations.
