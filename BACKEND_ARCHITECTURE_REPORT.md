# StudyMate-AI — Backend Architecture Report (Phase 0 Discovery)

**Report Location:** `BACKEND_ARCHITECTURE_REPORT.md` (Project Root)  
**Scope:** Complete read-only architecture discovery and documentation of `server/` and its `client/` integration points.  
**Nature of Evidence:** Grounded directly in source files, `package.json`, `server/package-lock.json`, `vercel.json`, and frontend API callers inspected on 2026-12-13. Live backend runtime endpoints and production MongoDB/Vercel dashboards were not executed or probed.

---

## 1. Executive Summary

The StudyMate-AI backend (`server/`) is a standalone **Node.js ES Module (`"type": "module"`) + Express 4 (`4.22.1`) + MongoDB/Mongoose (`8.23.0`)** REST API deployed as a single serverless entrypoint (`server/index.js`) via Vercel (`@vercel/node` in `server/vercel.json`) and running locally on port `3005`.

It serves a separate Next.js 15 App Router frontend (`client/`) across six functional domains:
1. **Authentication & Account Registration** (`/auth/register`, `/auth/login`)
2. **User Profiles & Social Graph** (`/:userId/getUser`, `/:userName/viewProfile`, `/:userId/editedProfile`, follow/unfollow, blog likes/comments)
3. **AI Chat / Summarization** (`POST /:userId/summarize`, `GET /:userId/getChats`) powered synchronously (`stream: false`) by **NVIDIA's OpenAI-compatible Chat Completions API** (`qwen/qwen3.5-122b-a10b`)
4. **AI Mind Map Generation** (`POST /:userId/mindMap`, `GET /:userId/getAllMindMaps`) powered by **NVIDIA's endpoint** via the `openai` SDK (`minimaxai/minimax-m2.5`)
5. **User Workspace Features** (Todos under `/todos/*` and Blogs across embedded `User.userBlogs` + top-level `Blog` collection)
6. **Pro Subscriptions & Daily Quota Resets** (Razorpay checkout/signature verification and global `/reset-*` POST routes)

Image and file uploads **do not pass through Express**: the browser uploads directly to **Supabase Storage** (buckets `"summerize"` and `"StudyMate"`) via `@supabase/supabase-js` and passes resulting public URLs in JSON payloads to Express where supported.

Architecturally, the backend exhibits rapid prototype coupling: a **user-centric document model** (`User` embeds chats, mind maps, todos, and copies of blogs), mixed domain routing in `server/index.js` vs `server/APIRoutes/`, multiple unused AI/auth dependencies (`@google/genai`, `@openrouter/sdk`, `passport`, `multer`, `cookie-parser`, `ai`), and **no server-side authentication/authorization enforcement** on resource routes (all `:userId` routes trust the URL parameter directly without verifying the JWT issued at login).

---

## 2. Repository Structure

### 2.1 Backend Directory (`server/`)

```text
server/
├── index.js                      # Express app setup, CORS, DB connect, AI Summarize & MindMap routes, server listen
├── vercel.json                   # Vercel serverless build config routing all paths ("/(.*)") to index.js
├── package.json                  # ES module manifest ("type": "module") and dependency declarations
├── package-lock.json             # Exact locked dependency versions
├── .env                          # Environment secrets (not read/inspected)
├── .vercel/                      # Vercel CLI/project link metadata
├── APIRoutes/
│   ├── authRoute.js              # POST /auth/register, POST /auth/login
│   ├── userRoutes.js             # User fetch, profile view/edit, follow/unfollow, blog comments/likes
│   ├── routes.js                 # Blog router (userBlogs + Blog collection CRUD)
│   ├── todoRoutes.js             # Todo CRUD under /todos/*
│   ├── razorroutes.js            # Razorpay order checkout, HMAC verification, key fetch
│   ├── resetSummary.js           # Bulk quota reset endpoints (/reset-smart-summary, /reset-mindmaps, /reset-blogs)
│   └── aiResponse.js             # Unused standalone Gemini test script (not imported by index.js)
├── DatabaseConnection/
│   └── dbConnection.js           # Mongoose connection helper using process.env.MONGO_URI
├── Schema/
│   ├── User.js                   # UserSchema + embedded TitleSchema, MessageSchema, MindMapSchema, TodoSchema, BlogPostSchema, CommentSchema
│   └── Blog.js                   # Standalone Blogs collection schema ("Blog" model) + CommentSchema
└── Razorpay/
    └── Razorschema.js            # Payment model storing Razorpay order/payment/signature records
```

### 2.2 Frontend Touchpoints (`client/src/`)

- `client/src/lib/chat.ts`: Configures `NEXT_PUBLIC_API_URL` (fallback `https://studymate-ai-server.vercel.app`) for `/chat`.
- `client/src/app/(appcomponents)/chat/page.tsx`: Calls `/:userId/getUser`, `/:userId/getChats`, `/:userId/summarize?summaryType=...`; uploads attachments client-side to Supabase bucket `"summerize"`.
- `client/src/app/(auth)/login/page.tsx` & `register/page.tsx`: Calls `/auth/login`, `/auth/register`; uploads avatars/covers to Supabase bucket `"StudyMate"`.
- `client/src/app/middleware.ts`: Misplaced Next.js middleware file (inactive because Next.js `src/app` requires `client/src/middleware.ts`); checks only `isLogin=true` cookie.
- `client/src/services/todo-service.ts`, `client/src/app/(appcomponents)/mindmap/page.tsx`, `pricing/page.tsx`, `blog/*`, `explore/page.tsx`, `profile/*`, `components/ui/edit-profile-model.tsx`, `components/ui/Summerizer.tsx`: Hardcode `https://studymate-ai-server.vercel.app/...` directly.

---

## 3. Backend Technology Stack

All versions below are verified from `server/package.json` and `server/package-lock.json` (local machine Node.js observed: `v23.11.1`).

### 3.1 Active Runtime Dependencies

