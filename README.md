# 3W – Mini Social Post Application (TaskPlanet-Inspired)

Full-stack social feed application built for the **3W Full Stack Internship Assignment**, styled after the **TaskPlanet Social Page** with separate `frontend/` and `backend/` folders.

## ✨ Features

- **Account Creation & Auth**: Sign up and log in with email & password (JWT auth + bcrypt password hashing). New users start with `+25 Pts` and `Silver` tier.
- **Create Post**: Publish **text**, **image** (file upload compressed client-side or direct image URL), or **both**. Neither field is individually mandatory — at least one is required. Optional **Boost** toggle pins posts to the top of `All Post`.
- **Public Social Feed**:
  - Filter tabs: **All Post**, **For You**, **Most Liked**, **Most Commented**, **Most Shared**.
  - Live search by text, name, or `@username`.
  - Efficient page/limit pagination (`Load More Posts` button with page metadata).
- **Instant Likes & Comments**:
  - Optimistic like/unlike toggle reflects instantly in the UI and awards/updates reward points.
  - Comments drawer displays commenter usernames, timestamps, and allows comment creation/deletion.
  - **Likes Modal** lists the usernames of everyone who liked a post.
  - Share button increments share count, copies post link, and records the sharer's username.
- **TaskPlanet-Inspired UI (Basic CSS — No TailwindCSS)**:
  - Deep midnight dark theme matching the reference screenshot, with a **Dark / Light theme toggle** wired to the crescent moon icon.
  - Points pill, Wallet pill, circular avatar completion ring (`%` badge), tier badges (`Bronze`, `Silver`, `Gold`, `Platinum`), purple `Like + Comment to earn +5 Pts` promo bar, floating `+` button, and 5-tab bottom navigation (`Home`, `Tasks`, `Social`, `Leader Board`, `Chat`).
  - Live **Tasks** progress and **Leader Board** rankings powered strictly by the `users` and `posts` collections.
  - Responsive layout: native app feel on mobile + centered feed with sleek side panel on desktop.

## 🗄️ MongoDB Collections (Strictly 2 Collections)

To follow the assignment rule strictly, the database uses **only two collections**:

1. **`users`** — profile, hashed password, points, tier, level, followers/following usernames.
2. **`posts`** — text/image content, boost flag, embedded `likes[]` (with `username`), embedded `comments[]` (with `username`), `sharesCount`, and `sharedBy[]`.

## 📁 Project Structure

```
3w-full-stack/
├── backend/                # Node.js + Express + Mongoose API
│   ├── src/
│   │   ├── config/db.js
│   │   ├── middleware/
│   │   ├── models/         # Strictly User.js ("users") & Post.js ("posts")
│   │   ├── routes/         # authRoutes, postRoutes, userRoutes
│   │   ├── seed.js         # Optional demo seed script
│   │   └── server.js
│   ├── .env.example
│   ├── render.yaml         # Render deployment blueprint
│   └── package.json
└── frontend/               # React (Vite) + Basic CSS (NO TailwindCSS)
    ├── src/
    │   ├── api/client.js
    │   ├── components/
    │   ├── context/
    │   ├── utils/
    │   ├── App.jsx
    │   ├── index.css
    │   └── main.jsx
    ├── .env.example
    ├── vercel.json         # SPA rewrite config for Vercel
    └── package.json
```

## 🚀 Local Setup

### 1. Backend
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your MongoDB Atlas URI and JWT_SECRET
npm run seed      # Optional: adds 5 demo users and 5 sample posts
npm run dev       # Starts API at http://localhost:5000
```

Demo login (after `npm run seed`):
- **Email**: `ananya@demo.taskplanet.app`
- **Password**: `Password@123`

### 2. Frontend
```bash
cd frontend
npm install
cp .env.example .env
# VITE_API_URL=http://localhost:5000/api (or omit to use Vite proxy)
npm run dev       # Starts app at http://localhost:5173
```

## 🌐 Deployment

- **Database**: MongoDB Atlas (copy connection string into `MONGODB_URI`)
- **Backend (Render)**:
  - Root directory: `backend`
  - Build command: `npm install`
  - Start command: `npm start`
  - Health check path: `/api/health`
  - Env vars: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN` (your Vercel/Netlify URL)
- **Frontend (Vercel / Netlify)**:
  - Root directory: `frontend`
  - Build command: `npm run build`
  - Output directory: `dist`
  - Env var: `VITE_API_URL=https://<your-render-backend>.onrender.com/api`

## 📡 API Endpoints

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| `GET` | `/api/health` | Health check + DB connection status |
| `POST` | `/api/auth/signup` | Create new user account |
| `POST` | `/api/auth/login` | Log in with email & password |
| `GET` | `/api/auth/me` | Fetch current authenticated user |
| `PATCH` | `/api/auth/profile` | Update display name, bio, or avatar |
| `GET` | `/api/posts` | Paginated public feed (`filter`, `page`, `limit`, `search`) |
| `POST` | `/api/posts` | Create post with text, image, or both |
| `DELETE` | `/api/posts/:id` | Delete own post |
| `POST` | `/api/posts/:id/like` | Toggle like (saves liker username) |
| `POST` | `/api/posts/:id/comments` | Add comment (saves commenter username) |
| `DELETE` | `/api/posts/:id/comments/:commentId` | Delete comment |
| `POST` | `/api/posts/:id/share` | Record share & save sharer username |
| `POST` | `/api/users/:username/follow` | Toggle follow/unfollow creator |
| `GET` | `/api/users/leaderboard` | Top contributors from `users` collection |
| `GET` | `/api/users/tasks` | Live task progress from `users` & `posts` |
