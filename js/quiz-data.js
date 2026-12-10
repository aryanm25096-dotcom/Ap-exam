// ByteCat AP — 56 Exam-Ready Quiz & Mock Exam Questions (4 per unit across 14 units)

window.AP_QUIZZES = [
  // UNIT 1: Backend & Node.js Fundamentals
  {
    id: "q1-1", unitId: "unit-1", difficulty: "Easy", topic: "Node.js Architecture",
    question: "What will be the output order of the following Node.js code?",
    code: `console.log("A");\nsetTimeout(() => console.log("B"), 0);\nPromise.resolve().then(() => console.log("C"));\nconsole.log("D");`,
    options: ["A, B, C, D", "A, D, B, C", "A, D, C, B", "A, C, D, B"],
    correctIndex: 2,
    explanation: "Synchronous logs (A, D) run first on the call stack. Microtasks (Promise .then -> C) run before macrotasks (setTimeout -> B)."
  },
  {
    id: "q1-2", unitId: "unit-1", difficulty: "Easy", topic: "Client/Server Architecture",
    question: "Why must authorization and input validation always be performed on the backend even if the frontend already validates forms?",
    options: [
      "Browsers cannot run JavaScript validation",
      "Clients can be bypassed or spoofed using curl, Postman, or DevTools",
      "Backend servers are faster at rendering HTML",
      "HTTP does not support client-side scripts"
    ],
    correctIndex: 1,
    explanation: "Anyone can send raw HTTP requests directly to your server bypassing the browser UI, so the backend must never trust client-supplied data or permissions."
  },
  {
    id: "q1-3", unitId: "unit-1", difficulty: "Medium", topic: "Why Node.js",
    question: "Which statement best describes how Node.js handles concurrent I/O requests?",
    options: [
      "It spawns a new OS thread for every incoming HTTP request",
      "It uses a single-threaded Event Loop with non-blocking I/O via libuv",
      "It blocks the main thread until each database query finishes",
      "It compiles JavaScript into Python bytecode"
    ],
    correctIndex: 1,
    explanation: "Node.js uses Chrome's V8 engine and libuv's event loop to handle I/O asynchronously without creating a thread per connection."
  },
  {
    id: "q1-4", unitId: "unit-1", difficulty: "Hard", topic: "Event Loop Blocking",
    question: "In an Express server, one route calls `fs.readFileSync('huge.json')` (500MB). What happens to other users sending requests at the same time?",
    options: [
      "Other users are unaffected because Express creates a worker per route",
      "The main Event Loop is blocked until the 500MB file finishes reading",
      "Node.js automatically converts readFileSync into a Promise",
      "Only POST requests are delayed; GET requests run immediately"
    ],
    correctIndex: 1,
    explanation: "Synchronous functions block the single main JavaScript thread, delaying all other incoming requests until the operation completes."
  },

  // UNIT 2: Node.js Modules & Core APIs
  {
    id: "q2-1", unitId: "unit-2", difficulty: "Medium", topic: "CommonJS Exports",
    question: "What happens if a CommonJS file writes `exports = { add };` instead of `module.exports = { add };`?",
    code: `// math.js\nfunction add(a, b) { return a + b; }\nexports = { add };`,
    options: [
      "It exports { add } normally",
      "It throws a SyntaxError at runtime",
      "require('./math') returns an empty object {} because exports reference was broken",
      "It converts the file to an ES Module"
    ],
    correctIndex: 2,
    explanation: "require() returns module.exports. `exports` is only an initial alias to module.exports—reassigning `exports = ...` breaks the alias without modifying module.exports."
  },
  {
    id: "q2-2", unitId: "unit-2", difficulty: "Easy", topic: "ES Modules vs CommonJS",
    question: "Which globals are available in CommonJS by default, but NOT in ES Modules (.mjs / type: 'module')?",
    options: [
      "console and setTimeout",
      "__dirname and __filename",
      "process and Buffer",
      "JSON and URL"
    ],
    correctIndex: 1,
    explanation: "CommonJS wraps modules with __dirname and __filename; ES Modules do not provide these globals directly (use import.meta.url instead)."
  },
  {
    id: "q2-3", unitId: "unit-2", difficulty: "Medium", topic: "process.argv",
    question: "If you run `node app.js Rahul 20`, what does `process.argv.slice(2)` return?",
    options: [
      "['node', 'app.js']",
      "['app.js', 'Rahul', '20']",
      "['Rahul', '20']",
      "['Rahul', 20]"
    ],
    correctIndex: 2,
    explanation: "process.argv[0] is the Node executable path and argv[1] is the script path. All CLI arguments are strings starting at index 2."
  },
  {
    id: "q2-4", unitId: "unit-2", difficulty: "Medium", topic: "fs/promises",
    question: "What will `a.txt` contain after `save()` finishes?",
    code: `const fsp = require("node:fs/promises");\nasync function save() {\n  await fsp.writeFile("a.txt", "A");\n  await fsp.appendFile("a.txt", "B");\n}`,
    options: ["B", "AB", "BA", "A\\nB"],
    correctIndex: 1,
    explanation: "Because both operations are awaited sequentially, writeFile writes 'A' and then appendFile adds 'B', resulting in 'AB'."
  },

  // UNIT 3: EventEmitter & Streams
  {
    id: "q3-1", unitId: "unit-3", difficulty: "Medium", topic: "EventEmitter Execution",
    question: "What does the following code print to the console?",
    code: `const EventEmitter = require("events");\nconst emitter = new EventEmitter();\nemitter.on("test", () => console.log("B"));\nconsole.log("A");\nemitter.emit("test");\nconsole.log("C");`,
    options: ["A, C, B", "B, A, C", "A, B, C", "A, C (B is skipped)"],
    correctIndex: 2,
    explanation: "EventEmitter invokes registered listeners synchronously in registration order by default, so emit('test') runs 'B' before 'C' logs."
  },
  {
    id: "q3-2", unitId: "unit-3", difficulty: "Easy", topic: "on vs once",
    question: "What is the output of calling `emitter.emit('ready')` twice when registered with `emitter.once('ready', fn)`?",
    options: [
      "fn runs twice",
      "fn runs only on the first emit and is automatically removed",
      "The second emit throws an error",
      "fn runs asynchronously after both emits"
    ],
    correctIndex: 1,
    explanation: "`.once()` registers a one-time listener that removes itself after the first time the event is emitted."
  },
  {
    id: "q3-3", unitId: "unit-3", difficulty: "Medium", topic: "Streams",
    question: "Which stream type can BOTH read and write data (for example, a TCP socket)?",
    options: ["Readable", "Writable", "Duplex", "Buffered"],
    correctIndex: 2,
    explanation: "A Duplex stream implements both Readable and Writable interfaces (e.g., net.Socket)."
  },
  {
    id: "q3-4", unitId: "unit-3", difficulty: "Hard", topic: "pipe() & Backpressure",
    question: "Why is `fs.createReadStream('in.txt').pipe(fs.createWriteStream('out.txt'))` preferred over `readFile` + `writeFile` for large files?",
    options: [
      "pipe() compresses the file automatically",
      "pipe() streams chunks incrementally and manages backpressure without loading the whole file into RAM",
      "pipe() runs on a separate GPU thread",
      "readFile cannot read binary files"
    ],
    correctIndex: 1,
    explanation: "Streams process data chunk-by-chunk with low memory usage, and `.pipe()` automatically pauses reading if the writable destination is slower (backpressure)."
  },

  // UNIT 4: HTTP & Web Servers
  {
    id: "q4-1", unitId: "unit-4", difficulty: "Easy", topic: "Status Codes",
    question: "A client sends valid JSON to `POST /users`, and the server successfully creates a new user record. Which HTTP status code is most appropriate?",
    options: ["200 OK", "201 Created", "204 No Content", "304 Not Modified"],
    correctIndex: 1,
    explanation: "201 Created specifically indicates that a new resource was created as a result of the request."
  },
  {
    id: "q4-2", unitId: "unit-4", difficulty: "Easy", topic: "HTTP Headers",
    question: "What is the difference between `Content-Type` and `Accept` headers?",
    options: [
      "Content-Type sets cookies; Accept reads cookies",
      "Content-Type identifies the body format being sent; Accept states the preferred response format",
      "They are identical aliases",
      "Accept is only used in responses"
    ],
    correctIndex: 1,
    explanation: "Content-Type describes the media type of the current message body; Accept is used by the client for content negotiation."
  },
  {
    id: "q4-3", unitId: "unit-4", difficulty: "Medium", topic: "JSON Serialization",
    question: "What happens if `JSON.parse('{name: Asha}')` is called without quotes around keys/strings?",
    options: [
      "It returns { name: 'Asha' }",
      "It returns null",
      "It throws a SyntaxError because JSON requires double-quoted keys and strings",
      "It converts it to a Buffer"
    ],
    correctIndex: 2,
    explanation: "JSON is strict text format requiring double quotes on keys and string values. Invalid JSON causes JSON.parse to throw."
  },
  {
    id: "q4-4", unitId: "unit-4", difficulty: "Medium", topic: "Node http module",
    question: "In Node's `http.createServer((req, res) => ...)`, why must `res.setHeader(...)` be called BEFORE `res.end(...)`?",
    options: [
      "res.end() automatically deletes all headers",
      "Once the response body/end is sent, HTTP headers are already flushed and cannot be modified",
      "setHeader() is asynchronous",
      "Node only allows headers on GET requests"
    ],
    correctIndex: 1,
    explanation: "HTTP headers precede the body on the wire; setting headers after sending body data causes an ERR_HTTP_HEADERS_SENT error."
  },

  // UNIT 5: Routing & HTTP Concepts
  {
    id: "q5-1", unitId: "unit-5", difficulty: "Medium", topic: "URL Components",
    question: "Given `https://example.com:443/users/12?sort=asc#details`, which part is NEVER sent by the browser to the server?",
    options: [
      "Port (:443)",
      "Path (/users/12)",
      "Query (?sort=asc)",
      "Fragment (#details)"
    ],
    correctIndex: 3,
    explanation: "The URL fragment (#details) is handled exclusively client-side by the browser and is not transmitted in the HTTP request."
  },
  {
    id: "q5-2", unitId: "unit-5", difficulty: "Medium", topic: "Native Routing",
    question: "Why should native Node HTTP routing check `url.pathname` (from `new URL(req.url, ...)`) instead of `req.url === '/users'`?",
    options: [
      "req.url does not include the leading slash",
      "req.url includes query parameters like '/users?limit=5', which would fail exact equality",
      "url.pathname automatically parses JSON",
      "req.url is always undefined"
    ],
    correctIndex: 1,
    explanation: "url.pathname strips the query string, so `/users?limit=5` still matches `/users`."
  },
  {
    id: "q5-3", unitId: "unit-5", difficulty: "Medium", topic: "Idempotency",
    question: "Which set of HTTP methods is idempotent by HTTP semantics?",
    options: [
      "POST, PUT, PATCH",
      "GET, PUT, DELETE",
      "POST, DELETE, CONNECT",
      "GET, POST, PATCH"
    ],
    correctIndex: 1,
    explanation: "Repeating GET, PUT, or DELETE has the same intended effect on server state as executing it once. POST creates new resources each time."
  },
  {
    id: "q5-4", unitId: "unit-5", difficulty: "Hard", topic: "Idempotency Semantics",
    question: "The first `DELETE /users/1` returns `204 No Content`, and repeating `DELETE /users/1` returns `404 Not Found`. Is DELETE still idempotent?",
    options: [
      "No, because the status code changed",
      "Yes, because idempotency is about server state (user 1 remains deleted), not identical response codes",
      "Only if the server returns 200 both times",
      "Only when using Express"
    ],
    correctIndex: 1,
    explanation: "Idempotency means the resulting server state is the same after 1 or N identical requests, even if the response status differs."
  },

  // UNIT 6: Express.js & Middleware
  {
    id: "q6-1", unitId: "unit-6", difficulty: "Easy", topic: "req.params vs req.query",
    question: "For route `app.get('/users/:id', ...)` receiving `GET /users/42?active=true`, what are `req.params.id` and `req.query.active`?",
    options: [
      "42 (number) and true (boolean)",
      "'42' (string) and 'true' (string)",
      "undefined and 'true'",
      "'42' and undefined"
    ],
    correctIndex: 1,
    explanation: "Both route parameters and query parameters are parsed as strings by Express."
  },
  {
    id: "q6-2", unitId: "unit-6", difficulty: "Medium", topic: "Route Ordering",
    question: "In Express, what happens if `app.get('/users/:id', ...)` is registered BEFORE `app.get('/users/search', ...)` and a client requests `GET /users/search`?",
    options: [
      "Express matches /users/search because it is more specific",
      "/users/:id matches first with req.params.id = 'search'",
      "Express throws a duplicate route error",
      "Express returns 404"
    ],
    correctIndex: 1,
    explanation: "Express matches routes in registration order. Specific static routes like `/users/search` must be registered before parameterized routes like `/users/:id`."
  },
  {
    id: "q6-3", unitId: "unit-6", difficulty: "Medium", topic: "Middleware Chaining",
    question: "What happens if an Express middleware function finishes its work without calling `next()` AND without calling `res.send()` / `res.json()` / `res.end()`?",
    options: [
      "Express automatically calls next() after 10ms",
      "The client receives a 204 No Content",
      "The request hangs in a pending state until it times out",
      "Express jumps to error-handling middleware"
    ],
    correctIndex: 2,
    explanation: "Every middleware must either end the response cycle or call `next()` to pass control."
  },
  {
    id: "q6-4", unitId: "unit-6", difficulty: "Medium", topic: "Error Middleware",
    question: "What signature MUST an Express error-handling middleware have?",
    options: [
      "(req, res, err)",
      "(err, req, res)",
      "(err, req, res, next)",
      "(req, res, next, err)"
    ],
    correctIndex: 2,
    explanation: "Express identifies error-handling middleware specifically by having 4 parameters: `(err, req, res, next)`."
  },

  // UNIT 7: REST APIs, Static Files & MVC
  {
    id: "q7-1", unitId: "unit-7", difficulty: "Easy", topic: "REST Principles",
    question: "Which endpoint design best follows RESTful resource-based URL conventions?",
    options: [
      "GET /getAllStudents",
      "POST /createStudent",
      "DELETE /students/10",
      "GET /deleteStudent?id=10"
    ],
    correctIndex: 2,
    explanation: "REST uses plural resource nouns (`/students/:id`) combined with standard HTTP methods (`DELETE`), avoiding action verbs in URLs."
  },
  {
    id: "q7-2", unitId: "unit-7", difficulty: "Medium", topic: "Express Router",
    question: "If `userRouter` defines `router.get('/:id', ...)` and `app.js` mounts `app.use('/api/v1/students', userRouter)`, which URL triggers that handler?",
    options: [
      "GET /12",
      "GET /students/12",
      "GET /api/v1/students/12",
      "POST /api/v1/students/12"
    ],
    correctIndex: 2,
    explanation: "The mount prefix `/api/v1/students` combines with the router path `/:id`."
  },
  {
    id: "q7-3", unitId: "unit-7", difficulty: "Easy", topic: "MVC Architecture",
    question: "In an Express MVC architecture, where should Prisma database queries live?",
    options: ["Routes", "Controller", "Model", "Static public folder"],
    correctIndex: 2,
    explanation: "Models manage data and database queries; Controllers coordinate req/res and call Models; Routes map URLs to Controllers."
  },
  {
    id: "q7-4", unitId: "unit-7", difficulty: "Medium", topic: "Static Files",
    question: "What is the key difference between `express.static('public')` and `res.sendFile(...)`?",
    options: [
      "express.static serves an entire directory of assets; res.sendFile sends one specific file (and requires an absolute path or root)",
      "res.sendFile only works for JSON files",
      "express.static requires a database",
      "There is no difference"
    ],
    correctIndex: 0,
    explanation: "express.static exposes a whole directory, whereas res.sendFile transmits a single file by path."
  },

  // UNIT 8: Databases, PostgreSQL & Prisma Basics
  {
    id: "q8-1", unitId: "unit-8", difficulty: "Easy", topic: "Connection Pooling",
    question: "Why do production Node.js apps use a PostgreSQL connection `Pool` instead of creating a new `Client` for every HTTP request?",
    options: [
      "A Pool skips SQL syntax checking",
      "A Pool reuses open connections across requests, reducing handshake overhead and resource exhaustion",
      "Single connections cannot run SELECT queries",
      "Pools automatically encrypt passwords with bcrypt"
    ],
    correctIndex: 1,
    explanation: "Opening a new TCP/DB connection per request is slow and exhausts DB limits; pooling borrows and returns reusable connections."
  },
  {
    id: "q8-2", unitId: "unit-8", difficulty: "Medium", topic: "Prisma Unique Selectors",
    question: "Given `age Int?` (not `@unique`), what happens when you run `await prisma.user.findUnique({ where: { age: 20 } })`?",
    options: [
      "It returns the first user aged 20",
      "It returns an array of users aged 20",
      "It fails validation because `findUnique` requires a `@id` or `@unique` field",
      "It returns null"
    ],
    correctIndex: 2,
    explanation: "findUnique only accepts unique fields (like id or email). Use `findFirst` or `findMany` when filtering by non-unique fields like age."
  },
  {
    id: "q8-3", unitId: "unit-8", difficulty: "Medium", topic: "Prisma createMany",
    question: "What does `await prisma.user.createMany({ data: [user1, user2] })` return?",
    options: [
      "An array of the 2 created user objects",
      "{ count: 2 }",
      "true",
      "The ID of the last user"
    ],
    correctIndex: 1,
    explanation: "Standard `createMany` returns a batch payload object `{ count: N }` rather than the created records."
  },
  {
    id: "q8-4", unitId: "unit-8", difficulty: "Easy", topic: "Migrations & Seeding",
    question: "Why should a Prisma seed script (`npx prisma db seed`) use `upsert` instead of `create`?",
    options: [
      "create cannot insert into PostgreSQL",
      "upsert prevents duplicate unique-key errors when the seed script is run multiple times",
      "upsert automatically runs migrations",
      "upsert is faster than createMany"
    ],
    correctIndex: 1,
    explanation: "Using upsert makes seeding idempotent—re-running it won't crash on existing unique emails/IDs."
  },

  // UNIT 9: Prisma Relations, Filtering & Pagination
  {
    id: "q9-1", unitId: "unit-9", difficulty: "Medium", topic: "Prisma Relation Filters",
    question: "Which Prisma query returns users who have **at least one** published post?",
    code: `await prisma.user.findMany({\n  where: { posts: { /* ? */: { published: true } } }\n});`,
    options: ["every", "some", "none", "include"],
    correctIndex: 1,
    explanation: "`some` matches parent records where at least one related child record satisfies the condition."
  },
  {
    id: "q9-2", unitId: "unit-9", difficulty: "Hard", topic: "Vacuous Truth (every)",
    question: "Neha has 0 posts. Asha has 1 published and 1 unpublished post. Rahul has 2 published posts. Who is returned by `prisma.user.findMany({ where: { posts: { every: { published: true } } } })`?",
    options: [
      "Rahul only",
      "Rahul and Asha",
      "Rahul and Neha",
      "Asha, Rahul, and Neha"
    ],
    correctIndex: 2,
    explanation: "`every` is vacuously true when a user has 0 posts (no post violates the condition), so both Rahul and Neha are returned!"
  },
  {
    id: "q9-3", unitId: "unit-9", difficulty: "Medium", topic: "select vs include",
    question: "Which rule is TRUE about `select` and `include` in Prisma?",
    options: [
      "You can use both `select` and `include` at the top level of the same query",
      "You cannot use `select` and `include` at the same level, but you CAN nest `select` inside `include`",
      "`select` filters which rows are returned",
      "`include` deletes unrelated records"
    ],
    correctIndex: 1,
    explanation: "Top-level `select` and `include` are mutually exclusive, but nesting `select` inside `include: { posts: { select: { title: true } } }` is valid."
  },
  {
    id: "q9-4", unitId: "unit-9", difficulty: "Medium", topic: "Offset Pagination",
    question: "To fetch **page 3** with **5 items per page** using Prisma, what should `skip` and `take` be?",
    options: [
      "skip: 3, take: 5",
      "skip: 15, take: 5",
      "skip: 10, take: 5",
      "skip: 5, take: 10"
    ],
    correctIndex: 2,
    explanation: "Offset pagination formula: `skip = (page - 1) * limit = (3 - 1) * 5 = 10`, and `take = 5`."
  },

  // UNIT 10: Authentication & Session-Based Auth
  {
    id: "q10-1", unitId: "unit-10", difficulty: "Easy", topic: "Authentication Factors",
    question: "Which of the following represents a 'Something you have' (possession) authentication factor?",
    options: [
      "A strong password",
      "A hardware security key or OTP on your phone",
      "A fingerprint scan",
      "A user's email address"
    ],
    correctIndex: 1,
    explanation: "Knowledge = password/PIN; Possession = phone/hardware key; Inherence = biometrics (fingerprint/face)."
  },
  {
    id: "q10-2", unitId: "unit-10", difficulty: "Medium", topic: "bcrypt Hashing",
    question: "Why does hashing the login password again with `bcrypt.hash(input, 10)` and comparing strings with `===` FAIL?",
    options: [
      "bcrypt is only for usernames",
      "bcrypt generates a new random salt each time, producing a different hash string",
      "bcrypt hashes expire after 5 seconds",
      "=== does not work on strings in Node.js"
    ],
    correctIndex: 1,
    explanation: "Each `bcrypt.hash` call uses a fresh random salt embedded in the output. Always use `bcrypt.compare(plain, storedHash)`."
  },
  {
    id: "q10-3", unitId: "unit-10", difficulty: "Medium", topic: "Cookie Flags",
    question: "What does setting `httpOnly: true` on a session cookie protect against?",
    options: [
      "It stops the browser from sending the cookie to the server",
      "It prevents client-side JavaScript (`document.cookie`) from reading the cookie (mitigating XSS cookie theft)",
      "It completely prevents CSRF attacks",
      "It encrypts the entire HTTP body"
    ],
    correctIndex: 1,
    explanation: "`httpOnly` hides the cookie from `document.cookie`, though the browser still attaches it to matching HTTP requests (so CSRF defenses like `sameSite` are still needed)."
  },
  {
    id: "q10-4", unitId: "unit-10", difficulty: "Medium", topic: "Session Invalidation",
    question: "Browsers A and B share the same valid `connect.sid` session cookie. Browser A logs out and the server calls `req.session.destroy()`. What happens when Browser B makes a request?",
    options: [
      "Browser B stays logged in because it still has the cookie",
      "Browser B is rejected (401) because the server-side session was destroyed",
      "The server automatically creates a new admin session for Browser B",
      "Nothing, cookies cannot be invalidated from the server"
    ],
    correctIndex: 1,
    explanation: "Because session state lives on the server, destroying the session invalidates that session ID for every client holding it."
  },

  // UNIT 11: Token-Based Auth & JWT
  {
    id: "q11-1", unitId: "unit-11", difficulty: "Easy", topic: "JWT Structure",
    question: "What are the three dot-separated parts of a signed JWT (`xxx.yyy.zzz`)?",
    options: [
      "Username.Password.Salt",
      "Header.Payload.Signature",
      "Key.IV.Ciphertext",
      "Method.Path.Token"
    ],
    correctIndex: 1,
    explanation: "A JWT consists of Base64URL-encoded Header, Base64URL-encoded Payload (claims), and cryptographic Signature."
  },
  {
    id: "q11-2", unitId: "unit-11", difficulty: "Medium", topic: "JWT Security",
    question: "Why should you NEVER store a user's password or secret API key inside a JWT payload?",
    options: [
      "JWT payloads only accept numbers",
      "JWT Header and Payload are Base64URL-encoded, NOT encrypted—anyone can decode them",
      "jwt.sign() removes strings from payloads",
      "Browsers reject JWTs larger than 10 bytes"
    ],
    correctIndex: 1,
    explanation: "Anyone with the token can Base64-decode the payload. The signature ensures integrity (tamper detection), not confidentiality."
  },
  {
    id: "q11-3", unitId: "unit-11", difficulty: "Medium", topic: "Sessions vs JWT",
    question: "Which is a key trade-off of stateless JWTs compared to server-side sessions?",
    options: [
      "JWTs cannot carry user roles",
      "A valid JWT remains valid until its `exp` time unless you add an extra revocation/blocklist mechanism",
      "JWTs require a Redis lookup on every single check by definition",
      "JWTs only work over WebSockets"
    ],
    correctIndex: 1,
    explanation: "Because JWTs are self-contained and stateless, you can't immediately revoke one before expiry without a blocklist or short expiry + refresh token rotation."
  },
  {
    id: "q11-4", unitId: "unit-11", difficulty: "Hard", topic: "Refresh Tokens",
    question: "Where should a client send a `refresh_token`?",
    options: [
      "In the Authorization header of every `GET /posts` request",
      "Only to the authorization server's token endpoint (`grant_type=refresh_token`) to obtain a new access token",
      "In the URL query string of public pages",
      "Inside `innerHTML` for display"
    ],
    correctIndex: 1,
    explanation: "Refresh tokens are high-privilege credentials meant only for the token endpoint to mint new short-lived access tokens."
  },

  // UNIT 12: Authorization (RBAC)
  {
    id: "q12-1", unitId: "unit-12", difficulty: "Easy", topic: "401 vs 403",
    question: "A student logs in with a valid JWT (`role: 'student'`) and sends `DELETE /users/5`, which requires `allowRoles('admin')`. Which status code should be returned?",
    options: ["400 Bad Request", "401 Unauthorized", "403 Forbidden", "404 Not Found"],
    correctIndex: 2,
    explanation: "401 means missing/invalid authentication; 403 Forbidden means the user IS authenticated, but lacks permission."
  },
  {
    id: "q12-2", unitId: "unit-12", difficulty: "Medium", topic: "Middleware Order",
    question: "What is the correct middleware order for a protected RBAC route?",
    code: `app.delete("/users/:id", /* order? */, deleteUser);`,
    options: [
      "allowRoles('admin'), auth",
      "auth, allowRoles('admin')",
      "deleteUser, auth",
      "allowRoles('admin') only"
    ],
    correctIndex: 1,
    explanation: "`auth` must run first to verify the token and populate `req.user`, then `allowRoles` checks `req.user.role`."
  },
  {
    id: "q12-3", unitId: "unit-12", difficulty: "Medium", topic: "RBAC vs ABAC",
    question: "A rule states: 'A faculty member can read exam papers ONLY if `req.user.department === req.document.department`.' Which model is this?",
    options: [
      "Basic Authentication",
      "Role-Based Access Control (RBAC) only",
      "Attribute-Based Access Control (ABAC)",
      "OAuth Implicit Flow"
    ],
    correctIndex: 2,
    explanation: "ABAC evaluates attributes of the user, resource, and context (e.g., department, ownership) rather than just a static role."
  },
  {
    id: "q12-4", unitId: "unit-12", difficulty: "Hard", topic: "Trusted Data",
    question: "Why is checking `if (req.body.role === 'admin')` a critical security vulnerability?",
    options: [
      "express.json() deletes req.body.role",
      "An attacker can send `{ \"role\": \"admin\" }` in the request body; roles must come from verified `req.user` or server DB",
      "req.body is only available on GET requests",
      "It causes a 500 error in Express"
    ],
    correctIndex: 1,
    explanation: "Never trust client-supplied authorization claims in req.body; use the server-verified identity from `req.user`."
  },

  // UNIT 13: OAuth 2.0 & Security
  {
    id: "q13-1", unitId: "unit-13", difficulty: "Medium", topic: "OAuth 2.0 Flow",
    question: "After the user consents at Google, Google redirects to `/auth/google/callback?code=abc123&state=xyz`. Can the backend immediately use `code=abc123` as `Authorization: Bearer abc123`?",
    options: [
      "Yes, code is the access token",
      "No, the backend must validate `state` and exchange `code` at the token endpoint for an `access_token`",
      "Yes, if HTTPS is enabled",
      "Only if `scope=admin`"
    ],
    correctIndex: 1,
    explanation: "The authorization code is a short-lived intermediate code; it must be exchanged server-side at the token endpoint (with `code_verifier` if PKCE is used)."
  },
  {
    id: "q13-2", unitId: "unit-13", difficulty: "Medium", topic: "OAuth vs OIDC",
    question: "Which token is specifically added by OpenID Connect (OIDC) (`scope=openid`) to tell the client application who the authenticated user is?",
    options: ["Refresh token", "Authorization code", "ID token", "CSRF token"],
    correctIndex: 2,
    explanation: "OAuth 2.0 grants resource access (Access token); OIDC adds an identity layer returning an ID token with claims like `sub`, `iss`, `aud`, `exp`."
  },
  {
    id: "q13-3", unitId: "unit-13", difficulty: "Easy", topic: "Rate Limiting & Helmet",
    question: "Which HTTP status code does `express-rate-limit` normally return when a client exceeds the request limit?",
    options: ["401 Unauthorized", "403 Forbidden", "429 Too Many Requests", "503 Service Unavailable"],
    correctIndex: 2,
    explanation: "429 Too Many Requests indicates the user has sent too many requests in a given amount of time."
  },
  {
    id: "q13-4", unitId: "unit-13", difficulty: "Medium", topic: "XSS vs CSRF",
    question: "How do you safely render a user-provided name in the DOM to prevent Stored/Reflected XSS?",
    options: [
      "element.innerHTML = userProvidedName;",
      "element.textContent = userProvidedName;",
      "Set httpOnly: true on cookies, which blocks all XSS",
      "Use GET instead of POST"
    ],
    correctIndex: 1,
    explanation: "`textContent` treats the value as plain text rather than executable HTML/JS, preventing script injection."
  },

  // UNIT 14: WebSockets & Socket.IO
  {
    id: "q14-1", unitId: "unit-14", difficulty: "Easy", topic: "WebSocket Handshake",
    question: "Which HTTP status code does a server return when accepting a WebSocket upgrade request?",
    options: ["200 OK", "201 Created", "101 Switching Protocols", "302 Found"],
    correctIndex: 2,
    explanation: "The HTTP/1.1 WebSocket handshake completes with `101 Switching Protocols`, upgrading the TCP connection to full-duplex WebSocket."
  },
  {
    id: "q14-2", unitId: "unit-14", difficulty: "Medium", topic: "Socket.IO Broadcasting",
    question: "Clients A, B, and C are connected. Client A emits `'chat'`. If the server runs `socket.broadcast.emit('chat', msg)`, who receives `'chat'`?",
    options: [
      "A, B, and C",
      "B and C only (excluding sender A)",
      "A only",
      "Nobody"
    ],
    correctIndex: 1,
    explanation: "`socket.broadcast.emit()` sends to all other connected clients in the namespace except the sender (`socket`). `io.emit()` sends to all including the sender."
  },
  {
    id: "q14-3", unitId: "unit-14", difficulty: "Hard", topic: "Socket.IO Server Setup",
    question: "Why does calling `app.listen(3000)` instead of `server.listen(3000)` break Socket.IO when using `const server = http.createServer(app); const io = new Server(server);`?",
    options: [
      "app.listen() uses HTTPS instead of HTTP",
      "app.listen() creates a brand-new HTTP server internally that Socket.IO is NOT attached to",
      "Express 4 does not have app.listen()",
      "Socket.IO only runs on port 8080"
    ],
    correctIndex: 1,
    explanation: "Socket.IO is attached to `server`; calling `app.listen()` starts a different HTTP server instance without Socket.IO."
  },
  {
    id: "q14-4", unitId: "unit-14", difficulty: "Medium", topic: "Rooms vs Namespaces",
    question: "What is the difference between `io.to('sectionA').emit(...)` and `socket.to('sectionA').emit(...)`?",
    options: [
      "io.to sends to everyone in sectionA including the sender (if joined); socket.to excludes the sender",
      "socket.to creates a new namespace",
      "io.to sends to all namespaces",
      "There is no difference"
    ],
    correctIndex: 0,
    explanation: "`io.to(room).emit()` broadcasts to all sockets in that room; `socket.to(room).emit()` broadcasts to room members excluding `socket`."
  }
];