| Technology | Package & Locked Version | Purpose | Used In | Component Interaction |
| :--- | :--- | :--- | :--- | :--- |
| **Express** | `express` (`4.22.1`) | HTTP server, middleware, modular `Router`s | `index.js`, all `APIRoutes/*.js` | Parses JSON requests (`express.json()`), dispatches to route handlers |
| **Mongoose** | `mongoose` (`8.23.0`) | MongoDB connection + schemas/subdocuments | `dbConnection.js`, `Schema/*.js`, `Razorschema.js` | Connects via `MONGO_URI`; persists `User`, `Blog`, `Payment` |
| **CORS** | `cors` (`2.8.6`) | Cross-origin whitelist enforcement | `index.js` (`L27-36`) | Allows credentials for `localhost:3000` and two Vercel frontend origins |
| **Axios** | `axios` (`1.13.6`) | HTTP client for external AI REST API | `index.js` (`L124-146`) | Calls NVIDIA `chat/completions` for `/:userId/summarize` with 20s timeout |
| **OpenAI SDK** | `openai` (`4.104.0`) | OpenAI-compatible client pointed at NVIDIA | `index.js` (`L186-189, L245-250`) | Calls `minimaxai/minimax-m2.5` via NVIDIA baseURL for `/:userId/mindMap` |
| **bcryptjs** | `bcryptjs` (`3.0.3`) | Password hashing and comparison | `APIRoutes/authRoute.js` (`L30, L76`) | 10-round salt hash on `/auth/register`; verifies hash on `/auth/login` |
| **jsonwebtoken** | `jsonwebtoken` (`9.0.3`) | JWT signing on login (`expiresIn: "1d"`) | `APIRoutes/authRoute.js` (`L79`) | Signs `{ id: user._id }` with `JWT_SECRET` (**verification not implemented**) |
| **Razorpay** | `razorpay` (`2.9.6`) | Payment order creation SDK | `APIRoutes/razorroutes.js` (`L8-12, L39`) | Creates INR orders via `RAZORPAY_ID_KEY` & `RAZORPAY_SECRET_KEY` |
| **Node Crypto** | Built-in `crypto` (also `"crypto": "^1.0.1"` stub in `package.json`) | HMAC-SHA256 signature verification | `APIRoutes/razorroutes.js` (`L63-66`) | Validates Razorpay payment signature against `RAZORPAY_SECRET_KEY` |
| **dotenv** | `dotenv` (`16.6.1`) | Loads `.env` environment variables | `index.js` (`L17, L62`), `dbConnection.js` (`L3`), `aiResponse.js` (`L3`) | Populates `process.env.*` during local startup |
| **nodemon** | `nodemon` (`3.1.14`) | Dev hot-reload runner | `server/package.json` (`dev` script) | Watches `server/index.js` locally (`npm run dev`) |

### 3.2 Installed / Instantiated But Currently Unused Dependencies

Inspecting all `.js` files in `server/` shows the following packages are **declared in `server/package.json`** (and some even instantiated) without any active route or caller using them:

| Package | Locked Version | Observed Code Reference | Status |
| :--- | :--- | :--- | :--- |
| `@google/genai` | `0.7.0` | Instantiated in `index.js:46` and unused `APIRoutes/aiResponse.js` | **Unused by any route** |
| `@google/generative-ai` | `0.24.1` | Instantiated in `index.js:47` | **Unused by any route** |
| `@openrouter/sdk` | `0.9.11` | Instantiated in `index.js:63-68` | **Unused by any route** |
| `ai` | `6.0.135` | `package.json` only | **Not imported anywhere** |
| `@ai-sdk/xai` | `3.0.73` | `package.json` only | **Not imported anywhere** |
| `cookie-parser` | `1.4.7` | `package.json` only (`app.use(cookieParser())` absent) | **Not imported anywhere** |
| `multer` | `1.4.5-lts.2` | `package.json` only (uploads go client -> Supabase) | **Not imported anywhere** |
| `passport` / `passport-google-oauth20` | `0.7.0` / `2.0.0` | `package.json` only (no OAuth routes exist) | **Not imported anywhere** |
| `json5` | `2.2.3` | `package.json` only | **Not imported anywhere** |
| `zod` | `3.25.76` | `package.json` only | **Not imported anywhere** |
| `fs` | `0.0.1-security` | `package.json` npm placeholder only | **Not imported anywhere** |

---

## 4. Application Startup and Execution Flow

### 4.1 Startup Sequence (`server/index.js`)

1. **Entrypoint Load:** Node executes `server/index.js` (`"type": "module"`).
2. **Environment Loading:** `dotenv.config()` runs at `index.js:17` (and redundantly at `index.js:62` and `dbConnection.js:3`).
3. **Express Initialization:** `const app = express()` (`port = 3005`, `index.js:19-20`).
4. **Global Middleware Registration:**
   - `cors({ origin, credentials: true })` (`index.js:27-36`) allowing `http://localhost:3000`, `https://study-mateai.vercel.app`, `https://study-mateai-phi.vercel.app`, and requests without an `Origin` header (`!origin`).
   - `express.json()` (`index.js:38`) for JSON request bodies.
   - *(Note: No cookie parser, no auth/JWT verification middleware, no centralized Express error-handling middleware `(err, req, res, next)`, and no rate-limiting middleware are registered.)*
5. **Database Connection Invocation:** `connectDB()` (`index.js:39` -> `dbConnection.js:4-13`) invokes `mongoose.connect(process.env.MONGO_URI)` asynchronously without `await` at module top level (errors are logged to stdout; startup does not abort on connection failure).
6. **Router & Inline Route Mounting:**
   - `app.use("/auth", authRoute)` (`index.js:40`)
   - `app.use(userRouter)` (`index.js:41` — mounted at `/`)
   - `app.use(blogRouter)` (`index.js:42` — mounted at `/`)
   - `app.use("/todos", todoRouter)` (`index.js:43`)
   - `app.use(razorrouter)` (`index.js:44` — mounted at `/`)
   - `app.use(resetrouter)` (`index.js:45` — mounted at `/`)
   - Inline handlers directly on `app`: `POST /:userId/summarize`, `POST /:userId/mindMap`, `GET /:userId/getChats`, `GET /:userId/getAllMindMaps`, `GET /` (`index.js:71-408`).
7. **Unused AI Client Instantiations:** Initializes `GoogleGenAI`, `GoogleGenerativeAI`, `OpenRouter` (`L46-68`), and `OpenAI` (`L186-189`, used by `/:userId/mindMap`).
8. **HTTP Listener:** `app.listen(3005, ...)` (`index.js:411-413`). Note: `index.js` does not call `export default app`; Vercel `@vercel/node` wraps Express apps that call `listen()`.

