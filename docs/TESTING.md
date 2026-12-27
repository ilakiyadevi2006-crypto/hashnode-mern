# Phase 5 verification record

## Reproduction and evidence

Use Node.js 24, npm, Google Chrome and the two dependency lockfiles. See the [README](../README.md) for commands. Test credentials and signing secrets are generated in memory. Browser captures are from a separate local database. No real account passwords, production secrets or local .env files are needed for the normal test suites.

| Check | Observed result |
| --- | --- |
| Backend npm test | 22 passed, 0 failed. Includes all 19 earlier cases plus publication date, health/CORS and restart regressions. |
| Browser npm test | 3 passed, 0 failed. Scenarios cover authentication, article lifecycle, failure states, accessibility and Markdown safety. |
| Clean install and launch | Both npm ci commands succeeded. The clean-copy browser run passed 3/3 using npm run local and npm run dev with alternate ports 5098/5198 and the shared MongoDB executable cache. Test data was separate from the original database. |
| Five-width inspection | 1440, 1024, 768, 390 and 320 CSS pixels. Each of 11 route states had zero document-level horizontal overflow and no violations from the selected axe WCAG 2 A/AA and 2.1 A/AA rules after fixes. |
| Build | Vite production build exited 0. Client bundle is generated in dist and excluded from Git. |
| Dependency audit | npm audit in both packages reported 0 known vulnerabilities including dev dependencies at the time of testing. |
| Live local checks | HTTP 200 for the React root, API /health and /api/posts. All three original post IDs matched after the local API and MongoDB restart. |
| Production guard | Starting with production mode and the local development configuration exited 1 without logging secrets. |
| Hosted environments | See production verification below. |

### Browser test coverage

- Separate author and reader contexts register, reject a duplicate email and wrong password, log in, reload, create a draft, check foreign-editor denial and public exclusions, edit and publish. The owner updates the profile. The reader searches, filters by tag, follows the author link and opens the article. The owner cancels then confirms deletion and checks logout redirects.
- A delayed and failed network request exercises loading, error and retry. Keyboard search checks focus and an empty result. Invalid local JWT state returns to login. Expired signed JWTs are covered separately at the API layer.
- The editor rejects empty submission. A failed cover preview, missing Markdown image, raw script tag and unsafe link are tested. No third-party target is contacted by this test.
- Pages checked at each width are login, registration, new editor, edit editor, dashboard, settings, public feed, tag directory, tag feed, article detail and author profile. Automated checks include document width and axe. The browser suite checks drawer dismissal with Escape. See [desktop and mobile evidence](screenshots). These checks do not certify WCAG conformance or cover all screen readers or engines.

### Defects and corrections

| Finding | Correction and verification |
| --- | --- |
| An older draft appeared under its creation date when published | Store publication time on publication transitions. A test checks ordering and stability across a later title edit. |
| The last acknowledged post disappeared in a rapid Windows database restart | Require journaled majority write acknowledgement. Restart regression checks user login, original post ID and populated tag using the same WiredTiger data directory. |
| Two moderate and two critical npm findings in development dependency paths | Updated the local MongoDB helper and selected a compatible nodemon release. The resolved MongoDB driver is 7.9.1. Both audits reran cleanly. |
| New helper attempted to replace a locked older executable | Separate versioned cache for the new helper. A fresh download and the local restart succeeded. |
| Authenticated header lacked the requested avatar | Reuse the profile avatar with initials fallback. Removed a conflicting accessible label caught by axe. |
| Narrow syntax blocks could scroll without keyboard access | Focusable pre elements for highlighted and plain code. Rechecked editor and reader at all five widths. |
| Missing inline image UI and edge-case topic icon lookup | Fall back to alternative text, explicitly skip raw HTML and select only own icon properties. |
| Development defaults could reach production | Production checks require an HTTPS frontend and Atlas SRV URI. The Vercel production build checks the Render API base. CORS is origin-specific and covered by an automated check. |

### Security review boundaries

API identity is taken from verified JWT claims and a current database user. The client cannot choose the author, password hash, publication timestamp or slug. Profile writes allow only name, bio and avatar URL. Public reads select safe author fields. Authorization is enforced independently of CORS. The API sets no-store and nosniff headers. Browser hosting headers restrict scripts and frames. Never put a signing key in VITE variables.

JWT storage, browser-side image requests, per-process throttling, legacy dates and non-paginated post lists are documented in the README. npm audit is a point-in-time dependency check. The local suite used an isolated database. No independent security assessment or cross-browser device lab was used.


## Production verification

Chrome passed one two-account workflow in 1.6 minutes against the Vercel frontend and Render API linked in the README, using the separate Hashnode Atlas cluster. The temporary runner adapted the first workflow in client/e2e/workflow.spec.js for the production origins, longer network timeouts and live authorization checks. It checked 11 page states at 1440 and 390 pixels for overflow and selected axe rules. The local suite still targets isolated servers.

Registration, duplicate registration, incorrect password, login, session restoration, draft creation and privacy, editing, publishing, settings, search, tag filtering, Markdown highlighting, public profile privacy, mobile navigation, deletion, logout and protected redirects passed. The second account received 403 for both PUT and DELETE. The deleted article returned a not-found page. Two test accounts and the JavaScript tag may remain. The health endpoint returned 200 with the expected production CORS origin.
