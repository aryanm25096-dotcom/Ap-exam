// ByteCat AP — 42 Rapid-Revision Flashcards (3 per unit across 14 units)

window.AP_FLASHCARDS = [
  // Unit 1
  { id: "fc-1", unitId: "unit-1", tag: "Architecture", front: "Why does Node.js scale well for I/O-heavy servers?", back: "It uses a single-threaded Event Loop with non-blocking I/O (via libuv), offloading file/DB/network I/O instead of spawning a thread per request." },
  { id: "fc-2", unitId: "unit-1", tag: "Pitfall", front: "What happens if you run fs.readFileSync() or a heavy CPU loop in an Express route?", back: "It blocks the single main JavaScript thread, freezing the Event Loop for ALL concurrent users until it finishes." },
  { id: "fc-3", unitId: "unit-1", tag: "Backend vs Frontend", front: "Why can't you rely solely on frontend validation for security?", back: "Anyone can bypass the UI and send raw HTTP requests with curl/Postman. The backend must always validate input and enforce authorization." },

  // Unit 2
  { id: "fc-4", unitId: "unit-2", tag: "CommonJS", front: "Why does `exports = { add }` fail to export `add` in CommonJS?", back: "`exports` is just an alias to `module.exports`. Reassigning `exports = ...` breaks the alias; `require()` always returns `module.exports`." },
  { id: "fc-5", unitId: "unit-2", tag: "ESM vs CJS", front: "Which two globals exist in CommonJS but NOT in ES Modules?", back: "`__dirname` and `__filename` (in ESM, derive them from `import.meta.url`)." },
  { id: "fc-6", unitId: "unit-2", tag: "process", front: "What are `process.argv[0]`, `process.argv[1]`, and `process.argv.slice(2)`?", back: "`argv[0]` = Node executable path, `argv[1]` = script path, `argv.slice(2)` = array of user CLI arguments (all strings)." },

  // Unit 3
  { id: "fc-7", unitId: "unit-3", tag: "EventEmitter", front: "Does `EventEmitter.emit()` run listeners synchronously or asynchronously?", back: "Synchronously in registration order by default! Event-driven does NOT automatically mean asynchronous." },
  { id: "fc-8", unitId: "unit-3", tag: "EventEmitter", front: "Difference between `emitter.on()` and `emitter.once()`?", back: "`on()` runs on every matching `emit()`; `once()` runs only on the first `emit()` and then auto-removes the listener." },
  { id: "fc-9", unitId: "unit-3", tag: "Streams", front: "What does `.pipe()` do between a Readable and Writable stream?", back: "It streams chunks incrementally and automatically manages backpressure so a fast reader doesn't overwhelm a slow writer." },

  // Unit 4
  { id: "fc-10", unitId: "unit-4", tag: "HTTP Status", front: "200 OK vs 201 Created vs 204 No Content?", back: "200 = general success; 201 = new resource created (POST); 204 = success with no response body (often DELETE)." },
  { id: "fc-11", unitId: "unit-4", tag: "Headers", front: "Content-Type vs Accept header?", back: "`Content-Type` describes the body format being sent; `Accept` tells the server the client's preferred response format (content negotiation)." },
  { id: "fc-12", unitId: "unit-4", tag: "Serialization", front: "JSON.stringify() vs JSON.parse()?", back: "`JSON.stringify()` serializes a JS value to a JSON string; `JSON.parse()` deserializes a JSON string back to a JS value (throws on invalid JSON)." },

  // Unit 5
  { id: "fc-13", unitId: "unit-5", tag: "URLs", front: "In `https://example.com:443/users/12?sort=asc#top`, what is never sent to the server?", back: "The fragment (`#top`) — browsers keep it strictly client-side." },
  { id: "fc-14", unitId: "unit-5", tag: "Native HTTP", front: "Why match routes with `new URL(req.url, 'http://localhost').pathname` instead of `req.url`?", back: "`req.url` includes the query string (e.g. `/users?limit=5`), whereas `url.pathname` strips it (`/users`)." },
  { id: "fc-15", unitId: "unit-5", tag: "Idempotency", front: "Which HTTP methods are idempotent, and what does idempotency mean?", back: "GET, PUT, DELETE are idempotent: repeating the request has the same effect on server state as running it once. POST is NOT idempotent." },

  // Unit 6
  { id: "fc-16", unitId: "unit-6", tag: "Express Params", front: "For `app.get('/users/:id', ...)` with `GET /users/12?active=true`, where are `12` and `true` stored?", back: "`req.params.id === '12'` and `req.query.active === 'true'` (both are strings)." },
  { id: "fc-17", unitId: "unit-6", tag: "Middleware", front: "How does Express recognize an error-handling middleware?", back: "By its 4-parameter signature: `(err, req, res, next)`, registered after all routes." },
  { id: "fc-18", unitId: "unit-6", tag: "Routing Order", front: "Why must `/users/search` be registered BEFORE `/users/:id`?", back: "Express matches routes top-to-bottom; otherwise `/users/:id` captures `'search'` as `req.params.id`." },

  // Unit 7
  { id: "fc-19", unitId: "unit-7", tag: "REST", front: "How should REST endpoints be named?", back: "Use plural resource nouns (`/students`, `/students/:id`) with HTTP methods (GET, POST, PUT/PATCH, DELETE) rather than verb URLs like `/getAllStudents`." },
  { id: "fc-20", unitId: "unit-7", tag: "MVC", front: "What are the responsibilities of Model, View, Controller, and Routes in Express MVC?", back: "Model = DB queries; View = presentation/JSON; Controller = handles req/res & calls Model; Routes = maps HTTP method + URL to Controller." },
  { id: "fc-21", unitId: "unit-7", tag: "Static Files", front: "`express.static()` vs `res.sendFile()`?", back: "`express.static()` serves an entire directory of files; `res.sendFile()` sends one specific file (needs an absolute path or `{ root }`)." },

  // Unit 8
  { id: "fc-22", unitId: "unit-8", tag: "PostgreSQL", front: "Why use a `pg` `Pool` instead of opening a new `Client` per request?", back: "A `Pool` reuses open DB connections across requests, avoiding TCP/auth handshake overhead and connection exhaustion." },
  { id: "fc-23", unitId: "unit-8", tag: "Prisma", front: "Which Prisma methods REQUIRE a unique selector (`@id` or `@unique`) in `where`?", back: "`findUnique`, `update`, `delete`, and `upsert`." },
  { id: "fc-24", unitId: "unit-8", tag: "Prisma", front: "What does `prisma.user.createMany()` return?", back: "A count object `{ count: N }`, NOT the array of created records." },

  // Unit 9
  { id: "fc-25", unitId: "unit-9", tag: "Relation Filters", front: "Prisma `some` vs `every` vs `none`?", back: "`some`: at least 1 child matches. `every`: ALL children match (vacuously true if 0 children!). `none`: 0 children match." },
  { id: "fc-26", unitId: "unit-9", tag: "select vs include", front: "Can `select` and `include` be used at the same level in Prisma?", back: "No! They are mutually exclusive at the same level, but you CAN nest `select` inside `include`." },
  { id: "fc-27", unitId: "unit-9", tag: "Pagination", front: "What are `skip` and `take` for page `p` with `limit` items per page?", back: "`skip: (p - 1) * limit`, `take: limit`, always paired with `orderBy` for deterministic order." },

  // Unit 10
  { id: "fc-28", unitId: "unit-10", tag: "bcrypt", front: "Why use `bcrypt.compare(plain, hash)` instead of hashing again and comparing strings?", back: "Every `bcrypt.hash()` generates a new random salt, so hashing the same password twice produces different strings." },
  { id: "fc-29", unitId: "unit-10", tag: "Cookies", front: "What do `httpOnly`, `secure`, and `sameSite` cookie flags do?", back: "`httpOnly`: blocks JS `document.cookie` (XSS protection); `secure`: HTTPS only; `sameSite`: controls cross-site sending (CSRF defense)." },
  { id: "fc-30", unitId: "unit-10", tag: "Sessions", front: "How does session-based auth work across HTTP requests?", back: "Server stores session data (`req.session.userId`) and sends a session ID cookie; browser sends that cookie back on subsequent requests." },

  // Unit 11
  { id: "fc-31", unitId: "unit-11", tag: "JWT", front: "What are the 3 parts of a JWT, and is the payload encrypted?", back: "`Header.Payload.Signature`. Header and Payload are Base64URL-ENCODED, NOT encrypted—never store secrets/passwords in a JWT!" },
  { id: "fc-32", unitId: "unit-11", tag: "Sessions vs JWT", front: "Main advantage of Sessions over stateless JWTs?", back: "Sessions can be centrally and immediately invalidated (revoked) on logout, whereas JWTs stay valid until `exp` unless a blocklist is added." },
  { id: "fc-33", unitId: "unit-11", tag: "Tokens", front: "Access Token vs Refresh Token?", back: "Access token is short-lived and sent in `Authorization: Bearer` to resource APIs. Refresh token is sent ONLY to `/token` to mint a new access token." },

  // Unit 12
  { id: "fc-34", unitId: "unit-12", tag: "Status Codes", front: "401 Unauthorized vs 403 Forbidden?", back: "401 = Unauthenticated (missing/invalid credentials/token). 403 = Forbidden (authenticated, but lacks role/permission)." },
  { id: "fc-35", unitId: "unit-12", tag: "RBAC vs ABAC", front: "How does RBAC differ from ABAC?", back: "RBAC grants permissions by static role (`admin`, `student`). ABAC evaluates attributes of user, resource, and context (e.g. matching `department`)." },
  { id: "fc-36", unitId: "unit-12", tag: "Security", front: "In `app.delete('/users/:id', auth, allowRoles('admin'), deleteUser)`, why must `auth` come first?", back: "`auth` verifies the token and populates `req.user`, which `allowRoles` needs to check `req.user.role`." },

  // Unit 13
  { id: "fc-37", unitId: "unit-13", tag: "OAuth 2.0", front: "What are the 4 roles in OAuth 2.0?", back: "Resource Owner (user), Client (app), Authorization Server (issues tokens), Resource Server (protected API)." },
  { id: "fc-38", unitId: "unit-13", tag: "OIDC", front: "What does OpenID Connect (OIDC) add on top of OAuth 2.0?", back: "An identity/authentication layer (`scope=openid`) that returns an **ID token** containing user identity claims (`sub`, `iss`, `aud`, `exp`)." },
  { id: "fc-39", unitId: "unit-13", tag: "CSRF vs XSS", front: "Difference between CSRF and XSS?", back: "CSRF tricks a browser into making unwanted authenticated requests (defend with `SameSite`/CSRF tokens). XSS injects executable scripts (defend with `textContent`/CSP)." },

  // Unit 14
  { id: "fc-40", unitId: "unit-14", tag: "WebSocket", front: "Polling vs Long Polling vs WebSocket?", back: "Polling: fixed-interval HTTP requests. Long Polling: server holds request until data/timeout. WebSocket: persistent full-duplex connection (`101 Switching Protocols`)." },
  { id: "fc-41", unitId: "unit-14", tag: "Socket.IO", front: "`socket.emit` vs `io.emit` vs `socket.broadcast.emit`?", back: "`socket.emit`: only that socket. `io.emit`: ALL sockets including sender. `socket.broadcast.emit`: all OTHER sockets excluding sender." },
  { id: "fc-42", unitId: "unit-14", tag: "Socket.IO", front: "Rooms vs Namespaces in Socket.IO?", back: "Rooms (`socket.join('secA')`) dynamically group sockets within a namespace. Namespaces (`io.of('/admin')`) are separate channels with their own handlers/middleware." }
];
