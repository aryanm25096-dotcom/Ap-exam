// ByteCat AP — 14 Interactive Coding Practice Problems (1 per syllabus unit)
// Each problem includes real executable test cases run in-browser!

window.AP_CODING_PROBLEMS = [
  {
    id: "code-1",
    number: 1,
    title: "Async Task Queue Order",
    difficulty: "Easy",
    unitId: "unit-1",
    topicLabel: "Node.js Fundamentals",
    description: "Write a function `buildServerConfig(env)` that reads `env.PORT` (defaulting to `3000` as a Number) and `env.NODE_ENV` (defaulting to `'development'`), and returns `{ port, env: nodeEnv, isProd: nodeEnv === 'production' }`.",
    examples: [
      { input: "{ PORT: '8080', NODE_ENV: 'production' }", output: "{ port: 8080, env: 'production', isProd: true }" },
      { input: "{}", output: "{ port: 3000, env: 'development', isProd: false }" }
    ],
    constraints: ["env.PORT may be a string or undefined — convert to Number", "Default port is 3000, default NODE_ENV is 'development'"],
    hint: "Remember process.env values are always strings! Use `Number(env.PORT) || 3000`.",
    starterCode: `function buildServerConfig(env = {}) {\n  // TODO: return { port, env, isProd }\n  \n}`,
    solutionCode: `function buildServerConfig(env = {}) {\n  const port = Number(env.PORT) || 3000;\n  const nodeEnv = env.NODE_ENV || 'development';\n  return { port, env: nodeEnv, isProd: nodeEnv === 'production' };\n}`,
    fnName: "buildServerConfig",
    tests: [
      { label: "Parses string PORT & production", run: (fn) => { const r = fn({ PORT: "8080", NODE_ENV: "production" }); return r && r.port === 8080 && r.env === "production" && r.isProd === true; } },
      { label: "Applies defaults for empty env", run: (fn) => { const r = fn({}); return r && r.port === 3000 && r.env === "development" && r.isProd === false; } },
      { label: "Handles staging env", run: (fn) => { const r = fn({ PORT: "4000", NODE_ENV: "staging" }); return r && r.port === 4000 && r.isProd === false; } }
    ]
  },
  {
    id: "code-2",
    number: 2,
    title: "Parse CLI Arguments & Path",
    difficulty: "Easy",
    unitId: "unit-2",
    topicLabel: "Modules & process",
    description: "Write `parseCliArgs(argv)` that mimics `process.argv.slice(2)` and parses `--key=value` flags into an object, while collecting positional args into `_`. Example: `['node', 'app.js', 'Rahul', '--port=5000']` -> `{ _: ['Rahul'], port: '5000' }`.",
    examples: [
      { input: "['node', 'app.js', 'Rahul', '--port=5000']", output: "{ _: ['Rahul'], port: '5000' }" },
      { input: "['node', 'app.js']", output: "{ _: [] }" }
    ],
    constraints: ["Always skip argv[0] (node) and argv[1] (script)", "All values remain strings"],
    hint: "Slice with `argv.slice(2)`, then check `arg.startsWith('--')` and split on `'='`.",
    starterCode: `function parseCliArgs(argv) {\n  const result = { _: [] };\n  // TODO: skip first 2 items and parse --key=value vs positional\n  \n  return result;\n}`,
    solutionCode: `function parseCliArgs(argv) {\n  const result = { _: [] };\n  for (const arg of argv.slice(2)) {\n    if (arg.startsWith('--') && arg.includes('=')) {\n      const [k, v] = arg.slice(2).split('=');\n      result[k] = v;\n    } else {\n      result._.push(arg);\n    }\n  }\n  return result;\n}`,
    fnName: "parseCliArgs",
    tests: [
      { label: "Skips node & script path", run: (fn) => { const r = fn(["node", "app.js"]); return Array.isArray(r._) && r._.length === 0; } },
      { label: "Parses positional + --port=5000", run: (fn) => { const r = fn(["node", "app.js", "Rahul", "--port=5000"]); return r._[0] === "Rahul" && r.port === "5000"; } },
      { label: "Handles multiple flags", run: (fn) => { const r = fn(["node", "s.js", "--env=prod", "--mode=fast"]); return r.env === "prod" && r.mode === "fast"; } }
    ]
  },
  {
    id: "code-3",
    number: 3,
    title: "EventEmitter Order Tracker",
    difficulty: "Medium",
    unitId: "unit-3",
    topicLabel: "EventEmitter",
    description: "Write `createOrderBus()` that returns an `EventEmitter` (via `require('events')`). Register a recurring `'order'` listener that pushes `orderId` to a `log` array, and a one-time `'init'` listener that pushes `'READY'` to `log`. Return `{ emitter, log }`.",
    examples: [
      { input: "emit('init'); emit('init'); emit('order', 101); emit('order', 102);", output: "log === ['READY', 101, 102]" }
    ],
    constraints: ["Use `require('events')`", "Use `.once()` for `'init'` and `.on()` for `'order'`"],
    hint: "const EventEmitter = require('events'); const emitter = new EventEmitter();",
    starterCode: `const EventEmitter = require('events');\n\nfunction createOrderBus() {\n  const emitter = new EventEmitter();\n  const log = [];\n  // TODO: register 'init' (once) and 'order' (on)\n  \n  return { emitter, log };\n}`,
    solutionCode: `const EventEmitter = require('events');\n\nfunction createOrderBus() {\n  const emitter = new EventEmitter();\n  const log = [];\n  emitter.once('init', () => log.push('READY'));\n  emitter.on('order', (id) => log.push(id));\n  return { emitter, log };\n}`,
    fnName: "createOrderBus",
    tests: [
      { label: "init fires only once", run: (fn) => { const { emitter, log } = fn(); emitter.emit("init"); emitter.emit("init"); return log.length === 1 && log[0] === "READY"; } },
      { label: "order fires multiple times", run: (fn) => { const { emitter, log } = fn(); emitter.emit("order", 10); emitter.emit("order", 20); return log[0] === 10 && log[1] === 20; } },
      { label: "Synchronous execution order", run: (fn) => { const { emitter, log } = fn(); emitter.emit("init"); emitter.emit("order", 1); return JSON.stringify(log) === JSON.stringify(["READY", 1]); } }
    ]
  },
  {
    id: "code-4",
    number: 4,
    title: "Safe JSON Body Handler",
    difficulty: "Easy",
    unitId: "unit-4",
    topicLabel: "HTTP & Serialization",
    description: "Write `handleJsonBody(rawBody, res)` that parses `rawBody` with `JSON.parse`. If valid and `data.name` exists, set `res.statusCode = 201`, set `Content-Type` to `application/json`, and call `res.end(JSON.stringify({ ok: true, name: data.name }))`. If invalid JSON or missing `name`, set `res.statusCode = 400` and call `res.end('Bad Request')`.",
    examples: [
      { input: `'{"name":"Asha"}'`, output: '201 -> {"ok":true,"name":"Asha"}' },
      { input: `'not-json'`, output: '400 -> "Bad Request"' }
    ],
    constraints: ["Set statusCode and header BEFORE res.end()", "Wrap JSON.parse in try/catch"],
    hint: "Use `res.setHeader('Content-Type', 'application/json')` before `res.end(...)`.",
    starterCode: `function handleJsonBody(rawBody, res) {\n  // TODO: parse JSON, validate data.name, respond 201 or 400\n  \n}`,
    solutionCode: `function handleJsonBody(rawBody, res) {\n  try {\n    const data = JSON.parse(rawBody);\n    if (!data || !data.name) {\n      res.statusCode = 400;\n      return res.end('Bad Request');\n    }\n    res.statusCode = 201;\n    res.setHeader('Content-Type', 'application/json');\n    res.end(JSON.stringify({ ok: true, name: data.name }));\n  } catch (err) {\n    res.statusCode = 400;\n    res.end('Bad Request');\n  }\n}`,
    fnName: "handleJsonBody",
    tests: [
      { label: "Valid JSON with name -> 201", run: (fn, ctx) => { const res = ctx.mockHttpRes(); fn('{"name":"Asha"}', res); return res.statusCode === 201 && res.headers["content-type"] === "application/json" && JSON.parse(res.body).name === "Asha"; } },
      { label: "Invalid JSON -> 400", run: (fn, ctx) => { const res = ctx.mockHttpRes(); fn("{bad", res); return res.statusCode === 400; } },
      { label: "Missing name -> 400", run: (fn, ctx) => { const res = ctx.mockHttpRes(); fn('{"age":20}', res); return res.statusCode === 400; } }
    ]
  },
  {
    id: "code-5",
    number: 5,
    title: "Native HTTP Router",
    difficulty: "Medium",
    unitId: "unit-5",
    topicLabel: "Routing & URLs",
    description: "Write `routeRequest(req, res)` using `new URL(req.url, 'http://localhost')`. Handle `GET /users` (200 JSON `[{ id: 1, name: 'Asha' }]`), `GET /health` (200 text `'OK'`), and everything else as `404` `'Not Found'`. Make sure `/users?limit=5` still matches `/users`!",
    examples: [
      { input: "GET /users?limit=5", output: "200 [{ id: 1, name: 'Asha' }]" },
      { input: "POST /users", output: "404 Not Found" }
    ],
    constraints: ["Use url.pathname (not raw req.url)", "Check both req.method and url.pathname"],
    hint: "const url = new URL(req.url, 'http://localhost'); if (req.method === 'GET' && url.pathname === '/users') ...",
    starterCode: `function routeRequest(req, res) {\n  const url = new URL(req.url, 'http://localhost');\n  // TODO: route GET /users, GET /health, and 404 fallback\n  \n}`,
    solutionCode: `function routeRequest(req, res) {\n  const url = new URL(req.url, 'http://localhost');\n  if (req.method === 'GET' && url.pathname === '/users') {\n    res.statusCode = 200;\n    res.setHeader('Content-Type', 'application/json');\n    return res.end(JSON.stringify([{ id: 1, name: 'Asha' }]));\n  }\n  if (req.method === 'GET' && url.pathname === '/health') {\n    res.statusCode = 200;\n    return res.end('OK');\n  }\n  res.statusCode = 404;\n  res.end('Not Found');\n}`,
    fnName: "routeRequest",
    tests: [
      { label: "GET /users?limit=5 -> 200 JSON", run: (fn, ctx) => { const res = ctx.mockHttpRes(); fn({ method: "GET", url: "/users?limit=5" }, res); return res.statusCode === 200 && JSON.parse(res.body)[0].name === "Asha"; } },
      { label: "GET /health -> 200 OK", run: (fn, ctx) => { const res = ctx.mockHttpRes(); fn({ method: "GET", url: "/health" }, res); return res.statusCode === 200 && res.body === "OK"; } },
      { label: "POST /users -> 404", run: (fn, ctx) => { const res = ctx.mockHttpRes(); fn({ method: "POST", url: "/users" }, res); return res.statusCode === 404; } }
    ]
  },
  {
    id: "code-6",
    number: 6,
    title: "Express Error-Handling Middleware",
    difficulty: "Medium",
    unitId: "unit-6",
    topicLabel: "Express Middleware",
    description: "Write an Express error-handling middleware `errorHandler(err, req, res, next)` that responds with `err.status || 500` and JSON `{ error: err.message || 'Server error' }`. Make sure the function has exactly 4 parameters!",
    examples: [
      { input: "{ status: 400, message: 'Invalid ID' }", output: "400 { error: 'Invalid ID' }" },
      { input: "new Error()", output: "500 { error: 'Server error' }" }
    ],
    constraints: ["Must declare 4 parameters: (err, req, res, next)", "Use res.status(...).json(...)"],
    hint: "Express checks `fn.length === 4` to recognize error middleware.",
    starterCode: `function errorHandler(err, req, res, next) {\n  // TODO: send status (err.status || 500) and JSON { error }\n  \n}`,
    solutionCode: `function errorHandler(err, req, res, next) {\n  const status = err.status || 500;\n  const message = err.message || 'Server error';\n  res.status(status).json({ error: message });\n}`,
    fnName: "errorHandler",
    tests: [
      { label: "Has 4 parameters (err, req, res, next)", run: (fn) => fn.length === 4 },
      { label: "Uses custom err.status & err.message", run: (fn, ctx) => { const res = ctx.mockExpressRes(); fn({ status: 400, message: "Invalid ID" }, {}, res, () => {}); return res._status === 400 && res._json.error === "Invalid ID"; } },
      { label: "Defaults to 500 & 'Server error'", run: (fn, ctx) => { const res = ctx.mockExpressRes(); fn({}, {}, res, () => {}); return res._status === 500 && res._json.error === "Server error"; } }
    ]
  },
  {
    id: "code-7",
    number: 7,
    title: "MVC Controller with Try/Catch",
    difficulty: "Medium",
    unitId: "unit-7",
    topicLabel: "REST & MVC",
    description: "Write an async MVC controller `createStudent(StudentModel)` that returns `(req, res, next) => ...`. It should call `await StudentModel.create(req.body)`. On success, return `201` with the created student JSON. On error, pass `err` to `next(err)`.",
    examples: [
      { input: "req.body = { name: 'Asha' }", output: "201 { id: 1, name: 'Asha' }" },
      { input: "Model throws Error('DB down')", output: "calls next(err)" }
    ],
    constraints: ["Must be async and wrap await in try/catch", "Forward errors via next(err)"],
    hint: "try { const s = await StudentModel.create(req.body); res.status(201).json(s); } catch (err) { next(err); }",
    starterCode: `function createStudent(StudentModel) {\n  return async (req, res, next) => {\n    // TODO: call StudentModel.create(req.body), 201 on success, next(err) on failure\n    \n  };\n}`,
    solutionCode: `function createStudent(StudentModel) {\n  return async (req, res, next) => {\n    try {\n      const student = await StudentModel.create(req.body);\n      res.status(201).json(student);\n    } catch (err) {\n      next(err);\n    }\n  };\n}`,
    fnName: "createStudent",
    tests: [
      { label: "Returns 201 with created student", run: async (fn, ctx) => { const handler = fn({ create: async (d) => ({ id: 1, ...d }) }); const res = ctx.mockExpressRes(); await handler({ body: { name: "Asha" } }, res, () => {}); return res._status === 201 && res._json.name === "Asha"; } },
      { label: "Forwards DB errors to next(err)", run: async (fn, ctx) => { const handler = fn({ create: async () => { throw new Error("DB fail"); } }); const res = ctx.mockExpressRes(); let caught = null; await handler({ body: {} }, res, (e) => { caught = e; }); return caught && caught.message === "DB fail"; } }
    ]
  },
  {
    id: "code-8",
    number: 8,
    title: "Prisma User Upsert & Read",
    difficulty: "Easy",
    unitId: "unit-8",
    topicLabel: "Prisma CRUD",
    description: "Write `seedAdmin(prisma)` that calls `await prisma.user.upsert(...)` to ensure `email: 'admin@ap.edu'` exists (if missing, create `{ name: 'Admin', email: 'admin@ap.edu', role: 'admin' }`; if exists, `update: {}`), and returns the result.",
    examples: [
      { input: "seedAdmin(prisma)", output: "Calls prisma.user.upsert with where: { email: 'admin@ap.edu' }" }
    ],
    constraints: ["Use where: { email: 'admin@ap.edu' }", "Pass update: {} and create: { ... }"],
    hint: "return prisma.user.upsert({ where: { email: 'admin@ap.edu' }, update: {}, create: { name: 'Admin', email: 'admin@ap.edu', role: 'admin' } });",
    starterCode: `async function seedAdmin(prisma) {\n  // TODO: upsert admin@ap.edu\n  \n}`,
    solutionCode: `async function seedAdmin(prisma) {\n  return prisma.user.upsert({\n    where: { email: 'admin@ap.edu' },\n    update: {},\n    create: { name: 'Admin', email: 'admin@ap.edu', role: 'admin' }\n  });\n}`,
    fnName: "seedAdmin",
    tests: [
      { label: "Calls prisma.user.upsert with unique email", run: async (fn) => { let arg = null; const prisma = { user: { upsert: async (a) => { arg = a; return a.create; } } }; await fn(prisma); return arg && arg.where.email === "admin@ap.edu" && arg.create.role === "admin"; } },
      { label: "Provides empty update object", run: async (fn) => { let arg = null; const prisma = { user: { upsert: async (a) => { arg = a; return a.create; } } }; await fn(prisma); return arg && typeof arg.update === "object" && Object.keys(arg.update).length === 0; } }
    ]
  },
  {
    id: "code-9",
    number: 9,
    title: "Prisma Paginated Query Builder",
    difficulty: "Medium",
    unitId: "unit-9",
    topicLabel: "Advanced Prisma",
    description: "Write `getPublishedAuthors(prisma, page = 1, limit = 5)` that calls `prisma.user.findMany(...)` filtering users who have `some` published post (`published: true`), including only their published posts, ordered by `{ id: 'asc' }`, with `skip` and `take` pagination.",
    examples: [
      { input: "page = 3, limit = 5", output: "skip: 10, take: 5" }
    ],
    constraints: ["Use `some: { published: true }` in top-level where", "Compute skip = (page - 1) * limit"],
    hint: "Include `{ posts: { where: { published: true } } }` so unpublished posts aren't leaked.",
    starterCode: `async function getPublishedAuthors(prisma, page = 1, limit = 5) {\n  // TODO: return prisma.user.findMany({ where, include, orderBy, skip, take })\n  \n}`,
    solutionCode: `async function getPublishedAuthors(prisma, page = 1, limit = 5) {\n  return prisma.user.findMany({\n    where: { posts: { some: { published: true } } },\n    include: { posts: { where: { published: true } } },\n    orderBy: { id: 'asc' },\n    skip: (page - 1) * limit,\n    take: limit\n  });\n}`,
    fnName: "getPublishedAuthors",
    tests: [
      { label: "Filters with posts.some.published = true", run: async (fn) => { let q = null; await fn({ user: { findMany: async (a) => { q = a; return []; } } }, 1, 5); return q?.where?.posts?.some?.published === true; } },
      { label: "Computes skip=10, take=5 for page 3", run: async (fn) => { let q = null; await fn({ user: { findMany: async (a) => { q = a; return []; } } }, 3, 5); return q?.skip === 10 && q?.take === 5; } },
      { label: "Filters nested include.posts", run: async (fn) => { let q = null; await fn({ user: { findMany: async (a) => { q = a; return []; } } }, 1, 5); return q?.include?.posts?.where?.published === true; } }
    ]
  },
  {
    id: "code-10",
    number: 10,
    title: "Session Login & Cookie Setter",
    difficulty: "Medium",
    unitId: "unit-10",
    topicLabel: "Sessions & Cookies",
    description: "Write `setSessionCookie(res, sessionId)` that calls `res.cookie('sessionId', sessionId, options)` with `httpOnly: true`, `sameSite: 'lax'`, and `maxAge: 3600000` (1 hour in ms).",
    examples: [
      { input: "setSessionCookie(res, 'sid_99')", output: "sets httpOnly, sameSite: 'lax', maxAge: 3600000" }
    ],
    constraints: ["httpOnly must be true", "maxAge is in milliseconds (3600000)"],
    hint: "res.cookie('sessionId', sessionId, { httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 1000 });",
    starterCode: `function setSessionCookie(res, sessionId) {\n  // TODO: call res.cookie with secure options\n  \n}`,
    solutionCode: `function setSessionCookie(res, sessionId) {\n  res.cookie('sessionId', sessionId, {\n    httpOnly: true,\n    sameSite: 'lax',\n    maxAge: 60 * 60 * 1000\n  });\n}`,
    fnName: "setSessionCookie",
    tests: [
      { label: "Sets cookie name 'sessionId' and value", run: (fn) => { let c = null; fn({ cookie: (n, v, o) => { c = { n, v, o }; } }, "abc"); return c && c.n === "sessionId" && c.v === "abc"; } },
      { label: "Enables httpOnly & sameSite: 'lax'", run: (fn) => { let c = null; fn({ cookie: (n, v, o) => { c = { n, v, o }; } }, "abc"); return c?.o?.httpOnly === true && c?.o?.sameSite === "lax"; } },
      { label: "Sets maxAge to 3600000 ms", run: (fn) => { let c = null; fn({ cookie: (n, v, o) => { c = { n, v, o }; } }, "abc"); return c?.o?.maxAge === 3600000; } }
    ]
  },
  {
    id: "code-11",
    number: 11,
    title: "Express JWT Auth Middleware",
    difficulty: "Medium",
    unitId: "unit-11",
    topicLabel: "JWT & Token Auth",
    description: "Implement `requireAuth(req, res, next)` that extracts the Bearer token from `req.headers.authorization`, verifies it with `jwt.verify(token, 'AP_SECRET')`, attaches the payload to `req.user`, and calls `next()`. Return `401` `{ error: 'Unauthorized' }` if missing or invalid.",
    examples: [
      { input: "Header: 'Bearer valid.jwt.token'", output: "req.user populated, next() called" },
      { input: "Header: undefined", output: "401 { error: 'Unauthorized' }" }
    ],
    constraints: ["Never call next() after sending a 401 response", "Wrap jwt.verify in try/catch"],
    hint: "Check `header && header.startsWith('Bearer ')`, slice(7), then `try { req.user = jwt.verify(...); next(); } catch { ... }`.",
    starterCode: `const jwt = require('jsonwebtoken');\n\nfunction requireAuth(req, res, next) {\n  // TODO: verify Bearer token and attach req.user\n  \n}`,
    solutionCode: `const jwt = require('jsonwebtoken');\n\nfunction requireAuth(req, res, next) {\n  const header = req.headers && req.headers.authorization;\n  if (!header || !header.startsWith('Bearer ')) {\n    return res.status(401).json({ error: 'Unauthorized' });\n  }\n  const token = header.slice(7);\n  try {\n    req.user = jwt.verify(token, 'AP_SECRET');\n    next();\n  } catch (err) {\n    return res.status(401).json({ error: 'Unauthorized' });\n  }\n}`,
    fnName: "requireAuth",
    tests: [
      { label: "Valid Bearer -> sets req.user & calls next()", run: (fn, ctx) => { const req = { headers: { authorization: "Bearer valid.token.123" } }; const res = ctx.mockExpressRes(); let called = false; fn(req, res, () => { called = true; }); return called && req.user && req.user.id === 10; } },
      { label: "Missing header -> 401 without next()", run: (fn, ctx) => { const req = { headers: {} }; const res = ctx.mockExpressRes(); let called = false; fn(req, res, () => { called = true; }); return !called && res._status === 401; } },
      { label: "Invalid/expired token -> 401", run: (fn, ctx) => { const req = { headers: { authorization: "Bearer bad.token" } }; const res = ctx.mockExpressRes(); let called = false; fn(req, res, () => { called = true; }); return !called && res._status === 401; } }
    ]
  },
  {
    id: "code-12",
    number: 12,
    title: "RBAC allowRoles Middleware",
    difficulty: "Easy",
    unitId: "unit-12",
    topicLabel: "Authorization (RBAC)",
    description: "Write a middleware factory `allowRoles(...roles)` that returns `(req, res, next) => ...`. If `req.user` is missing or `!roles.includes(req.user.role)`, return `res.status(403).json({ error: 'Forbidden' })`. Otherwise call `next()`.",
    examples: [
      { input: "allowRoles('admin', 'faculty') with req.user = { role: 'student' }", output: "403 { error: 'Forbidden' }" }
    ],
    constraints: ["Use rest parameters `...roles`", "Return 403 (not 401) when authenticated user lacks role"],
    hint: "if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });",
    starterCode: `function allowRoles(...roles) {\n  return (req, res, next) => {\n    // TODO: check req.user.role against roles\n    \n  };\n}`,
    solutionCode: `function allowRoles(...roles) {\n  return (req, res, next) => {\n    if (!req.user || !roles.includes(req.user.role)) {\n      return res.status(403).json({ error: 'Forbidden' });\n    }\n    next();\n  };\n}`,
    fnName: "allowRoles",
    tests: [
      { label: "Allows matching role", run: (fn, ctx) => { const mw = fn("admin", "faculty"); const res = ctx.mockExpressRes(); let ok = false; mw({ user: { role: "faculty" } }, res, () => { ok = true; }); return ok; } },
      { label: "Rejects unauthorized role with 403", run: (fn, ctx) => { const mw = fn("admin"); const res = ctx.mockExpressRes(); let ok = false; mw({ user: { role: "student" } }, res, () => { ok = true; }); return !ok && res._status === 403; } }
    ]
  },
  {
    id: "code-13",
    number: 13,
    title: "OAuth State Validator",
    difficulty: "Medium",
    unitId: "unit-13",
    topicLabel: "OAuth 2.0",
    description: "Write `validateOAuthCallback(query, expectedState)` that checks if `query.code` is present and `query.state === expectedState`. Return `{ ok: true, code: query.code }` if valid, or `{ ok: false, status: 400, error: 'Invalid OAuth state or code' }` otherwise.",
    examples: [
      { input: "query={ code:'c1', state:'xyz' }, expected='xyz'", output: "{ ok: true, code: 'c1' }" },
      { input: "query={ code:'c1', state:'evil' }, expected='xyz'", output: "{ ok: false, status: 400, error: 'Invalid OAuth state or code' }" }
    ],
    constraints: ["Both code and matching state must be verified", "Prevents CSRF on OAuth callback"],
    hint: "if (!query || !query.code || !expectedState || query.state !== expectedState) ...",
    starterCode: `function validateOAuthCallback(query, expectedState) {\n  // TODO: validate query.code and query.state === expectedState\n  \n}`,
    solutionCode: `function validateOAuthCallback(query, expectedState) {\n  if (!query || !query.code || !expectedState || query.state !== expectedState) {\n    return { ok: false, status: 400, error: 'Invalid OAuth state or code' };\n  }\n  return { ok: true, code: query.code };\n}`,
    fnName: "validateOAuthCallback",
    tests: [
      { label: "Accepts valid code & matching state", run: (fn) => { const r = fn({ code: "abc", state: "s1" }, "s1"); return r.ok === true && r.code === "abc"; } },
      { label: "Rejects mismatched state (CSRF)", run: (fn) => { const r = fn({ code: "abc", state: "wrong" }, "s1"); return r.ok === false && r.status === 400; } },
      { label: "Rejects missing code", run: (fn) => { const r = fn({ state: "s1" }, "s1"); return r.ok === false && r.status === 400; } }
    ]
  },
  {
    id: "code-14",
    number: 14,
    title: "Socket.IO Room Chat Handler",
    difficulty: "Hard",
    unitId: "unit-14",
    topicLabel: "WebSockets & Socket.IO",
    description: "Write `setupChatSocket(io, socket)` that listens for:\n1) `'join'` with `room` -> calls `socket.join(room)`\n2) `'chat'` with `{ room, message }` -> broadcasts `'chat'` with `message` to everyone in `room` EXCLUDING the sender (`socket.to(room).emit('chat', message)`).",
    examples: [
      { input: "socket emits 'join' 'secA', then 'chat' { room:'secA', message:'Hi' }", output: "socket.to('secA').emit('chat', 'Hi')" }
    ],
    constraints: ["Use socket.to(room).emit(...) to exclude sender", "Do not use io.emit()"],
    hint: "socket.on('join', (room) => socket.join(room)); socket.on('chat', ({ room, message }) => socket.to(room).emit('chat', message));",
    starterCode: `function setupChatSocket(io, socket) {\n  // TODO: handle 'join' and 'chat' events\n  \n}`,
    solutionCode: `function setupChatSocket(io, socket) {\n  socket.on('join', (room) => {\n    socket.join(room);\n  });\n  socket.on('chat', ({ room, message }) => {\n    socket.to(room).emit('chat', message);\n  });\n}`,
    fnName: "setupChatSocket",
    tests: [
      { label: "Joins room on 'join' event", run: (fn, ctx) => { const { io, socket, joined } = ctx.mockSocket(); fn(io, socket); socket._trigger("join", "sectionA"); return joined.includes("sectionA"); } },
      { label: "Broadcasts to room excluding sender", run: (fn, ctx) => { const { io, socket, roomEmits } = ctx.mockSocket(); fn(io, socket); socket._trigger("chat", { room: "sectionA", message: "Hi!" }); return roomEmits.some(e => e.room === "sectionA" && e.event === "chat" && e.data === "Hi!"); } }
    ]
  }
];
