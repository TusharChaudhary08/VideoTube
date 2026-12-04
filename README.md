
# VideoTube

A modern, dark-themed video-sharing web app built with React. Watch and upload videos, like and comment, follow channels, build playlists and manage your own channel from a creator studio.

VideoTube is the frontend for the [VideoTube Backend API](<your-backend-repository-url>), and it uses every one of the API's 40 endpoints.

**Live demo:** <your-vercel-url>
**Backend API:** <your-backend-repository-url>

> The demo backend runs on a free plan that sleeps when idle, so the very first request after a quiet period can take up to a minute. After that it is fast again.

<!--
SCREENSHOTS: add 3 or 4 images to a docs/ folder and show them here, for example:
![Home feed](docs/home.png)
![Watch page](docs/watch.png)
![Creator studio](docs/studio.png)
-->

## Try it

Open the live demo, go to **Sign in**, and press **Try demo account**. You get a ready-made account with videos, so you can look around without registering.

## Features

**Accounts**
- Register with an avatar and an optional cover image, then sign in
- One-click demo account on the sign-in page
- Silent session renewal: when an access token expires, the app refreshes it once and repeats the request, so you stay signed in
- Protected pages: signed-out visitors are sent to the login page, and signed-in users skip the login and register pages

**Watching**
- Home feed with search, sorting (date, views, title, duration, ascending or descending) and infinite scroll
- Watch page with a video player, view counter, share button, like button and a subscribe button
- Comments: add, edit, delete, like, and switch between *Newest* and *Top*
- Save a video to a playlist, or create a new playlist from the same menu

**Your library**
- Liked videos
- Watch history, most recent first
- Playlists: create, edit, add and remove videos, delete
- Subscriptions: channels you follow and the people who follow you

**Channels**
- Channel pages with cover image, avatar, subscriber count, "subscribed to" count and the channel's videos

**Creator studio**
- Dashboard with total videos, views, subscribers and likes
- Your videos, drafts included, with a publish/draft switch and delete
- Upload a video and thumbnail (up to 100 MB) with a live progress bar
- Edit a video's title, description and thumbnail

**Account settings**
- Change name, email, password, avatar and cover image
- Delete your account (asks for your password)

**Interface**
- Dark theme with violet-to-blue gradients, smooth animations, skeleton loaders, empty states and toast messages
- Responsive layout for phones, tablets and desktops
- Error boundary so one broken page does not crash the whole app
- Forms check the same limits as the backend before sending (see `src/utils/validation.js`)

## Tech stack

| Area | Tool |
|---|---|
| UI | React 19 |
| Build tool | Vite |
| Styling | Tailwind CSS 4 |
| Routing | React Router 7 |
| Server data and infinite scroll | TanStack Query 5 |
| HTTP | axios |
| Animation | Framer Motion |
| Icons | Lucide |

## Pages

| Path | Page | Needs login |
|---|---|---|
| `/` | Landing page | no |
| `/login`, `/register` | Sign in, create account | no (signed-in users are redirected) |
| `/feed` | Home feed | yes |
| `/watch/:videoId` | Watch page | yes |
| `/c/:username` | Channel page (`/channel/:username` redirects here) | yes |
| `/subscriptions` | Followers and followed channels | yes |
| `/liked` | Liked videos | yes |
| `/history` | Watch history | yes |
| `/playlists`, `/playlists/:playlistId` | Playlists, playlist details | yes |
| `/studio` | Creator dashboard | yes |
| `/studio/upload` | Upload a video | yes |
| `/studio/edit/:videoId` | Edit a video | yes |
| `/settings` | Account settings | yes |
| `*` | Not found page | no |

The backend requires a login for every video route, so the feed is behind sign-in. The landing page is the public front door.

## Getting started

You need a current version of Node.js and a running copy of the [backend API](<your-backend-repository-url>).

```bash
git clone https://github.com/TusharChaudhary08/VideoTube.git
cd VideoTube
npm install
```

Create a file named `.env` in the project root:

```
VITE_API_URL=http://localhost:8000/api/v1
```

Then start the app:

```bash
npm run dev
```

Open the address it prints (usually `http://localhost:5173`).

**Important:** set the backend's `CORS_ORIGIN` to exactly that address (`http://localhost:5173`, no slash at the end), and restart the backend. Otherwise the browser blocks every request.

### Environment variable

| Variable | Description |
|---|---|
| `VITE_API_URL` | Base address of the backend API, ending in `/api/v1`, for example `https://your-api.onrender.com/api/v1` |

Vite writes this value into the app when it **builds**. After changing it, restart `npm run dev`, or redeploy a hosted site.

### Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server |
| `npm run build` | Creates the production build in `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Checks the code with ESLint |

## How it works

**Talking to the API.** All requests go through one axios client (`src/api/client.js`). There is one file per resource in `src/api/` (users, videos, comments, likes, playlists, subscriptions, dashboard, healthcheck), and each exports one function per endpoint. Pages never call axios directly.

**Authentication.** The app signs in with tokens, not cookies, so it works when the frontend and the API are on different websites.
1. After login, the access and refresh tokens are saved in `localStorage`.
2. Every request sends `Authorization: Bearer <accessToken>`.
3. If a request gets a `401`, the client calls `POST /users/refresh-token` once, saves the new pair, and repeats the request. If several requests fail at the same moment, they share a single refresh call.
4. If the refresh fails, the tokens are cleared and the user goes back to the login page.

**Liked state.** The API's video responses do not say whether you liked a video, so the app loads your liked videos once and keeps their ids in a context (`LikedVideosContext`). The like buttons read from it.

**Pagination.** Lists use the API's cursor pagination (`nextCursor`, `hasNextPage`) through TanStack Query's infinite queries and a small scroll hook (`useInfiniteScroll`).

## Project structure

```
src/
├── api/             # axios client and one file per API resource
├── components/
│   ├── auth/        # ProtectedRoute, PublicOnlyRoute
│   ├── layout/      # Navbar, Sidebar, AppLayout, search controls
│   ├── playlist/    # Save-to-playlist menu
│   ├── ui/          # Button, Modal, Avatar, Skeleton, EmptyState, ErrorBoundary…
│   └── video/       # VideoCard, VideoGrid, CommentSection, UploadProgressBar…
├── context/         # Auth, liked videos, toast messages
├── hooks/           # useAuth, useToast, useInfiniteScroll, useDocumentTitle…
├── pages/           # One file per route
├── utils/           # format helpers, token storage, form validation
├── App.jsx          # Route table
└── main.jsx         # App entry and providers
```

## Deployment

The app is a static site, so it deploys easily to Vercel, Netlify or similar.

**Vercel**
1. Push the repository to GitHub and import it in Vercel. The Vite preset is detected automatically.
2. Add the environment variable `VITE_API_URL` (your backend address ending in `/api/v1`) **before** the first deploy.
3. Add a `vercel.json` file so that refreshing a page such as `/watch/123` loads the app instead of a 404:
   ```json
   { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
   ```
4. Set the backend's `CORS_ORIGIN` to your Vercel address, exactly, with `https` and no slash at the end.

## Notes

- Tokens are kept in `localStorage`, which is a common trade-off for a portfolio app. A production system would use more careful storage.
- Only one backend address is allowed by the API's CORS setting, so Vercel preview links will be blocked. Test on your main address.

## Author

Built by **Tushar Chaudhary**.
