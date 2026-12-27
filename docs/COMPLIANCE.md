# Hashnode PRD compliance and grading evidence

Scope covers the approved 14-page capstone PRD, sections 2.1 and 3–9. This record covers local verification and a production browser run. The instructor assigns points. There is no awarded or estimated total.

## Four baseline gates

| Gate | Local finding | Evidence |
| --- | --- | --- |
| Passwords hashed before storage | Pass | User pre-save hook, cost 12. The auth test reads the stored record, compares with bcrypt and checks the cost and response fields. |
| Another author cannot edit or delete | Pass | PUT and DELETE check ownership before mutation and constrain writes by author. A second account receives 403. The editor also rejects foreign IDs. |
| Drafts absent from public results | Pass | Direct slug lookup returns 404. Feed, keyword search, tag filtering, tag listing counts, tag detail and public profile tests exclude drafts. |
| Runs locally from documented setup | Pass | Both lockfiles installed with npm ci in a separate working copy. A generated ignored environment file and the local MongoDB launcher supported the full browser suite with isolated ports. |

## Mandatory user stories

| PRD area | Implementation and local verification |
| --- | --- |
| A · Account lifecycle | Registration and login accept the specified fields. Password hashing, one-hour bearer JWTs, refresh restoration via /auth/me, logout, rejected tokens, validation and throttling are covered by auth and browser tests. Dashboard, settings and both editor modes redirect guests. |
| B · Writing | Markdown and cover URLs, draft and immediate publication, edit, republish and confirmed delete. Preview and reader share the renderer. Test records verify author and timestamps. The editor toolbar supports headings, emphasis, links, lists, quotes and fenced code. |
| C · Tags | Creates new tags and reuses existing ones. Name normalization, unique slugs, ObjectId references, clickable tags, published counts and topic filters are covered by the post suite and browser journey. |
| D · Feed | Published records ordered by publication time. Cards show author, date, cover or fallback, title, excerpt and tags. Title search is literal and case insensitive. Article routes render highlighted code. |
| E · Profiles | Public profile fields are allowlisted. Profiles include only published posts. Settings support name, bio up to 200 characters and avatar URL. Private dashboard filters and counts use the author's records. |

## Architecture and route inventory

- React/Vite SPA, JavaScript, React Router, Axios, Context, Express, Node, Mongoose, MongoDB, bcryptjs and JSON Web Tokens. No SSR.
- Required User, Tag and Post fields and relationships are retained. One additive optional Post field, publishedAt, distinguishes draft creation from publication. Legacy records fall back to createdAt.
- All 13 required HTTP operations are implemented and exercised. Three auth, six post, two tag and two user operations. GET /health is an extra readiness probe. See [API documentation](../README.md#authentication) and [profile API](../README.md#profile-api).
- All ten routes from section 6.1 and the additional /tags directory are covered. Shared AuthForm, Feed and PostEditor components handle multiple paths. State provides skeleton, error, retry and empty UI.
- Optional stretch goals are outside the acceptance gates. Raw tag names may appear with zero public posts. The contents of drafts are not public.

## Instructor rubric

| Category | Available | Evidence and caveats |
| --- | ---: | --- |
| Authentication and security | 20 | [Auth tests](../server/test/auth.test.js) cover hashing, expiry, rejected tokens and throttling. Browser storage remains a PRD tradeoff. No independent penetration test. |
| Post CRUD and ownership | 20 | [Post tests](../server/test/posts.test.js) cover duplicate titles under concurrency, status changes, direct API denial, removal and dashboard isolation. |
| Markdown and code | 15 | [Browser tests](../client/e2e/workflow.spec.js) verify preview, rendered emphasis, highlighted spans, raw HTML suppression, unsafe link handling and image failure. The highlighter registers a limited language set. |
| Tags and public feed | 15 | API and browser tests cover search, topic filtering, draft exclusion, counts and publication order. |
| API design and code quality | 15 | Routes, controllers, middleware, schemas, lockfiles, environment examples and regression suites are present. The repository had no prior commits to evaluate. |
| UI/UX and responsiveness | 10 | Five-width checks, accessibility scans, keyboard and mobile drawer tests, [actual screenshots](screenshots). Browser coverage is limited to Chrome. |
| Deployment | 5 | [Production frontend](https://hashnode-mern-liart.vercel.app/) and [API](https://hashnode-api-qg3d.onrender.com/api/posts) verified with Atlas. See [production tests](TESTING.md#production-verification). |

## Submission

Submit the production links and the private repository URL. Ensure the evaluator has access or supply a source archive. Include this checklist, the test report and the screenshots. Exclude secrets and database credentials.
