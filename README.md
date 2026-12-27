# Hashnode · Developer publishing platform

[Live application](https://hashnode-mern-liart.vercel.app/) · [API](https://hashnode-api-qg3d.onrender.com/api/posts) · [Health](https://hashnode-api-qg3d.onrender.com/health)

An independent MERN capstone for writing and discovering technical articles. Readers can search by title, browse tags and author profiles, and read highlighted Markdown. Authors get a private dashboard, draft and publication controls, a split-screen Markdown editor and editable profiles. The public feed and counts use MongoDB records.

[PRD audit and grading evidence](docs/COMPLIANCE.md) · [Test report](docs/TESTING.md) · [Deployment](#deployment)

![Live feed from the browser regression run](docs/screenshots/feed-1440.png)

| Desktop | Mobile |
| --- | --- |
| [Dashboard](docs/screenshots/dashboard-1440.png) | [Dashboard](docs/screenshots/dashboard-390.png) |
| [Editor](docs/screenshots/editor-1440.png) | [Editor](docs/screenshots/editor-390.png) |
| [Article](docs/screenshots/article-1440.png) | [Article](docs/screenshots/article-390.png) |
| [Profile](docs/screenshots/profile-1440.png) | [Profile](docs/screenshots/profile-390.png) |

The [screenshot gallery](docs/screenshots) shows the actual running client backed by an isolated test database. Names and posts are temporary QA fixtures. A clean installation has no seeded users or articles.

## Architecture

JavaScript throughout. The React 19 SPA uses Vite, React Router, Context, Axios, React Markdown and React Syntax Highlighter. Express 5 runs on Node.js 24, with Mongoose, bcryptjs, signed JWTs and request rate limiting.

```mermaid
flowchart LR
  UI[React SPA] -->|Axios JSON and Bearer JWT| API[Express routes]
  API --> MW[Validation and authentication]
  MW --> C[Controllers and ownership checks]
  C --> M[Mongoose models]
  M --> DB[(MongoDB)]
  API --> E[JSON error middleware]
```

### Collections

All three collections have createdAt and updatedAt timestamps. Identifiers are MongoDB ObjectIds.

| Model | Fields and relationships |
| --- | --- |
| User | name, unique lowercased email, password hash, bio up to 200 characters, avatarUrl |
| Post | title, unique slug, raw Markdown content, excerpt up to 250 characters, coverImage, draft or published status, optional publishedAt, author referencing one User and tags referencing many Tags |
| Tag | unique lowercased name and unique slug. One tag can appear on many posts |

### Repository

```text
client/
  src/         api, components, context, hooks, pages, CSS and entry point
  public/      illustrations and textures
  e2e/         Playwright browser regression suite
  vercel.json  SPA fallback and browser security headers
server/
  config/      database connection
  models/      User, Post and Tag
  routes/      HTTP routing
  controllers/ request handling
  middleware/  JWT, authentication inputs and error responses
  utils/       JWT generation, post validation and slugs
  scripts/     local and browser-test database launchers
  test/        Node test runner and Supertest
docs/          test evidence and compliance checklist
render.yaml    backend deployment blueprint
```

## Environment

Use two terminals from the repository root. Commands use PowerShell. On macOS or Linux use npm instead of npm.cmd and cd instead of Set-Location.

| Variable | Where | Purpose |
| --- | --- | --- |
| MONGODB_URI | server | Existing database for npm start. Production expects an Atlas SRV URI including the database name |
| JWT_SECRET | server | Random signing key, minimum 32 bytes. Generate separately per environment |
| PORT | server | Default 5000. Render supplies its own port |
| CLIENT_ORIGIN | server | Exact frontend origin without trailing slash. Default http://localhost:5173 |
| TRUST_PROXY_HOPS | server | Default 0. Use 1 only when exactly one trusted proxy supplies the client IP |
| NODE_ENV | server | Set production on Render |
| VITE_API_URL | client | Public HTTPS API base including /api in production. Local default http://localhost:5000/api |

## Start the backend

Use Node.js 24 and npm. From the repository root in PowerShell, run the following on a fresh checkout. Skip installation and secret generation if already configured.

```powershell
Set-Location server
npm.cmd ci
node -e "const fs=require('node:fs'); fs.writeFileSync('.env',fs.readFileSync('.env.example','utf8').replace('JWT_SECRET=', 'JWT_SECRET='+require('node:crypto').randomBytes(48).toString('hex')),{flag:'wx'})"
npm.cmd run local
```

If npm.cmd is missing from PATH on this machine, use `node scripts/local.js` from server after installation. The local command launches MongoDB 8.0.12 on a loopback port, overrides MONGODB_URI and persists data in the ignored .local/data directory. The first run or test downloads the MongoDB binary into .local/mongo-v12 (about 749 MB download on Windows). Use only for development on a trusted machine. Stop with Ctrl+C before restarting.

For an existing MongoDB Community or Atlas database, set MONGODB_URI in server/.env and run `npm start` or `npm run dev` for automatic reload. The default URI points at the local hashnode database on port 27017. Use a private random JWT_SECRET of at least 32 bytes. Never commit .env or share bearer tokens. PORT defaults to 5000 and CLIENT_ORIGIN to http://localhost:5173.

## Start the client

Start the backend below in one terminal. In a second PowerShell terminal from the project root run

```powershell
Set-Location client
npm.cmd ci
npm.cmd run dev
```

Skip npm ci if packages are installed. Open http://localhost:5173. Vite uses strict port selection. For connection refused errors, verify http://localhost:5000/api/posts returns JSON and keep both processes running. Port 5000 serves the API only.

Axios defaults to http://localhost:5000/api. To change it, copy client/.env.example to client/.env, edit VITE_API_URL and restart Vite. Match server CLIENT_ORIGIN to the browser origin. Never put secrets in public client variables.

### Browser verification

1. Use /register with a fresh email. Confirm your name appears, refresh, log out and sign in at /login. The browser stores the JWT in localStorage and validates it at /api/auth/me on reload.
2. A new database starts empty. Publish posts via the API below with different tags and fenced JavaScript code. Check / for newest-first ordering. Enter a title keyword and press Enter. Check an unmatched keyword and clear the filter.
3. Open /tags, check published counts, then select a tag to visit /tag/:slug. Search within the tag and open a title at /post/:slug. Verify Markdown headings and highlighted code. Supported grammars include JavaScript, JSX, HTML, CSS, JSON, Bash and Python.
4. Check the feed at phone, tablet and desktop widths. From client run `npm.cmd run build` for a production bundle in client/dist. Deploy with SPA history fallback to index.html.

## Author workflow

Sign in and open the Workspace section of the sidebar or mobile menu.

| Client route | Access | Purpose |
| --- | --- | --- |
| /dashboard | Signed in | Count and filter your articles, edit, or confirm deletion |
| /editor/new | Signed in | Write a new Markdown article |
| /editor/:id | Author | Edit using the MongoDB ID from your private post list |
| /profile/:id | Public | Read an author's bio and published articles |
| /settings | Signed in | Edit your name, bio and avatar |

Choose an existing tag or type one and press Enter or Add. A pending tag is included on save. A title, body and at least one tag are required for drafts and published articles. Cover URLs are optional. Use Write, Preview or Split View to check the same Markdown rendering used by the reader. On narrow screens split panes stack vertically.

Save as Draft stores the article privately and returns to the dashboard. Using it on a published article asks before unpublishing. Publish makes the article visible on the feed and profile. Changes are saved explicitly. Navigation and tab closing warn about unsaved edits. An invalid or expired session requires login again after an authenticated request fails. Unsaved edits are not persisted across sign-in.

### Profile API

| Method and route | Access | Request and response |
| --- | --- | --- |
| GET /api/users/:id | Public | 200 with user and posts, newest published first |
| PUT /api/users/me | Bearer JWT | 200 with the updated user |

Public user fields are _id, name, bio and avatarUrl. PUT accepts only a nonempty subset of the three editable fields. Name must be nonblank, bio is at most 200 characters, and avatarUrl must be HTTP(S) or empty. Empty strings clear the avatar or bio. Invalid input returns 400, missing or invalid authorization returns 401 and unknown author IDs return 404.

```json
{
  "name": "Avery",
  "bio": "Writing about web development.",
  "avatarUrl": ""
}
```

### Manual regression checks

Run `node --test` in server. The post suite uses separate accounts and checks ownership, invalid profile updates, response fields and draft visibility before and after publication. For a browser walkthrough, save a draft, check that it is absent from the public profile, reopen it, publish, search and filter it, edit your profile and confirm the new byline. Cancel deletion once before confirming it. Verify removal from the feed. Log out and open each private route to check login redirection.

## Authentication

Send JSON to http://localhost:5000. Errors use a JSON message field.

| Method and path | Input | Success |
| --- | --- | --- |
| POST /api/auth/register | name, email, password | 201 with user |
| POST /api/auth/login | email, password | 200 with user and token |
| GET /api/auth/me | Authorization header with Bearer followed by a space and the login token | 200 with user |

Email addresses are trimmed and lowercased. Passwords require at least eight characters, at most 72 UTF-8 bytes and some non-whitespace content. User document saves hash changed passwords with bcrypt cost 12. Use document saves for future password changes because direct query updates bypass save hooks.

HS256 tokens expire after one hour. Registration and login share 30 attempts per IP per 15 minutes in process memory. Auth JSON bodies are limited to 16 KiB. Use HTTPS for deployment and review proxy settings and shared rate limiting before scaling.

## Posts and tags

Use the same base URL and send `Authorization: Bearer <token>` for signed-in and author routes. Send writes as application/json, up to 1 MiB.

| Method and route | Access | Success |
| --- | --- | --- |
| GET /api/posts | Public | 200 with posts, published only |
| GET /api/posts/mine | Signed in | 200 with own posts including full drafts |
| GET /api/posts/:slug | Public | 200 with post, published only |
| POST /api/posts | Signed in | 201 with post |
| PUT /api/posts/:id | Author | 200 with updated post |
| DELETE /api/posts/:id | Author | 204 with no body |
| GET /api/tags | Public | 200 with tags including postCount |
| GET /api/tags/:slug/posts | Public | 200 with published posts for that tag |

### Example workflow

Log in and send this JSON to POST /api/posts with the bearer token.

```json
{
  "title": "Express routing basics",
  "content": "# Routes\n\nStart with a GET handler.",
  "tags": ["JavaScript", "Express"],
  "coverImage": "",
  "status": "draft"
}
```

1. Read `post._id` and `post.slug` from the response. The draft appears in /api/posts/mine. Public detail returns 404, even with the author's token.
2. Send `{"status":"published"}` to PUT /api/posts/:id using the MongoDB ID. PUT accepts any nonempty subset of the five example fields. Send `{"status":"draft"}` to unpublish.
3. Check GET /api/posts/express-routing-basics and GET /api/posts?search=routing&tag=express. Use the actual returned slug if a title was reused.
4. Delete with DELETE /api/posts/:id. Tag records remain available at zero published posts.

Title (up to 300 characters), nonblank Markdown content and 1–20 tag names (up to 64 characters each) are required on creation. Status defaults to draft. Cover images accept HTTP or HTTPS URLs or an empty string. Tags are trimmed, lowercased, deduplicated and created as needed. Sending tags on update replaces the list. Post responses include author ID, name and avatar plus tag IDs, names and slugs.

The server sets the author, stable title-based slug and excerpt. Collisions receive a random suffix and the slug mine is reserved. Excerpts use the first 250 UTF-16 units of whitespace-normalized Markdown without splitting surrogate pairs. Raw Markdown is preserved in content.

Public lists sort by publication time, then creation time and ID descending. Search matches a literal title substring ignoring case. The tag query uses the tag slug. Unknown tag filters return empty lists while unknown tag routes return 404. All tags are listed, including names used only by drafts, but only published posts contribute to counts.

Errors return a JSON message. Expect 400 for invalid fields or malformed IDs, 401 for missing or invalid authentication, 403 for another author's write, 404 for missing resources or unpublished detail, 409 for unresolved uniqueness conflicts and 413 for oversized bodies.

## Testing and build

Install both sets of dependencies first. From server run `npm test` for all API tests, including a disk restart. From client run the following commands with Google Chrome installed.

```powershell
npm.cmd test
npm.cmd run build
```

Playwright starts its own Express instance on 5098 and Vite on 5198. Keep these ports free. Its database and signing key are isolated from the review app. Set CHROME_CHANNEL to msedge if testing with installed Microsoft Edge. To regenerate desktop and mobile documentation images, set `$env:CAPTURE="1"` before running the client tests. Output goes to docs/screenshots. The Vite build produces client/dist.

## Deployment

The frontend runs on Vercel Hobby. The free Render web service connects to a separate Atlas free cluster. Keep the production origin synchronized with the Vercel domain. Never paste database passwords or JWT secrets into Git, client code or screenshots.

1. **Atlas** — Create a persistent cluster and database user limited to read/write on the application database. In Network Access allow the backend service's outbound addresses. Store the SRV connection string only in Render. Encode credentials correctly and include the application database path. See [Atlas connection requirements](https://www.mongodb.com/docs/atlas/connect-to-database-deployment/).
2. **Render** — Import the approved repository using [render.yaml](render.yaml) or configure a Node web service rooted at server. Use Node 24, `npm ci --omit=dev`, `npm start`, and /health. Enter MONGODB_URI and the exact HTTPS Vercel origin as CLIENT_ORIGIN. The blueprint generates the signing secret. For manual setup supply a separate random signing key. Verify the proxy count before trusting forwarded IPs. Never use the development launcher on Render. See [Render web services](https://render.com/docs/web-services) and [Express proxy guidance](https://expressjs.com/en/guide/behind-proxies.html).
3. **Vercel** — Create a Vite project rooted at client. Set VITE_API_URL to the assigned Render HTTPS origin plus /api before building. Install with `npm ci`, build with `npm run build`, output dist. [vercel.json](client/vercel.json) rewrites deep links and restricts connections to Render. A custom API domain also requires changing the build guard and CSP. See [Vercel Vite guide](https://vercel.com/docs/frameworks/frontend/vite).
4. Confirm both assigned origins, update CLIENT_ORIGIN if needed and redeploy after variable changes. Check /health, hard-refresh a nested route and verify CORS from the final site. Repeat registration, login, draft isolation, cross-account denial, publication, search, tag navigation, profile editing and deletion with two test accounts. Confirm records survive a Render restart and record actual URLs only after verification.

## Known limitations

- The PRD requires localStorage for the JWT. Scripts executing in the origin could access it. Do not enable raw HTML or untrusted scripts. Logout removes the browser token without revoking already issued copies. See [OWASP browser storage guidance](https://cheatsheetseries.owasp.org/cheatsheets/HTML5_Security_Cheat_Sheet.html).
- The rate limiter is per process. Use a shared store for multiple replicas. The feed and private editor load full post lists. Pagination and uploads are optional future work.
- The tag directory includes zero-count tags, including names introduced in drafts. Draft titles and bodies remain private. Use HTTPS image URLs in production. The deployment policy blocks insecure images.
- Drafts require explicit saves. Unsaved work does not survive session expiry. Legacy articles without publication timestamps use creation time.
- The free Render service can take a minute to wake after inactivity. The deployment uses provider domains.