### 4.2 Request Reception & Error Handling Pattern

Every route handler implements its own inline `try / catch` block returning JSON responses directly (`400`, `403`, `404`, `409`, `500`). There is no shared `AppError` class, request correlation ID, structured logger, or global Express error middleware (`(err, req, res, next)`). Notably, CORS rejections (`callback(new Error('Not allowed by CORS'))` at `index.js:32`) fall through to Express's default HTML error handler unless wrapped.

---

## 5. Complete API Architecture

**Authentication Note:** Across **all 26 routes**, zero Express auth/JWT middleware runs. Handlers trust `:userId`, `req.body` IDs, or `notes.userId` directly.

### 5.1 Domain 1: Authentication (`authRoute.js` mounted at `/auth`)

| Method | Path | Handler | Params / Body | Auth / Middleware | DB Operations | Response |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/auth/register` | `authRoute.js:11-65` | Body: `{ userName, email, password, name, avatar, coverImage, bio }` | Public; `express.json()` | Checks `User.findOne({ email })` & `{ userName }`; hashes password via `bcrypt.hash(password, 10)`; `newUser.save()` | `201`: `{ message, user (no password), isLogin: true }`; `400`/`409`/`500` |
| `POST` | `/auth/login` | `authRoute.js:70-85` | Body: `{ email, password }` | Public; signs JWT | `User.findOne({ email })`; `bcrypt.compare` | Sets `httpOnly` cookie `"token"`; `200`: `{ isLogin: true, message, StudymateToken, userId }`; `400`/`404`/`500` |

### 5.2 Domain 2: AI Chat & Summarization (`index.js` mounted at `/`)

| Method | Path | Handler | Params / Query / Body | External Services | DB Operations | Response |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/:userId/summarize` | `index.js:71-184` | Param: `userId`; Query: `summaryType` (`"normal"` default or `"smart"`); Body: `{ image, content, title }` | NVIDIA `chat/completions` (`qwen/qwen3.5-122b-a10b`, `stream: false`, `timeout: 20000`) | `User.findById(userId)`; decrements `smartSummaries` if `smart && !isPro`; finds `userChats` by `c.title === title` or pushes new chat; pushes `{ role: "user", content }` & `{ role: "bot", content }`; `user.save()` | `200`: `{ user, chatTitle, ResponseText }`; `400`/`403`/`404`/`500` |
| `GET` | `/:userId/getChats` | `index.js:374-388` | Param: `userId` | None | `User.findById(userId)` | `200`: `user.userChats` array; `404`/`500` |

### 5.3 Domain 3: AI Mind Maps (`index.js` mounted at `/`)

| Method | Path | Handler | Params / Body | External Services | DB Operations | Response |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/:userId/mindMap` | `index.js:192-370` | Param: `userId`; Body: `{ content }` | NVIDIA via `openai` SDK (`minimaxai/minimax-m2.5`, `max_tokens: 800`) | `User.findById(userId)`; checks `isPro` for `maxNodes` (5 vs 3); pushes to `user.userMindMaps`; decrements `monthlymindMaps` if `!isPro && > 0`; `user.save()` | `200`: `{ success: true, message, title, mindMaps, currentMindMap }`; `400`/`404`/`500` |
| `GET` | `/:userId/getAllMindMaps` | `index.js:390-404` | Param: `userId` | None | `User.findById(userId)` | `200`: `{ allMindMaps: user.userMindMaps }`; `404`/`500` |

### 5.4 Domain 4: Users, Profiles & Social (`userRoutes.js` mounted at `/`)

| Method | Path | Handler | Params / Body | Validation / Auth | DB Operations | Response |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/:userId/getUser` | `userRoutes.js:7-36` | Param: `userId` | Validates `ObjectId.isValid`; no auth | `User.findById(userId).select('-password -__v')` | `200`: `{ success: true, user }`; `400`/`404`/`500` |
| `GET` | `/:userName/viewProfile` | `userRoutes.js:38-62` | Param: `userName` | Public profile lookup | `User.findOne({ userName }).select('-password -__v -userChats -userMindMaps')` | `200`: `{ success: true, user }`; `404`/`500` |
| `PUT` | `/:userId/editedProfile` | `userRoutes.js:65-118` | Param: `userId`; Body: `{ userName, name, avatar, coverImage, bio }` | No auth check | `User.findByIdAndUpdate`; `Blogs.updateMany({ authorId: id })`; maps `user.userBlogs` & `updatedUser.save()` | `200`: `{ message, user }` *(Note: `user.password` not stripped here)* |
| `PUT` | `/:userId/follow` | `userRoutes.js:121-150` | Param: `userId`; Body: `{ followerId }` | Checks `userId !== followerId` & duplicates | Pushes `followerId` to target `followers` & `userId` to follower `following`; saves both | `200`: `{ message, success: true }`; `400`/`404`/`500` |
| `PUT` | `/:userId/unfollow` | `userRoutes.js:152-187` | Param: `userId`; Body: `{ followerId }` | Checks `userId !== followerId` | Filters arrays on both `User` docs; saves both | `200`: `{ message, success: true }`; `400`/`404`/`500` |
| `PUT` | `/:userId/add-comment/:blogId` | `userRoutes.js:190-226` | Params: `userId`, `blogId`; Body: `{ commenterId, content }` | Looks up author & commenter | Appends `newComment` to `Blogs.findById(blogId)` AND `user.userBlogs.id(blogId)`; saves both | `200`: `{ message, newComment, success: true }`; `404`/`500` |
| `PUT` | `/:blogId/toggle-like` | `userRoutes.js:227-263` | Param: `blogId`; Body: `{ likerId }` | Looks up blog & `blog.authorId` | Toggles `likerId` on `blog.likes` & `blog._id` on `author.likes`; saves both | `200`: `{ message, blog, success: true, isLiked }`; `404`/`500` |

### 5.5 Domain 5: Blogs (`routes.js` mounted at `/`)

