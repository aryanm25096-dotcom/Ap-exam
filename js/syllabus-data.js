// ByteCat AP — Comprehensive, Research-Backed 14-Unit Exam Notes
// Grounded in Node.js, Express, Prisma, Auth/OAuth2, Socket.IO docs + Teacher Revision Guide

window.AP_SYLLABUS = [
  {
    id: "unit-1",
    number: 1,
    title: "Backend & Node.js Fundamentals",
    shortTitle: "Backend & Node.js",
    badgeColor: "pastel-yellow",
    estimatedMinutes: 30,
    examWeight: "High",
    summary: "Master client/server architecture, what a server actually is, why backends exist, and Node.js's V8 + libuv single-threaded Event Loop architecture.",
    subtopics: [
      {
        title: "1.1 Backend vs Frontend & Client/Server Architecture",
        explanation: `In modern web engineering, applications are split into two distinct environments communicating over a network via an **API (Application Programming Interface)**:

• **Frontend (Client)**: Runs on the user's device (browser, mobile app). It renders UI, handles user events, and sends HTTP/WebSocket requests. Because all frontend code is downloaded to the user's machine, **anything in the frontend can be inspected, edited, or bypassed** using DevTools, curl, or Postman.
• **Backend (Server)**: A long-running program on a remote machine (or \`localhost\`) bound to an IP address and TCP port (e.g. \`127.0.0.1:3000\`). It listens in an infinite event loop for incoming connections, executes business logic, enforces authentication & authorization, queries persistent databases, and sends back structured responses (usually JSON).`,
        table: {
          headers: ["Dimension", "Frontend (Client)", "Backend (Server)"],
          rows: [
            ["**Where it runs**", "User's browser / mobile device", "Server machine / cloud container"],
            ["**Primary job**", "UI, state, UX, sending requests", "Business logic, DB, auth, security"],
            ["**Trust level**", "**Untrusted** (can be spoofed)", "**Trusted** (single source of truth)"],
            ["**Secrets**", "NEVER store API keys or DB URLs", "Stores `JWT_SECRET`, `DATABASE_URL` in `process.env`"]
          ]
        },
        code: `// 1. Client initiates HTTP Request:\nGET /api/students/12 HTTP/1.1\nHost: api.college.edu\nAuthorization: Bearer eyJhbGciOiJIUzI1NiIs...\n\n// 2. Backend verifies JWT, queries PostgreSQL, and responds:\nHTTP/1.1 200 OK\nContent-Type: application/json\n\n{ "id": 12, "name": "Asha", "gpa": 9.2 }`,
        pitfall: "Frontend validation (e.g. `required`, `minLength`) is strictly for UX. An attacker can send raw `POST` requests directly to your API, so **every validation and permission check MUST be repeated on the backend**."
      },
      {
        title: "1.2 Why Backend Is Needed & What a Server Actually Is",
        explanation: `A server is **not** magic hardware—it is just a process that calls \`socket.listen(port)\` and stays alive waiting for OS network events. We need a backend for 5 core reasons:

1. **Persistence & Shared State**: Multiple users need to read/write the same database (PostgreSQL) that survives browser refreshes and server restarts.
2. **Security & Secrets**: Database credentials, password-hashing secrets, and third-party API keys must stay off client devices.
3. **Authorization**: Enforcing who can read, edit, or delete resources (RBAC/ABAC).
4. **Data Integrity & Constraints**: Preventing race conditions, duplicate emails, or invalid foreign keys.
5. **External Integrations**: Calling payment gateways, OAuth token endpoints, or sending emails.`,
        pitfall: "If a Node.js script has no active listeners (like `server.listen()` or timers), it executes top-to-bottom and exits immediately. Keeping a server alive requires an active handle on the Event Loop."
      },
      {
        title: "1.3 Why Node.js & Node.js Architecture (V8 + libuv + Event Loop)",
        explanation: `**Node.js** is a JavaScript runtime built on two core pillars:
• **Chrome V8 Engine**: Compiles JavaScript directly into native machine code for fast execution.
• **libuv (C Library)**: Provides the cross-platform **Event Loop** and a **Thread Pool** (default **4 threads**, configurable via \`UV_THREADPOOL_SIZE\`) for operations the OS kernel cannot do asynchronously (like \`fs\` file I/O, \`dns.lookup\`, and \`crypto\`).

**Why Node.js instead of 1-thread-per-request?**
Traditional multi-threaded servers spawn a new OS thread (~1–2 MB RAM each) per connection. When 10,000 clients wait on slow database queries, threads sit idle wasting memory and CPU context-switching. Node.js runs JS on **one main thread** using **non-blocking I/O**: it delegates I/O to the OS/libuv and immediately serves the next request.

**Official Event Loop Execution Order (Exam Favorite!):**
1. **Synchronous Call Stack** runs to completion.
2. **Microtask Queues** drain completely between every phase/callback:
   - First: \`process.nextTick()\` queue (highest priority).
   - Second: **Promise Microtask Queue** (\`.then\`, \`.catch\`, \`await\`).
3. **6 libuv Event Loop Phases**: \`timers\` (\`setTimeout\`/\`setInterval\`) → \`pending callbacks\` → \`idle, prepare\` → \`poll\` (I/O callbacks) → \`check\` (\`setImmediate\`) → \`close callbacks\`.`,
        code: `console.log("1. Sync Start");\nsetTimeout(() => console.log("5. Timer (setTimeout 0)"), 0);\nsetImmediate(() => console.log("6. Check (setImmediate)"));\nPromise.resolve().then(() => console.log("4. Promise Microtask"));\nprocess.nextTick(() => console.log("3. nextTick Microtask"));\nconsole.log("2. Sync End");\n\n// Output:\n// 1. Sync Start -> 2. Sync End -> 3. nextTick -> 4. Promise -> 5/6 (Timer/Immediate)`,
        pitfall: "Because JS executes on **one thread**, CPU-bound loops (e.g. sorting 10M items synchronously) or sync I/O (`fs.readFileSync`) **block the entire Event Loop**, freezing every other connected user!"
      }
    ],
    selfCheck: [
      { q: "What are the two core C/C++ components powering Node.js?", a: "V8 (executes JavaScript) and libuv (provides the Event Loop and 4-thread async I/O worker pool)." },
      { q: "In what order do sync code, process.nextTick, Promises, and setTimeout execute?", a: "Sync code -> process.nextTick() -> Promise microtasks -> Event Loop phases (setTimeout)." }
    ]
  },
  {
    id: "unit-2",
    number: 2,
    title: "Node.js Modules & Core APIs",
    shortTitle: "Modules & Core APIs",
    badgeColor: "pastel-lavender",
    estimatedMinutes: 30,
    examWeight: "High",
    summary: "CommonJS (require, module.exports, exports alias trap), ES Modules (import/export), Built-in vs Custom vs Third-Party modules, process, __dirname, __filename, fs, and path.",
    subtopics: [
      {
        title: "2.1 CommonJS (require, module.exports) & Module Categories",
        explanation: `A **module** is a reusable, isolated file with its own private scope. Node.js supports three module sources:
1. **Built-in (Core) Modules**: Shipped with Node (\`fs\`, \`path\`, \`http\`, \`events\`, \`crypto\`). Imported without paths: \`require("node:fs")\` or \`require("fs")\`.
2. **Custom (Local) Modules**: Your own project files, imported with relative paths: \`require("./math")\` or \`require("../utils/logger")\`.
3. **Third-Party Modules**: Installed via \`npm install express\` into \`node_modules/\`, imported by package name: \`require("express")\`.

**How CommonJS (\`require\`) Works**:
Node wraps each CJS module in \`function(exports, require, module, __filename, __dirname) { ... }\`, executes it **synchronously**, and **caches** \`module.exports\` so subsequent \`require()\` calls return the same object.`,
        code: `// math.js\nfunction add(a, b) { return a + b; }\nmodule.exports = { add }; // CORRECT: updates module.exports\n\n// TRAP! Never reassign exports directly:\n// exports = { add }; // Breaks alias! require("./math") returns {}\n\n// app.js\nconst { add } = require("./math");\nconsole.log(add(2, 3)); // 5`,
        pitfall: "`exports` starts as a reference to `module.exports`. Writing `exports.add = add` works, but `exports = { add }` reassigns the local variable and exports **nothing** (`{}`)."
      },
      {
        title: "2.2 ES Modules (ESM) vs CommonJS",
        explanation: `ES Modules (\`import\` / \`export\`) are the official ECMAScript module standard. Enable ESM in Node by either naming files \`.mjs\` OR adding \`"type": "module"\` to \`package.json\`.`,
        table: {
          headers: ["Feature", "CommonJS (CJS)", "ES Modules (ESM)"],
          rows: [
            ["**Syntax**", "`require()` / `module.exports`", "`import` / `export` / `export default`"],
            ["**Loading**", "Synchronous & dynamic", "Asynchronous & static (tree-shakeable)"],
            ["**File extensions**", "Optional (`./math`)", "**Required** (`./math.js`)"],
            ["**Globals**", "`__dirname`, `__filename` exist", "**Not available** (use `import.meta.url`)"]
          ]
        },
        code: `// math.mjs\nexport const add = (a, b) => a + b;             // Named export\nexport default function mul(a, b) { return a * b; } // Default export\n\n// app.mjs\nimport mul, { add } from "./math.mjs";\nconsole.log(add(3, 4), mul(3, 4)); // 7 12`,
        pitfall: "In ESM, forgetting `.js` on relative imports throws `ERR_MODULE_NOT_FOUND`, and using `__dirname` throws `ReferenceError: __dirname is not defined`."
      },
      {
        title: "2.3 process, __dirname, __filename, fs & path",
        explanation: `• **\`process\` (Global Object)**:
  - \`process.argv\`: CLI arguments array. \`argv[0]\` = node binary path, \`argv[1]\` = script path, \`argv.slice(2)\` = user arguments (always **strings**).
  - \`process.env\`: Environment variables (strings). E.g. \`const port = process.env.PORT || 3000;\`. Keep secrets in \`.env\`, never in source code.
  - \`process.cwd()\`: Directory where the \`node\` command was launched (differs from \`__dirname\`, which is the directory of the current file!).
  - \`process.exit(code)\`: Exits process (\`0\` = success, \`1\` = failure).
• **\`path\` Module**: Safely joins paths across Windows (\`\\\`) and Unix (\`/\`): \`path.join(__dirname, "logs", "app.txt")\`, \`path.resolve("data.txt")\`.
• **\`fs\` Module (Sync vs Callback vs Promises)**:
  - \`writeFile\` **replaces** existing content; \`appendFile\` **preserves** existing content and appends.
  - Always pass \`"utf8"\` to \`readFile\` if you want a string instead of a raw binary \`Buffer\`.`,
        code: `const path = require("path");\nconst fsp = require("node:fs/promises");\n\n// node app.js Rahul 20 -> process.argv.slice(2) === ["Rahul", "20"]\nconst file = path.join(__dirname, "logs", "app.txt");\n\nasync function save() {\n  await fsp.mkdir(path.dirname(file), { recursive: true });\n  await fsp.writeFile(file, "A");\n  await fsp.appendFile(file, "B");\n  console.log(await fsp.readFile(file, "utf8")); // "AB"\n}`,
        pitfall: "Calling async `fs.writeFile` and `fs.appendFile` WITHOUT `await` (fire-and-forget) does NOT guarantee completion order—`appendFile` might run before `writeFile`!"
      }
    ],
    selfCheck: [
      { q: "What is the difference between process.cwd() and __dirname?", a: "process.cwd() is the working directory where `node` was invoked; __dirname is the directory containing the currently executing CommonJS file." },
      { q: "What does fs.readFileSync('a.txt') return if no encoding is passed?", a: "A raw binary Buffer instead of a UTF-8 string." }
    ]
  },
  {
    id: "unit-3",
    number: 3,
    title: "EventEmitter & Streams",
    shortTitle: "Events & Streams",
    badgeColor: "pastel-mint",
    estimatedMinutes: 25,
    examWeight: "Medium",
    summary: "Observer pattern, EventEmitter (on, once, emit, removeListener/off, synchronous order), Stream types, fs.createReadStream(), pipe(), and backpressure.",
    subtopics: [
      {
        title: "3.1 Observer Pattern & EventEmitter",
        explanation: `The **Observer Pattern** decouples an event producer (subject) from event consumers (observers/listeners). Node's \`events\` module provides \`EventEmitter\`:

• \`emitter.on(event, fn)\`: Registers a recurring listener.
• \`emitter.once(event, fn)\`: Runs **only once** for the next matching \`emit\`, then auto-unsubscribes.
• \`emitter.emit(event, ...args)\`: Triggers all listeners for \`event\` and passes \`...args\`.
• \`emitter.removeListener(event, fn)\` (alias \`emitter.off\`): Removes a specific listener (must pass the **exact same function reference**). \`removeAllListeners(event)\` clears all listeners for that event.

**Critical Rule**: \`EventEmitter\` executes listeners **synchronously** in registration order by default! "Event-driven" does NOT mean "asynchronous".`,
        code: `const EventEmitter = require("events");\nconst emitter = new EventEmitter();\n\nemitter.on("test", () => console.log("B"));\nconsole.log("A");\nemitter.emit("test");\nconsole.log("C");\n// Output: A -> B -> C (synchronous!)`,
        pitfall: "Emitting an `'error'` event when NO `'error'` listener is registered causes Node.js to throw an uncaught exception and crash the process."
      },
      {
        title: "3.2 Streams, fs.createReadStream(), pipe() & Backpressure",
        explanation: `Reading a 2 GB file with \`fs.readFile()\` buffers the entire 2 GB in RAM at once. **Streams** process data incrementally in small chunks (default \`highWaterMark\`: 64 KB for file streams).`,
        table: {
          headers: ["Stream Type", "Direction", "Examples"],
          rows: [
            ["**Readable**", "Produces data", "`fs.createReadStream()`, HTTP `req`"],
            ["**Writable**", "Consumes data", "`fs.createWriteStream()`, HTTP `res`"],
            ["**Duplex**", "Both read & write", "TCP `net.Socket`, WebSocket"],
            ["**Transform**", "Modifies data in transit", "`zlib.createGzip()`, crypto cipher"]
          ]
        },
        explanation2: "",
        code: `const fs = require("fs");\nconst { pipeline } = require("node:stream/promises");\n\nconst stream = fs.createReadStream("large.txt", { encoding: "utf8" });\nstream.on("data", (chunk) => console.log("Chunk:", chunk.length));\nstream.on("end", () => console.log("Finished"));\nstream.on("error", (err) => console.error(err));\n\n// Backpressure-safe copy:\nfs.createReadStream("input.txt").pipe(fs.createWriteStream("output.txt"));\n// Or modern error-safe pipeline:\n// await pipeline(fs.createReadStream("in.txt"), fs.createWriteStream("out.txt"));`,
        pitfall: "1) **Backpressure**: If a fast Readable feeds a slow Writable, `.write()` returns `false` until `'drain'` fires—`.pipe()` handles this automatically. 2) `'data'` chunks do NOT align with line (`\\n`) boundaries!"
      }
    ],
    selfCheck: [
      { q: "Why use stream.pipeline() over .pipe() in production?", a: "pipeline() forwards errors and properly destroys/cleans up all streams if any stage fails, preventing memory/FD leaks." },
      { q: "If emitter.once('init', fn) is emitted twice, how many times does fn run?", a: "Once—the listener removes itself immediately before/as it runs on the first emit." }
    ]
  },
  {
    id: "unit-4",
    number: 4,
    title: "HTTP & Web Servers",
    shortTitle: "HTTP & Web Servers",
    badgeColor: "pastel-blue",
    estimatedMinutes: 30,
    examWeight: "High",
    summary: "HTTP request/response anatomy, methods, status codes (2xx-5xx), headers, content negotiation, JSON serialization/deserialization, and Node's http module.",
    subtopics: [
      {
        title: "4.1 HTTP Protocol, Methods & Status Codes",
        explanation: `HTTP is a **stateless** request-response application protocol. A **Request** contains: Method, Target URL, Headers, and Optional Body. A **Response** contains: Status Code, Headers, and Optional Body.`,
        table: {
          headers: ["Category / Method", "Key Codes / Purpose", "Exam Example"],
          rows: [
            ["**GET / HEAD / OPTIONS**", "Read resource / headers only / CORS preflight", "`GET /users/5` → `200 OK`"],
            ["**POST**", "Create new resource / submit data", "`POST /users` → `201 Created`"],
            ["**PUT vs PATCH**", "Full replacement vs partial update", "`PUT /users/5` vs `PATCH /users/5`"],
            ["**DELETE**", "Remove resource", "`DELETE /users/5` → `204 No Content`"],
            ["**3xx Redirect/Cache**", "`301` Perm, `302` Temp, `304` Not Modified", "Browser cache hit → `304`"],
            ["**4xx Client Error**", "`400` Bad Req, `401` Unauth, `403` Forbidden, `404` Not Found, `409` Conflict, `429` Rate Limit", "Missing JWT → `401`; Wrong role → `403`"],
            ["**5xx Server Error**", "`500` Internal Error, `503` Unavailable", "Unhandled DB crash → `500`"]
          ]
        },
        pitfall: "`401 Unauthorized` actually means **Unauthenticated** (missing/invalid credentials). `403 Forbidden` means **Authenticated, but lacking permission**."
      },
      {
        title: "4.2 Headers, Content Negotiation & JSON Serialization",
        explanation: `• **Content-Type**: Identifies the media type of the body *being sent* (e.g. \`application/json\`, \`text/html\`).
• **Accept**: Sent by client for **Content Negotiation**—states the preferred *response* format.
• **Serialization**: Converting a JS object to a transferable string via \`JSON.stringify(obj)\`.
• **Deserialization**: Parsing a JSON string back to a JS value via \`JSON.parse(str)\`.`,
        code: `const user = { id: 1, name: "Asha" };\nconst text = JSON.stringify(user); // '{"id":1,"name":"Asha"}' (string)\nconst obj = JSON.parse(text);      // { id: 1, name: 'Asha' } (object)`,
        pitfall: "JSON is strict text: keys and strings MUST use double quotes. Calling `JSON.parse()` on invalid JSON throws a `SyntaxError`—always wrap in `try/catch`."
      },
      {
        title: "4.3 Building a Server with Node's http Module",
        explanation: `Node's built-in \`http\` module creates a web server via \`http.createServer((req, res) => ...)\` and binds to a port with \`server.listen(3000)\`.
• \`req.method\`, \`req.url\`, \`req.headers\` (all header names lowercased by Node).
• \`res.statusCode\`, \`res.setHeader(name, val)\`, \`res.write(chunk)\`, \`res.end(data)\`.`,
        code: `const http = require("http");\nconst server = http.createServer((req, res) => {\n  res.statusCode = 200;\n  res.setHeader("Content-Type", "application/json");\n  res.end(JSON.stringify({ message: "Hello World" }));\n});\nserver.listen(3000, () => console.log("Listening on 3000"));`,
        pitfall: "Headers MUST be set BEFORE calling `res.write()` or `res.end()`. Calling `res.setHeader()` after `res.end()` throws `ERR_HTTP_HEADERS_SENT`."
      }
    ],
    selfCheck: [
      { q: "What is the difference between Content-Type and Accept?", a: "Content-Type describes the body you are sending; Accept tells the server what response format you want back." },
      { q: "When should you return 201 vs 200 vs 204?", a: "201 when a new resource is created (POST), 200 for general success with a body, 204 when succeeding with no response body (e.g. DELETE)." }
    ]
  },
  {
    id: "unit-5",
    number: 5,
    title: "Routing & HTTP Concepts",
    shortTitle: "Routing & URLs",
    badgeColor: "pastel-yellow",
    estimatedMinutes: 25,
    examWeight: "High",
    summary: "URL anatomy, native HTTP routing with URL.pathname, collecting POST request body chunks, route vs query parameters, and HTTP method idempotency.",
    subtopics: [
      {
        title: "5.1 URL Components & Native HTTP Routing",
        explanation: `Every URL has up to 6 parts: \`https://example.com:443/users/12?sort=asc#details\`
• **Scheme**: \`https\` | **Host**: \`example.com\` | **Port**: \`443\`
• **Path**: \`/users/12\` (resource path + route parameter \`12\`)
• **Query**: \`?sort=asc\` (filtering/sorting/pagination parameters)
• **Fragment**: \`#details\` (**Client-side only—NEVER sent to the server by the browser!**)

In native Node \`http\`, wrap \`req.url\` with \`new URL(req.url, "http://localhost")\` so \`url.pathname\` cleanly strips the query string.`,
        code: `const http = require("http");\nhttp.createServer((req, res) => {\n  const url = new URL(req.url, "http://localhost");\n  if (req.method === "GET" && url.pathname === "/users") {\n    const sort = url.searchParams.get("sort") || "asc";\n    res.setHeader("Content-Type", "application/json");\n    return res.end(JSON.stringify({ sort }));\n  }\n  res.statusCode = 404;\n  res.end("Not Found");\n}).listen(3000);`,
        pitfall: "Checking `req.url === '/users'` FAILS on `GET /users?limit=5` because `req.url` includes `?limit=5`. Always match against `url.pathname`!"
      },
      {
        title: "5.2 Native POST Body Streaming & Idempotency",
        explanation: `• **POST Body Parsing**: In native \`http\`, \`req\` is a Readable stream. Collect chunks with \`req.on("data")\`, then \`JSON.parse(body)\` inside \`req.on("end")\`.
• **Idempotency**: An operation is **idempotent** if repeating the exact same request 1 time or N times produces the **same intended effect on server state**.`,
        table: {
          headers: ["Method", "Idempotent?", "Why?"],
          rows: [
            ["**GET / HEAD**", "Yes (Safe)", "Read-only; does not modify server state"],
            ["**PUT**", "**Yes**", "Replaces resource with exact same payload every time"],
            ["**DELETE**", "**Yes**", "Resource stays deleted (204 first, 404 later—state is same!)"],
            ["**POST**", "**No**", "Creates a brand-new resource/order on every call"],
            ["**PATCH**", "Not guaranteed", "`{ age: 20 }` is idempotent, `{ inc: 1 }` is NOT"]
          ]
        },
        code: `let body = "";\nreq.on("data", (chunk) => { body += chunk; });\nreq.on("end", () => {\n  try {\n    const data = JSON.parse(body);\n    res.statusCode = 201;\n    res.setHeader("Content-Type", "application/json");\n    res.end(JSON.stringify(data));\n  } catch {\n    res.statusCode = 400;\n    res.end("Invalid JSON");\n  }\n});`,
        pitfall: "Idempotency refers to **server state**, NOT receiving the exact same HTTP status code on retries (e.g. `DELETE` returning 204 then 404 is still idempotent)."
      }
    ],
    selfCheck: [
      { q: "Which URL component never reaches the backend server?", a: "The fragment (#details)." },
      { q: "Why is POST /orders NOT idempotent?", a: "Sending it twice creates two separate orders on the server." }
    ]
  },
  {
    id: "unit-6",
    number: 6,
    title: "Express.js & Middleware",
    shortTitle: "Express & Middleware",
    badgeColor: "pastel-lavender",
    estimatedMinutes: 35,
    examWeight: "Very High",
    summary: "Why Express, static/dynamic routes, req.params vs req.query vs req.body, 404 handling, middleware chaining, built-in middleware, and 4-parameter error middleware.",
    subtopics: [
      {
        title: "6.1 Express Routing, req/res Objects & Route Ordering",
        explanation: `Express is a minimal web framework over Node's \`http\` module that automates routing, body parsing, middleware pipelines, and JSON responses.
• \`req.params\`: Dynamic path segments (\`/users/:id\` → \`req.params.id\` is a **string**).
• \`req.query\`: Query string params (\`?active=true\` → \`req.query.active\` is a **string**).
• \`req.body\`: Parsed body (requires \`app.use(express.json())\` BEFORE routes!).
• \`res.status(code).json(data)\`, \`res.send()\`, \`res.sendStatus(401)\`, \`res.redirect()\`, \`res.sendFile()\`.`,
        code: `const express = require("express");\nconst app = express();\napp.use(express.json());\n\n// Static/specific route MUST come before :id!\napp.get("/users/search", (req, res) => res.json({ q: req.query.q }));\napp.get("/users/:id", (req, res) => res.json({ id: Number(req.params.id) }));\n\napp.post("/users", (req, res) => {\n  const { name } = req.body;\n  if (!name) return res.status(400).json({ error: "Name required" });\n  res.status(201).json({ name });\n});`,
        pitfall: "Registering `/users/:id` BEFORE `/users/search` causes `GET /users/search` to match `:id` with `req.params.id = 'search'`! Always put specific routes first, and always `return` after early error responses."
      },
      {
        title: "6.2 Middleware Chaining, Built-in Middleware, 404 & Error Handling",
        explanation: `A **middleware** is a function \`(req, res, next)\` that runs during the request-response cycle. Every middleware MUST either **end the response** OR **call \`next()\`**—otherwise the request hangs forever!

• **Application-level**: \`app.use(logger)\` or \`app.use("/admin", auth)\`.
• **Route-level**: \`app.get("/profile", auth, validate, getProfile)\`.
• **Built-in**: \`express.json()\` (JSON body), \`express.urlencoded({ extended: true })\` (HTML form body), \`express.static("public")\` (static files).
• **404 Handling**: Express does NOT treat unmatched URLs as errors—add a catch-all middleware AFTER all routes.
• **Error-Handling Middleware**: Express identifies error middleware ONLY by its **4 parameters** \`(err, req, res, next)\`. Register it LAST. Trigger it via \`next(err)\`. (In Express 4, wrap \`async\` handlers in \`try/catch\` + \`next(err)\`; Express 5 auto-forwards rejected promises.)`,
        code: `function m1(req, res, next) { console.log("A"); next(); }\nfunction m2(req, res, next) { console.log("B"); next(); }\napp.get("/test", m1, m2, (req, res) => { console.log("C"); res.send("OK"); });\n\n// 404 Catch-All (after all routes)\napp.use((req, res) => res.status(404).json({ error: "Not Found" }));\n\n// 4-Param Error Handler (MUST BE LAST)\napp.use((err, req, res, next) => {\n  res.status(err.status || 500).json({ error: err.message || "Server error" });\n});`,
        pitfall: "Omitting `next` from `(err, req, res, next)` turns it into a regular 3-param middleware, so Express will NEVER pass errors to it!"
      }
    ],
    selfCheck: [
      { q: "What happens if m1 calls res.sendStatus(401) and does NOT call next()?", a: "The response ends at m1; m2 and the route handler are skipped (which is the intended behavior for auth failure)." },
      { q: "How does Express 4 handle a rejected Promise inside an async route?", a: "It does NOT catch it automatically—you must use try/catch and call next(err)." }
    ]
  },
  {
    id: "unit-7",
    number: 7,
    title: "REST APIs, Static Files & MVC",
    shortTitle: "REST, Router & MVC",
    badgeColor: "pastel-mint",
    estimatedMinutes: 25,
    examWeight: "High",
    summary: "REST architectural principles, CRUD endpoint design, Express Router (including mergeParams), express.static vs sendFile security, and MVC folder architecture.",
    subtopics: [
      {
        title: "7.1 REST Principles, Endpoint Design & Express Router",
        explanation: `**REST** (Representational State Transfer) enforces 6 constraints: Client-Server, **Statelessness** (every request is self-contained; server keeps no conversational state), Cacheability, Uniform Interface, Layered System.

• **Endpoint Design**: Use plural **resource nouns**, never action verbs. Combine with HTTP methods for CRUD (\`GET /students\`, \`GET /students/:id\`, \`POST /students\`, \`PUT/PATCH /students/:id\`, \`DELETE /students/:id\`).
• **API Versioning**: Mount routers under \`/api/v1/users\` and \`/api/v2/users\` to evolve APIs without breaking older clients.
• **Express Router**: \`express.Router()\` creates modular mini-apps. Use \`express.Router({ mergeParams: true })\` if a nested router needs parent params (e.g. \`/orgs/:orgId/users\`).`,
        code: `// routes/students.js\nconst router = require("express").Router();\nrouter.get("/", listStudents);\nrouter.post("/", createStudent);\nrouter.delete("/:id", deleteStudent);\nmodule.exports = router;\n\n// app.js\napp.use("/api/v1/students", require("./routes/students"));`,
        pitfall: "Mounting `router.get('/:id')` at `/students` handles `GET /students/12`, NOT `GET /12`."
      },
      {
        title: "7.2 Static Files (express.static vs sendFile) & MVC",
        explanation: `• **Static Files**:
  - \`app.use("/assets", express.static(path.join(__dirname, "public")))\`: Serves an entire directory (\`public/logo.png\` → \`/assets/logo.png\`).
  - \`res.sendFile(path.join(__dirname, "index.html"))\`: Sends one specific file (requires an **absolute path** or \`{ root }\` option, which also protects against \`../../etc/passwd\` path-traversal attacks!).
• **MVC Architecture**:
  - **Model** (\`models/\`): Data & Prisma/SQL queries.
  - **View** (\`views/\` or JSON): Presentation.
  - **Controller** (\`controllers/\`): Reads \`req\`, validates input, calls Model, sends \`res.json()\`, forwards errors via \`next(err)\`.
  - **Routes** (\`routes/\`): Maps HTTP method + URL to Controller.`,
        code: `// Safe sendFile with { root }:\napp.get("/downloads/:file", (req, res, next) => {\n  res.sendFile(req.params.file, { root: path.join(__dirname, "safe_files") }, (err) => {\n    if (err) next(err);\n  });\n});`,
        pitfall: "In MVC, never put `prisma.user.findMany()` directly in `routes/` or `res.json()` inside `models/`. Keep layers cleanly separated for reusability and testing."
      }
    ],
    selfCheck: [
      { q: "What is the purpose of { mergeParams: true } in express.Router()?", a: "It allows a child router mounted at /orgs/:orgId/users to read req.params.orgId from the parent route." },
      { q: "Flow of a request in Express MVC?", a: "Client -> Route -> Controller -> Model -> Database -> Model -> Controller -> Client." }
    ]
  },
  {
    id: "unit-8",
    number: 8,
    title: "Databases, PostgreSQL & Prisma Basics",
    shortTitle: "Databases & Prisma CRUD",
    badgeColor: "pastel-blue",
    estimatedMinutes: 35,
    examWeight: "Very High",
    summary: "Why persistence & databases beat filesystem storage (race conditions, O(N) search, constraints), pg connection pooling, raw parameterized SQL, ORM vs driver, Prisma Schema, Migrations, Seeding, and all CRUD methods.",
    subtopics: [
      {
        title: "8.1 Why Databases? Filesystem Problems, pg Driver & Connection Pooling",
        explanation: `In-memory variables vanish on restart. Writing JSON/text files to disk also fails at scale:
1. **Race Conditions**: Two concurrent requests read \`users.json\`, add a user, and overwrite each other's write.
2. **Searching Large Datasets**: Scanning a 1M-line file is O(N); databases use B-Tree/Hash indexes for O(log N) lookups.
3. **Relationships & Constraints**: Files cannot enforce \`UNIQUE\`, \`NOT NULL\`, foreign keys, or atomic ACID transactions.

• **PostgreSQL Driver (\`pg\`)**: Executes raw SQL. Always use **parameterized queries** (\`$1, $2\`) so user input is never interpreted as SQL code (prevents **SQL Injection**).
• **Single Connection vs Connection Pool**: Creating a new DB connection per HTTP request is slow (TCP + auth handshake) and exhausts DB connection limits. A \`Pool\` keeps a reusable set of open connections—requests borrow one, query, and release it back.`,
        table: {
          headers: ["Approach", "Pros", "Cons / Best For"],
          rows: [
            ["**Filesystem (fs)**", "Zero setup", "Race conditions, O(N) search, no relations"],
            ["**pg Driver (Raw SQL)**", "Full SQL control, fast", "Manual SQL strings, no auto-migrations/types"],
            ["**Prisma ORM**", "Type-safe JS API, migrations, relations", "Slight abstraction over complex custom SQL"]
          ]
        },
        code: `const { Pool } = require("pg");\nconst pool = new Pool({ connectionString: process.env.DATABASE_URL });\n\n// Parameterized query ($1) prevents SQL injection:\nconst result = await pool.query("SELECT * FROM users WHERE id = $1", [5]);\nconsole.log(result.rows);`,
        pitfall: "NEVER concatenate user input into SQL (`'WHERE id = ' + req.params.id`)—always pass parameters as the second array argument `[$1]`!"
      },
      {
        title: "8.2 Prisma Schema, Migrations, Seeding & CRUD Operations",
        explanation: `• **Prisma Schema (\`schema.prisma\`)**: Defines models, types (\`Int\`, \`String\`, \`Boolean\`, \`DateTime\`), and constraints:
  - \`@id\` (primary key), \`@default(autoincrement())\`, \`@unique\`, \`?\` (optional/nullable), \`[]\` (list).
• **Migrations & Client**:
  - \`npx prisma migrate dev --name add_phone\`: Creates SQL migration + applies to dev DB + updates client.
  - \`npx prisma migrate deploy\`: Applies pending migrations in production.
  - \`npx prisma generate\`: Regenerates Prisma Client after schema changes.
• **Seeding (\`npx prisma db seed\`)**: Populates initial admin/sample records. Use \`upsert\` so repeated seed runs never fail on duplicate unique keys.`,
        table: {
          headers: ["Prisma Method", "Unique Selector Required?", "Return Value"],
          rows: [
            ["`create({ data })`", "No", "Created record object"],
            ["`createMany({ data: [] })`", "No", "`{ count: N }` (NOT the records!)"],
            ["`findUnique({ where })`", "**Yes** (`@id` or `@unique`)", "Record object or `null`"],
            ["`findFirst({ where, orderBy })`", "No", "First matching record or `null`"],
            ["`findMany({ where })`", "No", "Array of records (`[]` if none)"],
            ["`update` / `delete`", "**Yes** (throws if missing!)", "Updated / deleted record"],
            ["`updateMany` / `deleteMany`", "No (0 matches = `{ count: 0 }`)", "`{ count: N }`"],
            ["`upsert({ where, update, create })`", "**Yes**", "Updated or created record"]
          ]
        },
        code: `await prisma.user.create({ data: { name: "Meera", email: "m@x.com", age: 21 } });\nawait prisma.user.createMany({ data: [{ name: "Riya", email: "r@x.com" }] }); // { count: 1 }\nawait prisma.user.findUnique({ where: { email: "m@x.com" } });\nawait prisma.user.update({ where: { id: 2 }, data: { age: { increment: 1 } } });\nawait prisma.user.upsert({\n  where: { email: "admin@x.com" }, update: {}, create: { name: "Admin", email: "admin@x.com" }\n});`,
        pitfall: "1) `findUnique({ where: { age: 20 } })` is INVALID if `age` is not `@unique`. 2) `update` and `delete` THROW an error if the target record does not exist; `deleteMany({})` with empty `where` wipes the entire table!"
      }
    ],
    selfCheck: [
      { q: "Why does Prisma's createMany return { count: 2 } instead of the 2 user objects?", a: "Batch inserts in SQL/Prisma return a count payload for performance; use individual create() calls if you need the created objects." },
      { q: "Why use upsert in prisma/seed.js?", a: "So running `npx prisma db seed` multiple times is idempotent and won't crash on unique email constraints." }
    ]
  },
  {
    id: "unit-9",
    number: 9,
    title: "Prisma Relations, Filtering & Pagination",
    shortTitle: "Advanced Prisma",
    badgeColor: "pastel-yellow",
    estimatedMinutes: 35,
    examWeight: "Very High",
    summary: "1-1/1-M/M-N relations, where & comparison operators, relation filters (some, every + vacuous truth, none, is/isNot), include vs select, offset & cursor pagination, orderBy, and nested writes.",
    subtopics: [
      {
        title: "9.1 Relations, include vs select & Nested Writes",
        explanation: `• **Relations**:
  - **One-to-One**: Foreign key has \`@unique\` (e.g. \`userId Int @unique\`).
  - **One-to-Many**: \`User\` has \`posts Post[]\`; \`Post\` has \`authorId Int\` and \`author User @relation(fields: [authorId], references: [id])\`.
  - **Many-to-Many**: Implicit or explicit join table (Student ↔ Enrollment ↔ Course).
• **\`include\` vs \`select\`**:
  - \`include\`: Returns ALL scalar fields of the parent + specified relation records.
  - \`select\`: Returns ONLY the explicitly chosen fields (great for hiding \`passwordHash\`).
  - **Rule**: \`select\` and \`include\` CANNOT coexist at the same level, but you **CAN** nest \`select\` inside \`include\`!
• **Nested Writes (Transactional)**: \`create\` inserts new child/parent records; \`connect: { id: 1 }\` links an existing record.`,
        code: `// Nested select inside include (VALID):\nawait prisma.user.findMany({\n  include: { posts: { select: { title: true } } }\n});\n\n// Nested connect:\nawait prisma.post.create({\n  data: { title: "New Post", author: { connect: { id: 1 } } }\n});`,
        pitfall: "`select` does NOT filter rows (`where` filters rows; `select` chooses columns)."
      },
      {
        title: "9.2 Filtering (where, Comparison Ops, some/every/none)",
        explanation: `• **Comparison Operators**: \`equals\`, \`not\`, \`gt\`, \`gte\`, \`lt\`, \`lte\`, \`in: [19, 22]\`, \`notIn\`, \`contains\`, \`startsWith\`, \`endsWith\`. Combine with \`AND: [...]\`, \`OR: [...]\`, \`NOT: {...}\`.
• **To-Many Relation Filters**:`,
        table: {
          headers: ["Filter", "Meaning", "User with 0 Posts?"],
          rows: [
            ["`some: { published: true }`", "At least **1** post is published", "**Excluded** (needs ≥ 1)"],
            ["`every: { published: true }`", "**All** posts are published", "**INCLUDED!** (Vacuous truth)"],
            ["`none: { published: true }`", "**0** posts are published", "**Included**"],
            ["`some: {}` / `none: {}`", "Has ≥ 1 post / Has 0 posts", "Excluded / Included"]
          ]
        },
        code: `// Fix for Vacuous Truth: Users with >=1 post AND all published:\nawait prisma.user.findMany({\n  where: { posts: { some: {}, every: { published: true } } }\n});\n\n// Parent filtering vs Nested filtering:\nawait prisma.user.findMany({\n  where: { posts: { some: { published: true } } }, // filters Users\n  include: { posts: { where: { published: true } } } // filters returned Posts too!\n});`,
        pitfall: "1) **`every` Vacuous Truth**: `every` matches users with ZERO posts! Add `some: {}` to require at least 1 post. 2) Top-level `where` on `posts` does NOT filter the posts returned inside `include: { posts: true }`—you must also add `where` inside `include.posts`."
      },
      {
        title: "9.3 Pagination (skip/take vs Cursor) & Sorting (orderBy)",
        explanation: `• **Offset Pagination**: \`skip: (page - 1) * limit\`, \`take: limit\`. Always pair with \`orderBy\` so page boundaries don't shift! (For \`page = 3, limit = 5\`: \`skip = 10, take = 5\`).
• **Cursor Pagination**: Uses \`cursor: { id: lastId }, skip: 1, take: 10\` — faster than large \`skip\` offsets on huge datasets (infinite scroll).
• **Sorting**: \`orderBy: [{ published: "desc" }, { id: "asc" }]\` or by relation count: \`orderBy: { posts: { _count: "desc" } }\`.`,
        code: `const page = 3, limit = 5;\nawait prisma.user.findMany({\n  orderBy: { id: "asc" },\n  skip: (page - 1) * limit, // 10\n  take: limit               // 5\n});`,
        pitfall: "Nested `take: 1` inside `include: { posts: { take: 1 } }` limits posts **per user**, NOT the total number of parent users returned!"
      }
    ],
    selfCheck: [
      { q: "Asha has 1 published + 1 draft post. Rahul has 2 published. Neha has 0. Who matches `posts: { every: { published: true } }`?", a: "Rahul AND Neha (due to vacuous truth on Neha's empty posts array)." },
      { q: "What is skip and take for page 4 with 10 items per page?", a: "skip: 30, take: 10." }
    ]
  },
  {
    id: "unit-10",
    number: 10,
    title: "Authentication & Session-Based Auth",
    shortTitle: "Sessions & Cookies",
    badgeColor: "pastel-lavender",
    estimatedMinutes: 30,
    examWeight: "High",
    summary: "Authentication vs Authorization, 3 Auth Factors, HTTP statelessness, Basic Auth, bcrypt hashing & salting, Cookie properties (httpOnly, secure, sameSite, maxAge), and Session-Based Auth.",
    subtopics: [
      {
        title: "10.1 Auth Fundamentals, Factors & Password Hashing (bcrypt)",
        explanation: `• **Authentication (AuthN)**: *"Who are you?"* | **Authorization (AuthZ)**: *"What are you allowed to do?"*
• **Why Auth Persistence Exists**: HTTP is **stateless**—every request is independent. After \`POST /login\`, the server issues a session ID or token so future requests stay authenticated.
• **3 Factors of Authentication** (MFA combines 2+ different categories):
  1. **Knowledge** (something you know): Password, PIN.
  2. **Possession** (something you have): Phone OTP, hardware key.
  3. **Inherence** (something you are): Fingerprint, Face ID.
• **Basic Auth**: \`Authorization: Basic base64(user:pass)\`. **Base64 is reversible encoding, NOT encryption**—always require HTTPS.
• **Hashing & Salting (\`bcrypt\`)**: Hashing is one-way. A **salt** is random data mixed into each password before hashing so identical passwords produce different stored hashes (defeats rainbow tables).`,
        code: `const bcrypt = require("bcrypt");\n// Register:\nconst passwordHash = await bcrypt.hash(req.body.password, 10);\n// Login:\nconst valid = await bcrypt.compare(req.body.password, user.passwordHash);`,
        pitfall: "NEVER hash the login password again with `bcrypt.hash()` and compare with `===`—each call generates a different random salt! Always use `bcrypt.compare(plain, storedHash)`."
      },
      {
        title: "10.2 Cookies & Session-Based Authentication",
        explanation: `A **cookie** is a small key-value stored by the browser (set via \`Set-Cookie\`, sent back automatically in \`Cookie\`). It is a **transport mechanism** (can carry a Session ID or a JWT).`,
        table: {
          headers: ["Cookie Property", "Purpose / Security Role"],
          rows: [
            ["`httpOnly: true`", "Blocks JS `document.cookie` access (**XSS protection**). Browser still sends it!"],
            ["`secure: true`", "Sent only over HTTPS (localhost exempt in most browsers)."],
            ["`sameSite: 'lax' | 'strict'`", "Blocks cross-site cookie sending (**CSRF defense**). `'none'` requires `secure: true`."],
            ["`maxAge: 3600000`", "Lifetime in **milliseconds** in Express (`expires` takes a `Date`)."]
          ]
        },
        code: `// Session-based auth (express-session):\napp.use(session({ secret: process.env.SESSION_SECRET, resave: false, saveUninitialized: false }));\n\n// Login -> store userId on server session:\nreq.session.userId = user.id;\n\n// Logout -> destroy server session & clear cookie:\nreq.session.destroy(() => { res.clearCookie("connect.sid"); res.sendStatus(204); });`,
        pitfall: "1) `httpOnly` does NOT stop CSRF—use `sameSite` or CSRF tokens. 2) Session vs Database: A session stores temporary login state (use Redis/DB store in prod, not MemoryStore). Destroying a session invalidates ALL clients sharing that session ID."
      }
    ],
    selfCheck: [
      { q: "Why does `httpOnly: true` protect against XSS token theft, but NOT CSRF?", a: "XSS scripts cannot read `document.cookie`, but the browser still attaches the cookie automatically on cross-site requests (CSRF)." },
      { q: "What happens if Browser A and B share a session ID and Browser A logs out?", a: "Server destroys the session record, so Browser B is also immediately logged out (401)." }
    ]
  },
  {
    id: "unit-11",
    number: 11,
    title: "Token-Based Auth & JWT",
    shortTitle: "JWT & Token Auth",
    badgeColor: "pastel-mint",
    estimatedMinutes: 30,
    examWeight: "Very High",
    summary: "Sessions vs Tokens, JWT anatomy (Header.Payload.Signature), jwt.sign/verify, Bearer Auth Middleware, cookies vs headers storage, and Access vs Refresh tokens.",
    subtopics: [
      {
        title: "11.1 JWT Deep Dive & Authentication Middleware",
        explanation: `A **JSON Web Token (JWT)** has 3 dot-separated Base64URL parts: \`Header.Payload.Signature\`.
1. **Header**: Algorithm (\`HS256\`) and type (\`JWT\`).
2. **Payload**: Claims (\`id\`, \`role\`, \`iat\`, \`exp\`). **Base64URL-ENCODED, NOT ENCRYPTED!**
3. **Signature**: Cryptographic HMAC/RSA signature proving the token wasn't tampered with.

Clients typically send it as \`Authorization: Bearer <token>\`. Auth middleware extracts the token, runs \`jwt.verify(token, secret)\`, attaches \`req.user\`, and calls \`next()\` (or returns \`401\` on failure).`,
        code: `const jwt = require("jsonwebtoken");\nconst token = jwt.sign({ id: 10, role: "student" }, process.env.JWT_SECRET, { expiresIn: "15m" });\n\nfunction auth(req, res, next) {\n  const h = req.headers.authorization;\n  if (!h || !h.startsWith("Bearer ")) return res.sendStatus(401);\n  try {\n    req.user = jwt.verify(h.slice(7), process.env.JWT_SECRET);\n    next();\n  } catch { return res.sendStatus(401); }\n}`,
        pitfall: "NEVER put passwords or secrets inside a JWT payload—anyone can decode it with `atob()`! Never use `jwt.decode()` for authentication because it skips signature verification."
      },
      {
        title: "11.2 Sessions vs Tokens, Storage & Refresh Tokens",
        explanation: `Understanding the trade-offs between Sessions and JWTs, plus where tokens are stored, is a guaranteed exam topic:`,
        table: {
          headers: ["Dimension", "Session-Based Auth", "Stateless JWT"],
          rows: [
            ["**State**", "Stateful (stored on server/Redis)", "Stateless (verified via signature)"],
            ["**Revocation**", "**Instant** (delete session)", "Hard until `exp` (needs blocklist)"],
            ["**Scaling**", "Needs shared Redis/DB store", "Scales across servers effortlessly"],
            ["**Cookies vs Headers**", "Cookie (`httpOnly` + `sameSite`)", "Header (`Authorization: Bearer`) immune to CSRF; Cookie immune to XSS"]
          ]
        },
        code: `// Refresh Token Flow (when short-lived 15m Access Token expires):\nPOST /auth/token\nContent-Type: application/x-www-form-urlencoded\n\ngrant_type=refresh_token&refresh_token=<refresh_token>`,
        pitfall: "Keep access tokens short-lived (e.g. 15m). NEVER send a `refresh_token` to ordinary resource APIs like `GET /users`—only send it to the token endpoint!"
      }
    ],
    selfCheck: [
      { q: "What happens if someone changes `role: 'student'` to `'admin'` in a JWT payload?", a: "jwt.verify() recomputes the signature, detects the mismatch, and throws an error (401)." },
      { q: "Why is storing a JWT in localStorage vulnerable to XSS?", a: "Any injected JS script on the page can read `localStorage.getItem('token')`, whereas `httpOnly` cookies are hidden from JS." }
    ]
  },
  {
    id: "unit-12",
    number: 12,
    title: "Authorization (RBAC & ABAC)",
    shortTitle: "Authorization (RBAC)",
    badgeColor: "pastel-blue",
    estimatedMinutes: 20,
    examWeight: "High",
    summary: "401 vs 403, Role-Based Access Control (RBAC), Attribute-Based Access Control (ABAC), middleware ordering, and trusting only server-side data.",
    subtopics: [
      {
        title: "12.1 RBAC, ABAC & Trusted Server-Side Checks",
        explanation: `• **401 vs 403**: \`401\` = unauthenticated (missing/bad token). \`403 Forbidden\` = authenticated, but lacks permission.
• **RBAC (Role-Based Access Control)**: Permissions depend on static roles (\`admin\`, \`faculty\`, \`student\`).
• **ABAC (Attribute-Based Access Control)**: Evaluates dynamic attributes of the user, resource, and context (e.g. \`req.user.department === req.document.department\` or \`doc.ownerId === req.user.id\`).
• **Required Middleware Order**: \`authenticate -> loadResource -> authorize -> controller\`.`,
        code: `function allowRoles(...roles) {\n  return (req, res, next) => {\n    if (!req.user || !roles.includes(req.user.role)) return res.sendStatus(403);\n    next();\n  };\n}\napp.delete("/users/:id", auth, allowRoles("admin"), deleteUser);`,
        pitfall: "1) Putting `allowRoles` BEFORE `auth` crashes (`req.user` is undefined). 2) NEVER trust `req.body.role` sent by the client—always read role from verified `req.user` or the database."
      }
    ],
    selfCheck: [
      { q: "Student sends valid JWT to DELETE /users/5 (admin-only). What status?", a: "403 Forbidden (auth passed, role check failed)." },
      { q: "RBAC vs ABAC?", a: "RBAC checks fixed roles; ABAC checks attributes like department, ownership, or resource sensitivity." }
    ]
  },
  {
    id: "unit-13",
    number: 13,
    title: "OAuth 2.0 & API Security",
    shortTitle: "OAuth 2.0 & Security",
    badgeColor: "pastel-yellow",
    estimatedMinutes: 30,
    examWeight: "High",
    summary: "OAuth 2.0 roles, Authorization Code Flow + state + PKCE, OAuth vs OIDC (ID token), HTTPS, Helmet, Rate Limiting (429), CSRF, and XSS.",
    subtopics: [
      {
        title: "13.1 OAuth 2.0, Authorization Code Flow, PKCE & OIDC",
        explanation: `• **OAuth 2.0** is an **authorization** framework letting a Client app access a Resource Server on behalf of a Resource Owner (user) without ever seeing their password.
• **4 Roles**: Resource Owner (user), Client (app), Authorization Server (issues tokens), Resource Server (protected API).
• **Authorization Code Flow**:
  1. Redirect user to provider \`/authorize\` with \`client_id\`, \`redirect_uri\`, \`scope\`, \`response_type=code\`, \`state\` (CSRF protection), and PKCE \`code_challenge\`.
  2. User logs in & consents at provider.
  3. Provider redirects to \`callback?code=abc123&state=xyz\`.
  4. Client validates \`state\`, then exchanges \`code\` + \`code_verifier\` (PKCE) via server-to-server \`POST /token\` for \`access_token\`.
  5. Client calls Resource API with \`Authorization: Bearer <access_token>\`.
• **OAuth 2.0 vs OpenID Connect (OIDC)**: OAuth grants resource access (\`access_token\`); OIDC adds an authentication/identity layer (\`scope=openid\`) returning an **ID token** (JWT with \`sub\`, \`iss\`, \`aud\`, \`exp\`).`,
        table: {
          headers: ["Token Type", "Purpose", "Used Where?"],
          rows: [
            ["**Access Token**", "Authorize API calls", "`Authorization: Bearer` to Resource Server"],
            ["**ID Token (OIDC)**", "Prove user identity (`sub`, `email`)", "Consumed by Client app after login"],
            ["**Refresh Token**", "Mint new Access Token", "Sent ONLY to Auth Server `/token` endpoint"]
          ]
        },
        code: `// Server-side code -> token exchange:\nconst tokenRes = await fetch(TOKEN_URL, {\n  method: "POST",\n  headers: { "Content-Type": "application/x-www-form-urlencoded" },\n  body: new URLSearchParams({\n    grant_type: "authorization_code", code, redirect_uri: CALLBACK_URL, client_id, code_verifier\n  })\n});`,
        pitfall: "The authorization `code` in `/callback?code=...` is NOT an access token! Never put it in `Authorization: Bearer`. Always validate `state` before exchanging."
      },
      {
        title: "13.2 API Security: HTTPS, Helmet, Rate Limit, CSRF & XSS",
        explanation: `• **HTTPS**: TLS encrypts traffic in transit & verifies server cert (does NOT fix XSS/SQLi).
• **Helmet** (\`app.use(helmet())\`): Sets security headers (CSP, X-Content-Type-Options). Register before routes.
• **Rate Limiting** (\`express-rate-limit\`): Returns \`429 Too Many Requests\` when client exceeds limit in \`windowMs\`.
• **CSRF**: Malicious site tricks browser into sending authenticated cookies → defend with \`SameSite\`, CSRF tokens, no mutations on \`GET\`.
• **XSS**: Attacker injects executable JS (Stored, Reflected, DOM) → defend with \`element.textContent\` (avoid \`innerHTML\`), sanitization, CSP.`,
        code: `const { rateLimit } = require("express-rate-limit");\napp.use("/login", rateLimit({ windowMs: 15 * 60 * 1000, limit: 100 })); // 429 on excess\n// Safe DOM rendering:\nelement.textContent = userProvidedName;`,
        pitfall: "`fetch()` does NOT reject on HTTP 404 or 500—always check `if (!response.ok) throw new Error(...)`!"
      }
    ],
    selfCheck: [
      { q: "What does PKCE protect against in OAuth 2.0?", a: "Authorization code interception attacks—only the client with the matching code_verifier can exchange the code for tokens." },
      { q: "CSRF vs XSS?", a: "CSRF forces a browser to send unwanted authenticated requests; XSS injects malicious JavaScript into a page." }
    ]
  },
  {
    id: "unit-14",
    number: 14,
    title: "WebSockets & Socket.IO",
    shortTitle: "WebSockets & Socket.IO",
    badgeColor: "pastel-lavender",
    estimatedMinutes: 30,
    examWeight: "High",
    summary: "HTTP vs Short Polling vs Long Polling vs WebSockets (101 Switching Protocols), and Socket.IO server/client setup, broadcasting, rooms, and namespaces.",
    subtopics: [
      {
        title: "14.1 HTTP vs Polling vs Long Polling vs WebSockets",
        explanation: `Traditional HTTP is client-initiated. For real-time apps (chat, live dashboards, collaborative editing):`,
        table: {
          headers: ["Technique", "How It Works", "Trade-off"],
          rows: [
            ["**Short Polling**", "`setInterval` + `fetch()` every N sec", "Simple, but wastes bandwidth & adds latency"],
            ["**Long Polling**", "Server holds HTTP req open until data/timeout", "Lower latency, but still repeats HTTP handshakes"],
            ["**WebSocket**", "HTTP/1.1 Upgrade → `101 Switching Protocols`", "Persistent **full-duplex** TCP (`ws://`/`wss://`), low overhead"]
          ]
        },
        code: `// Native Browser WebSocket:\nconst ws = new WebSocket("ws://localhost:3000");\nws.onopen = () => ws.send("Hello Server");\nws.onmessage = (event) => console.log(event.data);`,
        pitfall: "Socket.IO is NOT protocol-compatible with a raw `new WebSocket()` client—both sides must use Socket.IO (or both use raw WebSocket)."
      },
      {
        title: "14.2 Socket.IO Server, Broadcasting, Rooms & Namespaces",
        explanation: `Attach Socket.IO to \`http.createServer(app)\` and call \`server.listen(3000)\` (**NEVER** \`app.listen(3000)\`, which creates a separate HTTP server without Socket.IO!).`,
        table: {
          headers: ["API Call", "Who Receives It?"],
          rows: [
            ["`socket.emit('ev', data)`", "**Only** that specific client socket"],
            ["`io.emit('ev', data)`", "**All** clients in namespace (including sender)"],
            ["`socket.broadcast.emit('ev', data)`", "All **other** clients in namespace (excluding sender)"],
            ["`io.to('room').emit('ev', data)`", "All clients in `'room'` (including sender if joined)"],
            ["`socket.to('room').emit('ev', data)`", "All clients in `'room'` **excluding** sender"],
            ["`io.of('/admin')`", "Separate **Namespace** (isolated handlers & middleware)"]
          ]
        },
        code: `const server = http.createServer(app);\nconst io = new Server(server);\n\nio.on("connection", (socket) => {\n  socket.on("join", (room) => socket.join(room));\n  socket.on("chat", ({ room, message }) => {\n    socket.to(room).emit("chat", message);\n  });\n});\nserver.listen(3000); // MUST be server.listen!`,
        pitfall: "1) Never use `socket.id` as a permanent user ID—it changes on every reconnect! 2) Rooms group sockets dynamically inside a namespace; Namespaces (`/admin`) are separate logical channels (and `/admin` is NOT auto-protected without auth middleware)."
      }
    ],
    selfCheck: [
      { q: "Why does `app.listen(3000)` break Socket.IO?", a: "app.listen() spawns a new HTTP server internally that Socket.IO isn't attached to; always call server.listen(3000)." },
      { q: "Difference between `io.to('secA').emit()` and `socket.to('secA').emit()`?", a: "io.to sends to everyone in secA including sender; socket.to excludes the sender." }
    ]
  }
];

