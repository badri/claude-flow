# Full-Stack Development Workflow with claude-flow

## Simple Approach (No Coordination)

Just spawn agents in parallel - they work independently:

```javascript
// Single message - all agents at once
Task("Backend", "Build Express API with auth endpoints", "backend-dev")
Task("Frontend", "Create login/register UI", "coder")
Task("Tests", "Write API integration tests", "tester")

TodoWrite { todos: [
  {content: "Backend: Implement auth API", status: "in_progress"},
  {content: "Frontend: Build login form", status: "in_progress"},
  {content: "Tests: Write integration tests", status: "pending"}
]}
```

**When to use**: Medium complexity, agents don't need to share much context

---

## Advanced Approach (With Coordination)

Agents coordinate through shared memory and hooks:

### Step 1: Initialize Coordination
```javascript
[Single Message - Setup]:
  mcp__claude-flow__swarm_init {
    topology: "mesh",  // Peer-to-peer coordination
    maxAgents: 5
  }

  // Define agent types for coordination
  mcp__claude-flow__agent_spawn { type: "backend-dev" }
  mcp__claude-flow__agent_spawn { type: "coder" }
  mcp__claude-flow__agent_spawn { type: "system-architect" }
```

### Step 2: Spawn Real Agents with Coordination Instructions
```javascript
[Single Message - Execution]:
  Task("Backend Engineer", `
    Build Express REST API with:
    - User authentication (JWT)
    - PostgreSQL integration
    - Rate limiting

    COORDINATION:
    - Run: npx claude-flow hooks post-edit --file "api/routes.js" --memory-key "swarm/api/contract"
    - Store API contract in memory for frontend
  `, "backend-dev")

  Task("Frontend Engineer", `
    Create React application with:
    - Login/Register forms
    - Protected routes
    - API client setup

    COORDINATION:
    - Run: npx claude-flow hooks session-restore --session-id "swarm-fullstack"
    - Retrieve API contract from memory
    - Use exact endpoint signatures
  `, "coder")

  Task("Database Architect", `
    Design PostgreSQL schema:
    - Users table with auth fields
    - Sessions table
    - Migrations

    COORDINATION:
    - Store schema in memory key "swarm/db/schema"
  `, "system-architect")

  Task("Test Engineer", `
    Write comprehensive tests:
    - Auth flow integration tests
    - API endpoint tests
    - UI component tests

    COORDINATION:
    - Retrieve API contract and schema from memory
  `, "tester")

  // All todos batched together
  TodoWrite { todos: [
    {content: "Backend: Setup Express server", status: "in_progress"},
    {content: "Backend: Implement JWT auth", status: "pending"},
    {content: "Backend: Connect PostgreSQL", status: "pending"},
    {content: "Frontend: Setup React app", status: "in_progress"},
    {content: "Frontend: Build auth UI", status: "pending"},
    {content: "Database: Create schema", status: "in_progress"},
    {content: "Database: Write migrations", status: "pending"},
    {content: "Tests: Write integration tests", status: "pending"}
  ]}
```

**When to use**: Complex systems where agents need to share contracts, schemas, or state

---

## How Coordination Works Behind the Scenes

### Hooks Protocol (Automatic with Instructions)

**Backend Agent**:
```bash
# Before work
npx claude-flow hooks pre-task --description "Building API"
npx claude-flow hooks session-restore --session-id "swarm-fullstack"

# After creating routes
npx claude-flow hooks post-edit --file "api/routes.js" \
  --memory-key "swarm/api/contract"

# After completion
npx claude-flow hooks post-task --task-id "backend-api"
```

**Frontend Agent**:
```bash
# Restore session to get API contract
npx claude-flow hooks session-restore --session-id "swarm-fullstack"
# Now has access to exact API endpoints!

# After creating components
npx claude-flow hooks post-edit --file "src/App.jsx" \
  --memory-key "swarm/frontend/components"
```

---

## Memory Persistence Example

### Backend stores API contract:
```json
// Memory key: "swarm/api/contract"
{
  "endpoints": [
    {"method": "POST", "path": "/api/auth/register", "body": {"email": "string", "password": "string"}},
    {"method": "POST", "path": "/api/auth/login", "body": {"email": "string", "password": "string"}},
    {"method": "GET", "path": "/api/user/profile", "headers": {"Authorization": "Bearer <token>"}}
  ],
  "responses": {
    "/api/auth/register": {"success": {"token": "string", "user": "object"}},
    "/api/auth/login": {"success": {"token": "string", "user": "object"}}
  }
}
```

### Frontend retrieves and uses it:
```javascript
// Frontend agent reads from memory and generates:
const api = {
  register: (email, password) =>
    fetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),

  login: (email, password) =>
    fetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })
}
```

**Result**: Perfect API client, no manual coordination needed!

---

## Performance Comparison

### Without claude-flow (Sequential):
```
Backend (10 min) → Frontend (8 min) → DB (5 min) → Tests (7 min) = 30 minutes
```

### With claude-flow (Parallel):
```
Backend (10 min)
Frontend (8 min)  } All running simultaneously
DB (5 min)
Tests (7 min)

= 10 minutes (limited by longest task)
= 3x faster!
```

---

## Key Takeaways

1. **Always batch in single messages**: TodoWrite, Task calls, file operations
2. **Use coordination when agents need to share**: API contracts, schemas, state
3. **Skip coordination for independent work**: Bug fixes, isolated features
4. **Memory keys namespace by swarm**: `swarm/[agent]/[resource]`
5. **Hooks run automatically**: Agents just need instructions to use them