| Method | Path | Handler | Params / Body | Quota Logic | DB Operations | Response |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/:userId/getBlogs` | `routes.js:8-21` | Param: `userId` | None | `User.findById(id)` | `200`: `{ userBlogs: user.userBlogs }`; `400`/`500` |
| `POST` | `/:userId/postBlog` | `routes.js:24-83` | Param: `userId`; Body: `{ title, content, category, image, readTime }` | Checks `!user.isPro && user.monthlyBlogs > 0` (decrements 1) OR `user.isPro` | Saves to BOTH `Blogs` collection and `user.userBlogs` with shared `ObjectId` | `200`: `{ userBlogs, success: true }` *(even if quota was 0!)* |
| `GET` | `/getAllBlogs` | `routes.js:84-97` | None | Public | `Blogs.find()` | `200`: `{ blogs, success: true }`; `500` |
| `GET` | `/:id/getSingleBlog` | `routes.js:99-113` | Param: `id` | Public | `Blogs.findById(id)` | `200`: `{ blogs, success: true }`; `500` |
| `PUT` | `/update-author-details/:userId` | `routes.js:114-152` | Param: `userId` | None | Syncs `authorName`, `authorBio`, `authorAvatar` across `Blogs` & `user.userBlogs` | `200`: `{ message, success: true }`; `404`/`500` |

### 5.6 Domain 6: Todos (`todoRoutes.js` mounted at `/todos`)

| Method | Path | Handler | Params / Body | DB Operations | Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/todos/:userId` | `todoRoutes.js:11-32` | Param: `userId` | Fetches `User`, sorts `userTodos` newest-first by `createdAt` | `200`: `{ success: true, todos, count }`; `404`/`500` |
| `GET` | `/todos/:userId/filter` | `todoRoutes.js:39-74` | Param: `userId`; Body (`req.body`!): `{ priority, completed }` | Filters `user.userTodos` in memory | `200`: `{ success: true, todos, count }`; `404`/`500` |
| `POST` | `/todos/:userId` | `todoRoutes.js:81-119` | Param: `userId`; Body: `{ title, description, priority }` | Pushes subdoc onto `user.userTodos`; `user.save()` | `201`: `{ success: true, message, todo }`; `400`/`404`/`500` |
| `PATCH` | `/todos/:userId/:todoId/toggle` | `todoRoutes.js:126-155` | Params: `userId`, `todoId` | Finds `user.userTodos.id(todoId)`, toggles `completed`; `user.save()` | `200`: `{ success: true, message, todo }`; `404`/`500` |
| `PUT` | `/todos/:userId/:todoId` | `todoRoutes.js:228-255` | Params: `userId`, `todoId`; Body: arbitrary `updatedData` | `Object.assign(todo, updatedData)`; `user.save()` | `200`: `{ success: true, updatedTodo: todo }`; `404`/`500` |
| `DELETE` | `/todos/:userId/:todoId` | `todoRoutes.js:162-189` | Params: `userId`, `todoId` | Splices todo out of `user.userTodos`; `user.save()` | `200`: `{ success: true, message }`; `404`/`500` |
| `DELETE` | `/todos/:userId` | `todoRoutes.js:196-226` | Param: `userId`; Body: `{ todoIds: string[] }` | Filters `user.userTodos`; `user.save()` | `200`: `{ success: true, message, deletedCount }`; `400`/`404`/`500` |

### 5.7 Domain 7: Payments, Quota Resets & Health (`razorroutes.js`, `resetSummary.js`, `index.js`)

