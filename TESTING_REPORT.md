# CareerTrack — Testing Report

**Date:** 2026-12-10
**Runner:** Jest 29 + Supertest 7 against an in-memory MongoDB (`mongodb-memory-server`), Node v22.19.0, Windows 11.

## Execution Command

```bash
cd backend
npm test
```

## Final Result

```
PASS tests/applications.test.js
PASS tests/analyticsAdmin.test.js
PASS tests/opportunities.test.js
PASS tests/skillsPreparation.test.js
PASS tests/auth.test.js
PASS tests/interviews.test.js

Test Suites: 6 passed, 6 total
Tests:       69 passed, 69 total
Snapshots:   0 total
Time:        41.001 s
```

**✅ 69 / 69 tests passed.**

## Detailed Coverage (mapped to requirement checklist)

| #   | Requirement                                     | Test IDs                          | Result   |
| --- | ----------------------------------------------- | --------------------------------- | -------- |
| 1   | Student registration                            | TC-01                             | ✅       |
| 2   | Student login                                   | TC-02                             | ✅       |
| 3   | Invalid credentials                             | TC-03                             | ✅ (401) |
| 4   | Duplicate email                                 | TC-04                             | ✅ (409) |
| 5   | Invalid registration input                      | TC-05, TC-06                      | ✅ (400) |
| 6   | Public admin-role escalation blocked            | TC-07                             | ✅       |
| 7   | Protected routes (no/invalid token)             | TC-09, TC-10, TC-13, TC-54, TC-60 | ✅ (401) |
| 8   | Admin authorization (RBAC)                      | TC-25, TC-26, TC-30, TC-56        | ✅ (403) |
| 9   | Application creation / validation               | TC-12, TC-14                      | ✅       |
| 10  | Application edit                                | TC-18                             | ✅       |
| 11  | Application delete                              | TC-19                             | ✅       |
| 12  | Search (company) & filter (status)              | TC-16, TC-17, TC-28               | ✅       |
| 13  | Pagination                                      | TC-59                             | ✅       |
| 14  | Skills CRUD + duplicate prevention              | TC-33 – TC-37                     | ✅       |
| 15  | Admin-only question management and student visibility | `skillsPreparation.test.js` authorization/visibility tests | ✅ |
| 16  | Interview scheduling + date/time validation     | TC-43 – TC-50                     | ✅       |
| 17  | Admin opportunity CRUD + publish toggle field   | TC-24, TC-27, TC-29, TC-31        | ✅       |
| 18  | Dashboard analytics (aggregation-driven)        | TC-51 – TC-53                     | ✅       |
| 19  | Admin analytics + platform stats                | TC-55, TC-57, TC-58               | ✅       |
| 20  | Cross-user data access prevention               | TC-20, TC-21, TC-22               | ✅ (404) |
| 21  | Invalid ObjectId handling                       | TC-23                             | ✅ (400) |
| 22  | Profile get/update + privilege-escalation guard | TC-61, TC-62                      | ✅       |
| 23  | Profile input validation (CGPA bounds)          | TC-63                             | ✅       |
| 24  | Application URL removal and uploaded-PDF enforcement | New application/opportunity regression tests | ✅ |

## Notes on Authentication of Results

- Every status code above was asserted with Supertest `expect(res.status)`.
- Cross-user tests confirm that a second registered student receives **404** (not 403, deliberately — ownership is filtered in the query so other users' documents are indistinguishable from nonexistent ones).
- Analytics tests seed real documents and assert computed values (e.g. `selectionRate === 33`, `skillsProgress === 50`), proving the aggregation pipelines, not mocks.
- Tests run against an ephemeral in-memory MongoDB; nothing touches the real Atlas cluster.

## Manual / Integration Verification Performed

| Check                                                     | Method                                            | Result                                      |
| --------------------------------------------------------- | ------------------------------------------------- | ------------------------------------------- |
| Frontend production build                                 | `npm run build` (Vite 5)                          | ✅ Success — 2269 modules, no errors         |
| Backend app boots & routes register                       | `require('./app')` exercised by all 6 test suites | ✅                                          |
| Centralized error handling (404 route + error middleware) | exercised by unmatched-route and CastError tests  | ✅                                          |
| MongoDB Atlas connection                                  | `node utils/checkConnection.js`                   | ✅ Connected to database `careertrack`       |
| Backend HTTP smoke check                                  | `npm start`, then `GET /api/health`              | ✅ HTTP 200; `status: ok`                    |
| Admin login and dashboard                                 | Live Atlas smoke check                           | ✅ Admin role, dashboard, and students loaded |
| Student registration payload                              | Frontend and backend registration flow           | ✅ Confirm password is included and verified |
| Admin preparation question publish and student visibility | Live admin/student API request with cleanup       | ✅ Admin publish; student read; student write blocked (403) |
| Landing page action cleanup                               | Live browser page inspection                      | ✅ Login retained; signup and dashboard CTAs removed |

## Postman Compatibility

All endpoints are plain JSON REST over HTTP with `Authorization: Bearer <jwt>` headers, so the same requests can be replayed in Postman. Recommended collection order: register → login (save token) → CRUD against `/api/applications`, `/api/skills`, `/api/interviews` → read `/api/preparation` as a student or manage preparation questions with an admin token → `/api/analytics/*` → other admin endpoints.

## Test Environment Caveat

`NODE_ENV=test` relaxes the auth rate limiter (20 → 1000 req/15 min) so test suites making many login/register calls are not throttled. The production limits remain enforced in development/production environments.