| Method | Path | Handler | Params / Body | External / DB Operations | Response |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/checkout/:userId` | `razorroutes.js:17-55` | Param: `userId`; Body: `{ amount, protype }` | Calls Razorpay `instance.orders.create({ amount: amount * 100, currency: "INR", notes })` | `200`: `{ success: true, order }`; `400`/`500` |
| `POST` | `/paymentverification` | `razorroutes.js:57-108` | Body: `{ razorpay_order_id, razorpay_payment_id, razorpay_signature, notes }` | Verifies HMAC-SHA256; creates `Payment`; sets `User` `isPro: true`, `protype` via `notes.userId` | `200`: `{ success: true, message, payment_id }`; `400`/`500` |
| `GET` | `/api/getkey` | `razorroutes.js:110-112` | None | Reads `process.env.RAZORPAY_ID_KEY` | `200`: `{ key }` |
| `POST` | `/reset-smart-summary` | `resetSummary.js:6-14` | None | `User.updateMany({}, { smartSummaries: 5 })` | `200`/`500` |
| `POST` | `/reset-mindmaps` | `resetSummary.js:15-23` | None | `User.updateMany({}, { monthlymindMaps: 5 })` | `200`/`500` |
| `POST` | `/reset-blogs` | `resetSummary.js:24-32` | None | `User.updateMany({}, { montlyBlogs: 5 })` *(schema typo: field is `monthlyBlogs`)* | `200`/`500` |
| `GET` | `/` | `index.js:406-408` | None | Health check string | `200`: `"API IS RUNNING"` |

---

## 6. Database Architecture

### 6.1 Engine & Connection Lifecycle
- **Database:** MongoDB connected via `mongoose@8.23.0`.
- **Connection Handler (`server/DatabaseConnection/dbConnection.js`):** Single `connectDB()` async function using `process.env.MONGO_URI` with no custom pool, timeout, retry, or serverless connection-caching options explicitly configured (relies on Mongoose defaults).

### 6.2 Top-Level Collections & Embedded Subdocuments

1. **`User` Model (`server/Schema/User.js`, collection `users`):**
   - Core Auth & Profile: `userName` (String, req — *no unique schema index, duplicate check done in handler*), `email` (String, req, `unique: true`), `password` (String, req), `name`, `bio`, `avatar` (default Freepik URL), `coverImage` (default Freepik URL), `registeredAt` (Date, default `Date.now`), `joinDate` (String, dynamic default).
   - Billing & Quotas: `isPro` (Boolean, default `false`), `userCredits` (Number, default `25`, unused in observed routes), `protype` (String, default `"free"`), `smartSummaries` (Number, default `5`), `monthlymindMaps` (Number, default `5`), `monthlyBlogs` (Number, default `5`).
   - Social References: `followers` (`ObjectId[]` ref `User`), `following` (`ObjectId[]` ref `User`), `likes` (`ObjectId[]` ref `BlogPost` — note model is named `"Blog"`).
   - Embedded Document Arrays:
     * `userChats: [TitleSchema]` — `{ _id (auto), title (String, req), createdAt (Date, default Date.now), messages: [MessageSchema] }`
       - `MessageSchema` (`{ _id: false }`): `{ role ("user" | "bot", req), content (String), image (String), timestamp (Date, default Date.now) }`.
     * `userMindMaps: [MindMapSchema]` — `{ _id (auto), title (String, req), mindMaps (Object, req), createdAt (Date, default Date.now) }`.
     * `userTodos: [TodoSchema]` (`{ _id: true }`) — `{ title (String, req), description (default ""), completed (default false), priority ("low" | "medium" | "high", default "medium"), category (default "general"), createdAt (String ISO) }`.
     * `userBlogs: [BlogPostSchema]` — embedded copy of user's blog posts.
2. **`Blogs` Model (`server/Schema/Blog.js`, model name `"Blog"`, collection `blogs`):**
   - Mirrors `BlogPostSchema` (`title`, `authorId` as String, `content`, `image`, `authorName`, `authorAvatar`, `dateOfPost`, `category`, `authorBio`, `readTime`, `likes`, `comments: [CommentSchema]` with `{ _id: false }`).
3. **`Payment` Model (`server/Razorpay/Razorschema.js`, model name `"Payment"`, collection `payments`):**
   - `{ razorpay_order_id (String, req), razorpay_payment_id (String, req), razorpay_signature (String, req) }` — does not store `userId`, amount, currency, or createdAt timestamp.

### 6.3 Chat Persistence Mechanics Specifically
- **Conversation Identification:** Backend identifies existing conversations **solely by `c.title === title`** (`server/index.js:157`), NOT by `TitleSchema._id`. If `title` does not match, a new entry is pushed (`title: title || "New Summary"`).
- **Message Ordering:** Stored in insertion array order inside `TitleSchema.messages`.
- **Image Metadata:** `MessageSchema` defines `image: String`, **but `POST /:userId/summarize` (`server/index.js:152-155`) never writes `image` into `chatMessages`**, so images uploaded to Supabase are omitted from MongoDB history.
- **No Delete / Rename Persistence:** No backend routes exist to rename or delete conversations.

---

## 7. Authentication and Authorization Architecture

### 7.1 Actual Implemented Flow
1. **Registration (`POST /auth/register`):** Validates `userName`, `email`, `password`; hashes password with `bcryptjs` (`10` rounds); inserts `User`; returns user object (password stripped) and `isLogin: true` (**issues no JWT on registration**).
2. **Login (`POST /auth/login`):** Checks email & `bcrypt.compare`; signs JWT `{ id: user._id }` using `process.env.JWT_SECRET` (`expiresIn: "1d"`); attempts `res.cookie("token", token, { httpOnly: true })` (no `sameSite: "none"` or `secure: true` flags for cross-origin Vercel cookies); returns `{ isLogin: true, message, StudymateToken: token, userId: user._id }`.
3. **Frontend Storage (`login/page.tsx` & `register/page.tsx`):** Frontend ignores `StudymateToken`, stores `localStorage.isLogin = "true"`, `localStorage.userId`, and writes a plain client cookie `document.cookie = "isLogin=true; path=/"`.
4. **Route Protection (`client/src/app/middleware.ts`):** Placed inside `src/app/` instead of `client/src/middleware.ts`, so Next.js App Router does not run it. Even when active, it only checks `request.cookies.get("isLogin")?.value === "true"`.

### 7.2 Authentication vs Authorization Gaps (Source Inspection Findings)
*(Flagged as potential risks from code inspection—not tested as live exploits.)*

- **Authentication:** Password hashing (`bcryptjs`) and login credential verification exist, and a JWT is minted on login, **but** no subsequent endpoint inspects `req.cookies.token` or `Authorization: Bearer <token>` via `jwt.verify()`.
- **Authorization:** Zero route-level ownership checks exist. Every endpoint (`/:userId/getUser`, `/:userId/getChats`, `/:userId/summarize`, `/:userId/mindMap`, `/todos/:userId*`, `/checkout/:userId`, `/:userId/editedProfile`, `/reset-*`, `/:userId/follow` trusting `followerId` in body, `/:blogId/toggle-like` trusting `likerId` in body) relies solely on client-supplied IDs (IDOR / broken object-level authorization risk).
- **Sensitive Data Leak in `editedProfile`:** Unlike `getUser` (`select('-password -__v')`), `PUT /:userId/editedProfile` (`userRoutes.js:111`) returns `updatedUser.toObject()` without stripping `password`.

---

## 8. External Services and Integrations

| Service | Purpose | Location | Auth Method | Flow & Error Handling | Config / Env Vars |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **NVIDIA Integrate API** (`integrate.api.nvidia.com/v1`) | LLM chat summarization & mind-map JSON generation | `server/index.js` (`L124-146`, `L186-250`) | Bearer token via `NVIDIA_API_KEY` | `summarize`: Axios POST (`timeout: 20000`, `stream: false`); `mindMap`: `openai` SDK `.create()`. Errors return HTTP `500` with `err.message`/response details. | `NVIDIA_API_KEY` |
| **MongoDB** | Primary document database | `dbConnection.js`, `Schema/*.js`, `Razorschema.js` | Connection string URI | `mongoose.connect(MONGO_URI)` on startup. Query failures caught per-route (`500`). | `MONGO_URI` |
| **Supabase Storage** | Browser-side image uploads (`summerize` & `StudyMate` buckets) | `client/src/lib/supabaseClient.ts` + Chat/Blog/Profile/Register pages | Public client anon key | Frontend uploads files directly and receives public URLs; backend receives URL strings only. | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| **Razorpay** | Pro plan order creation & checkout verification | `server/APIRoutes/razorroutes.js` | Key ID + Key Secret + HMAC-SHA256 | Backend creates INR order; client opens Razorpay widget; backend verifies signature and sets `isPro: true`. | `RAZORPAY_ID_KEY`, `RAZORPAY_SECRET_KEY` |
| **Google Gemini (`@google/genai`, `@google/generative-ai`)** | Dormant/unused client init & sample script | `index.js:46-47`, `aiResponse.js` | `GEMINIAI_API_KEY` | Instantiated only; **unused** by routes. *(Note: `aiResponse.js:4` calls `console.log` on `GEMINIAI_API_KEY`.)* | `GEMINIAI_API_KEY` |
| **OpenRouter (`@openrouter/sdk`)** | Dormant/unused client init | `index.js:63-68` | `OPENROUTER_API_KEY` | Instantiated only; **unused** by routes. | `OPENROUTER_API_KEY` |

---

## 9. AI Integration Architecture

1. **AI Chat / Summarizer (`POST /:userId/summarize`, `server/index.js:71-184`):**
   - **Provider & Model:** NVIDIA Integrate API, `model: "qwen/qwen3.5-122b-a10b"`.
   - **Parameters:** `max_tokens: 1024`, `temperature: 0.6`, `top_p: 0.95`, `stream: false`, Axios `timeout: 20000` (20s).
   - **Prompt Construction (`L100-121`):** Injects `systemRule` + conditional mode task (`"smart"` -> beginner-friendly deep explanation + `"Key Points"` section; `"normal"` -> clear simple answer) + `"Content:\n${content}"` inside a single `"user"` message.
   - **Conversation Context:** **Single-turn only** (`messages: [{ role: "user", content: fullPrompt }]`). Prior turns in `existingChat.messages` are not sent.
   - **Quota Logic (`L92-97`):** Checks `if (summaryType === "smart" && !user.isPro)`: returns `403` if `user.smartSummaries <= 0`, otherwise decrements `1` before saving (note: if NVIDIA call succeeds, user saves; if NVIDIA throws, `user.save()` isn't reached so credit isn't persisted).
   - **Response Parsing:** Reads `response.data?.choices?.[0]?.message?.content || "No response"`.
2. **AI Mind Map Generator (`POST /:userId/mindMap`, `server/index.js:192-370`):**
   - **Provider & Model:** `openai` SDK (`baseURL: "https://integrate.api.nvidia.com/v1"`), `model: "minimaxai/minimax-m2.5"`, `temperature: 0.3`, `max_tokens: 800`.
   - **Node Limits & Quotas:** `maxNodes = user.isPro ? 5 : 3`. Strips `<think>...</think>` and code fences, extracts JSON regex, attempts lightweight comma-repair if `JSON.parse` fails, and falls back to a 1-node `{ nodes: [root], edges: [] }` map on failure. Enforces `nodes.slice(0, maxNodes)` and filters edges to `allowedIds`. Note: `monthlymindMaps` is decremented **after** generation (`L346-348`) with no `<= 0` pre-check blocking free users.
3. **Unused AI Code (`index.js:46-68`, `aiResponse.js`, `client/.../Summerizer.tsx`):**
   - `Summerizer.tsx:64` posts to `/summarize` (without `:userId`), which does not match `/:userId/summarize`.

---

## 10. Detailed Chat Backend Architecture

Tracing the end-to-end live lifecycle:

1. **User -> Frontend:** Student submits `{ content, attachment, summaryType }` in `ChatComposer.tsx` -> handled by `submitToAssistant()` in `client/src/app/(appcomponents)/chat/page.tsx`.
2. **Image Upload (Client-Only Side Path):** If an image was attached, browser validates PNG/JPEG/WebP <= 5MB (`lib/chat.ts`) and uploads directly to Supabase Storage bucket `"summerize"` via `supabaseClient.ts`, receiving `publicUrl`.
3. **API Request:** `axios.post("${getChatApiBaseUrl()}/${userId}/summarize?summaryType=${requestedSummaryType}", { title, content, image }, { signal })`.
4. **Express Middleware:** `cors()` checks origin; `express.json()` parses body. (No auth middleware executes.)
5. **Express Route Handler (`POST /:userId/summarize`, `server/index.js:71`):**
   - Validates `if (!userId)` -> `400`, `if (!content)` -> `400` (**rejects image-only submissions**).
   - Fetches `User.findById(userId)` (`404` if absent).
   - Evaluates Smart quota (`!user.isPro && summaryType === "smart"` -> `403` if `<= 0`, else decrements `smartSummaries` in memory).
   - Builds single-turn `fullPrompt` (**`image` URL in `req.body` is unused**; an earlier `imageUrlToBase64` helper at `L50-59` is commented out).
6. **AI Provider Call:** `axios.post("https://integrate.api.nvidia.com/v1/chat/completions", ..., { timeout: 20000 })`.
   - Wait/Cancel Limitation: Browser `AbortController` only cancels the client HTTP wait; Express has no `req.on("close")` listener wired to abort the outgoing NVIDIA Axios call.
7. **Database Persistence (`L151-168`):**
   - Creates `chatMessages = [{ role: "user", content }, { role: "bot", content: summaryText }]` (**omits `image`**).
   - Looks up `user.userChats.find((c) => c.title === title)`. Pushes into matched thread or appends `{ title: title || "New Summary", messages: chatMessages }`.
   - Awaits `user.save()`.
8. **API Response (`L171-175`):** Returns `{ user, chatTitle: title || "New Summary", ResponseText: summaryText }`. (Wait: returns full `user` doc including `password` hash field!)
9. **Frontend Rendering:** `page.tsx` reconciles via `normalizeChats`, matches thread ID, appends bot message (`ChatMessageList` -> `ChatMessageItem` -> `AiResponse` chunked progressive reveal). When reloaded later, `GET /:userId/getChats` (`L374-388`) returns `user.userChats` verbatim (`console.log("user Id ", req.params.id)` prints `undefined` due to param name typo).

---

## 11. Environment, Deployment and Runtime Architecture

- **Local Development:**
  - `server/`: `npm run dev` (`nodemon index.js`), binds `http://localhost:3005`.
  - `client/`: `npm run dev` (`next dev`), binds `http://localhost:3000`.
- **Production Hosting (`server/vercel.json`):**
  - Uses `@vercel/node` on `server/index.js`, routing `/(.*)` -> `/`.
  - Confirmed client fallback API URL: `https://studymate-ai-server.vercel.app` (`NEXT_PUBLIC_API_URL` overrides this only in `/chat`; other frontend pages hardcode it).
- **CORS Allowed Origins (`server/index.js:21-25`):**
  - `http://localhost:3000`
  - `https://study-mateai.vercel.app`
  - `https://study-mateai-phi.vercel.app`
- **Environment Variable Names (Values Never Inspected/Disclosed):**
  - **Server (`server/`):** `MONGO_URI`, `JWT_SECRET`, `NVIDIA_API_KEY`, `RAZORPAY_ID_KEY`, `RAZORPAY_SECRET_KEY`, `NODE_ENV`, plus unused `GEMINIAI_API_KEY` and `OPENROUTER_API_KEY`.
  - **Client (`client/`):** `NEXT_PUBLIC_API_URL` (optional in `/chat`), `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

---

## 12. Architecture Diagrams

### 12.1 High-Level System Architecture
```mermaid
flowchart LR
  User["Student Browser (Next.js 15 Client)"] -->|"REST JSON / Axios & Fetch"| Express["Express API (server/index.js on Vercel / :3005)"]
  User -->|"Direct Image Upload"| Supabase["Supabase Storage ('summerize' & 'StudyMate' buckets)"]
  User -->|"Checkout Widget"| RazorpayClient["Razorpay Checkout JS"]
  Express -->|"Mongoose ODM"| MongoDB[("MongoDB")]
  Express -->|"Chat & MindMap Completions"| NVIDIA["NVIDIA Integrate API (Qwen 3.5 & MiniMax M2.5)"]
  Express -->|"Order Create / Signature Check"| RazorpayAPI["Razorpay Orders API"]
```

### 12.2 Backend Application Startup & Execution Flow
```mermaid
flowchart TD
  Start["Load server/index.js (ESM)"] --> Env["dotenv.config()"]
  Env --> AppInit["express() on port 3005"]
  AppInit --> MW["Mount cors() & express.json()"]
  MW --> DB["Call connectDB() -> mongoose.connect(MONGO_URI) (unawaited)"]
  DB --> Routers["Mount /auth, userRouter, blogRouter, /todos, razorrouter, resetrouter"]
  Routers --> Inline["Register inline routes: summarize, mindMap, getChats, getAllMindMaps, /"]
  Inline --> Listen["app.listen(3005)"]
```

### 12.3 API Request Lifecycle
```mermaid
sequenceDiagram
  participant C as Next.js Client
  participant M as CORS & express.json
  participant R as Express Route Handler
  participant DB as MongoDB (Mongoose)
  participant Ext as External API (NVIDIA / Razorpay)
  C->>M: HTTP Request (+ URL :userId)
  M->>M: Origin check + JSON parse (No JWT verify)
  M->>R: Dispatch handler
  R->>DB: User / Blog query
  opt AI or Payment Route
    R->>Ext: External HTTPS call
    Ext-->>R: JSON response / error
  end
  R->>DB: Save mutation (subdocuments / docs)
  R-->>C: JSON response (200/201 or 4xx/5xx from local try/catch)
```

### 12.4 Database Entity Relationship Diagram
```mermaid
erDiagram
  USER ||--o{ TITLE_CHAT : "embeds userChats"
  TITLE_CHAT ||--o{ MESSAGE : "embeds messages (_id false)"
  USER ||--o{ MINDMAP : "embeds userMindMaps"
  USER ||--o{ TODO : "embeds userTodos"
  USER ||--o{ BLOG_POST_EMBED : "embeds userBlogs"
  USER ||--o{ BLOG : "authors (authorId string)"
  USER }o--o{ USER : "followers / following"
  USER }o--o{ BLOG : "likes"
  BLOG ||--o{ COMMENT : "embeds comments (_id false)"
  BLOG_POST_EMBED ||--o{ COMMENT : "embeds comments (_id false)"
  PAYMENT {
    string razorpay_order_id
    string razorpay_payment_id
    string razorpay_signature
  }
```

### 12.5 Authentication Flow (As Implemented)
```mermaid
sequenceDiagram
  participant U as LoginPage (Client)
  participant A as POST /auth/login
  participant DB as MongoDB User
  participant Protected as Any /:userId/* Route
  U->>A: { email, password }
  A->>DB: User.findOne({ email }) + bcrypt.compare
  A->>A: jwt.sign({ id: user._id }, JWT_SECRET, 1d)
  A-->>U: Cookie token (httpOnly) + JSON { isLogin, StudymateToken, userId }
  U->>U: Ignore StudymateToken; store localStorage userId + document.cookie isLogin=true
  U->>Protected: Request with /:userId in URL (no Bearer header / no server jwt.verify)
  Protected->>DB: Lookup directly by req.params.userId
```

### 12.6 AI Chat Request Lifecycle
```mermaid
sequenceDiagram
  participant UI as ChatComposer / chat/page.tsx
  participant SB as Supabase ("summerize")
  participant API as POST /:userId/summarize
  participant NV as NVIDIA Qwen 3.5 (stream: false)
  participant DB as MongoDB User.userChats
  opt Has Image Attachment
    UI->>SB: Upload PNG/JPEG/WebP -> publicUrl
  end
  UI->>API: { title, content, image } ?summaryType=normal|smart
  API->>DB: User.findById(userId) + Smart quota check
  API->>NV: Single-turn fullPrompt (image ignored, timeout 20s)
  NV-->>API: Complete summaryText
  API->>DB: Match c.title === title; push user+bot msgs (omits image); save
  API-->>UI: { user, chatTitle, ResponseText }
  UI->>UI: Visual chunk progressive reveal (AiResponse)
```

### 12.7 External Service Integration Boundaries
```mermaid
flowchart TB
  subgraph ClientSide["Next.js Browser Runtime"]
    SupabaseSDK["@supabase/supabase-js"]
    RazorpayUI["Razorpay Checkout Modal"]
  end
  subgraph ServerSide["Express Runtime (server/)"]
    AxiosClient["axios (NVIDIA Qwen)"]
    OpenAIClient["openai SDK (NVIDIA MiniMax)"]
    RazorSDK["razorpay SDK"]
    MongooseODM["mongoose ODM"]
    Unused["Unused Inits: GoogleGenAI, OpenRouter"]
  end
  SupabaseSDK --> SupaBucket["Supabase Storage"]
  AxiosClient --> NVIDIAAPI["NVIDIA Integrate API"]
  OpenAIClient --> NVIDIAAPI
  RazorSDK --> RzpAPI["Razorpay API"]
  MongooseODM --> MongoAtlas[("MongoDB")]
```

---

## 13. Architecture Assessment

### 13.1 Strengths
- Simple, cohesive single-repo frontend + Express backend separation.
- Clear domain router split for `auth`, `user`, `blog`, `todos`, `razorpay`, and `resetSummary`.
- Passwords hashed with `bcryptjs` (`10` rounds) on registration and compared safely on login.
- `POST /:userId/mindMap` includes robust JSON extraction, trailing-comma repair, fallback graph protection, and node-limit enforcement.
- Clean CORS allowlist instead of wildcard `*` with credentials.

### 13.2 Confirmed Structural Defects & Tight Coupling Observed in Source
- **Embedded-Document Bloat & Dual Blog Source of Truth:** `User` embeds unbounded `userChats`, `userMindMaps`, `userTodos`, and `userBlogs`. Blogs are written redundantly to both `Blogs` collection and `user.userBlogs`, requiring manual sync cascades in `editedProfile` and `update-author-details`.
- **Title-Based Chat Thread Matching:** `POST /:userId/summarize` matches chats via `c.title === title` instead of `TitleSchema._id`.
- **Chat Image Gap:** `POST /:userId/summarize` rejects `!content` (`400`), ignores `req.body.image` in prompt creation, and omits `image` when saving `chatMessages`.
- **Bug in `/reset-blogs`:** `resetSummary.js:26` updates `{ montlyBlogs: 5 }` instead of schema field `monthlyBlogs`.
- **Silent Blog Quota Failure:** `routes.js:56-75` skips saving a blog when free `monthlyBlogs <= 0`, yet still returns `200 OK` `{ success: true }`.
- **HTTP Method / Param Mismatches:** `todoRoutes.js:42` reads `req.body` on a `GET` route (`/todos/:userId/filter`); `index.js:375,391` logs `req.params.id` (`undefined`) instead of `req.params.userId`; `blog/[id]/page.tsx:156` calls `POST /users/:id/follow` while backend listens on `PUT /:userId/follow`; `Summerizer.tsx:64` calls `/summarize` while backend expects `/:userId/summarize`.
- **Password Hash Returned on Two Mutations:** `POST /:userId/summarize` (`index.js:172`) returns raw `user` doc and `PUT /:userId/editedProfile` (`userRoutes.js:111`) returns `updatedUser.toObject()` without excluding `password`.

### 13.3 Security-Sensitive Observations *(Potential Risks From Code Inspection — Not Exploited)*
- **Missing Server Auth Enforcement (IDOR Risk):** `jwt.verify()` is absent across all API routes; any caller passing an arbitrary `:userId`, `followerId`, `likerId`, or hitting `/reset-*` or `/paymentverification` (`notes.userId`) is trusted directly.
- **Misplaced Client Middleware:** `client/src/app/middleware.ts` does not run at `client/src/middleware.ts` and checks only a client-set `isLogin` cookie.
- **Secret Logging Risk in Unused File:** `server/APIRoutes/aiResponse.js:4` logs `process.env.GEMINIAI_API_KEY` to stdout if executed.
- **Missing Server-Side Upload Enforcement:** Supabase uploads happen directly from the browser using public bucket URLs without server validation or orphaned-upload cleanup.
- **Unrestricted `Object.assign` Update:** `PUT /todos/:userId/:todoId` merges raw `req.body` directly onto the Mongoose subdocument (`todoRoutes.js:246`).

### 13.4 Scalability, Maintainability & Observability
- **Vercel Serverless Timeouts vs AI Calls:** `server/index.js` uses synchronous `axios.post` (`timeout: 20000`) and `app.listen()`. Heavy LLM calls and unawaited `connectDB()` without cached connection reuse risk cold-start failures or serverless timeout cutoffs.
- **Error Handling & Logging:** Per-route `try/catch` blocks leak raw `err.message` / external `err.response.data` on `500` responses; there is no structured logging, request ID, or latency tracking.
- **Dependency Bloat:** 10+ installed npm dependencies (`@google/*`, `@openrouter/sdk`, `ai`, `passport*`, `multer`, `cookie-parser`, `zod`, `json5`) are unused in live request paths.

---

## 14. Technical Dependencies and Constraints

- **Frontend Coupling:** Almost all frontend modules hardcode `https://studymate-ai-server.vercel.app/...` (only `/chat` uses `NEXT_PUBLIC_API_URL`), and rely on the exact existing JSON shapes (`{ user, chatTitle, ResponseText }`, `{ todos }`, `{ allMindMaps }`, etc.).
- **Schema Compatibility:** `client/src/lib/chat.ts` normalizes Mongo `TitleSchema` `_id`s and falls back to deterministic FNV-1a hashes for legacy entries without breaking older records.
- **CORS Constraint:** Local frontend (`localhost:3000`) and two specific Vercel frontend domains are whitelisted; changing ports or adding preview domains requires updating `allowedOrigins` in `server/index.js`.
- **Single-Collection User Document Growth:** MongoDB's 16 MB BSON document limit constrains unbounded growth of `userChats`, `userMindMaps`, `userTodos`, and `userBlogs` inside a single `User` document over long-term usage.

---

## 15. Unverified Assumptions & Open Questions

1. **Production Environment Configuration:** Exact Vercel project settings, runtime Node version on Vercel (`server/package.json` sets no `engines`), and production `MONGO_URI` / hosting provider (e.g., MongoDB Atlas tier) were not accessed.
2. **Quota Reset Trigger Mechanism:** `resetSummary.js` exposes `POST /reset-smart-summary`, `/reset-mindmaps`, `/reset-blogs`, and the Chat UI displays `"Resets 4:30 AM"`, **but** no scheduler (`node-cron` or Vercel Cron in `server/vercel.json`) exists in the repository—an external cron service may or may not invoke these routes.
3. **Production Deployment Branch/Currency:** Whether the currently live `https://studymate-ai-server.vercel.app` deployment matches the exact local `server/` code on disk was not tested via live HTTP requests.
4. **Supabase Bucket Policies & RLS:** Bucket configuration (`"summerize"` vs `"StudyMate"`), file size caps, and RLS/storage policies on Supabase cannot be verified from repository code alone.
5. **Dormant AI & OAuth Packages:** Whether `GEMINIAI_API_KEY`, `OPENROUTER_API_KEY`, or `passport-google-oauth20` were leftover experiments or planned future integrations is undocumented in code.
