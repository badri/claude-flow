# Getting Started with claude-flow: Simple to Advanced

## TL;DR - When Should You Use claude-flow?

| Your Task | Use claude-flow? | Why |
|-----------|-----------------|-----|
| Fix a bug in one file | ❌ No | Just use Claude directly - faster |
| Add a small feature (1-3 files) | ⚠️ Maybe | Only if you want parallel testing/docs |
| Build full-stack feature (5+ files) | ✅ Yes | Parallel execution saves 2-4x time |
| Multi-service architecture | ✅ Definitely | Coordination prevents integration issues |
| Refactor entire codebase | ✅ Definitely | Agents coordinate changes across files |

**Rule of thumb**: If your task involves 3+ agents working on related but independent subtasks, use claude-flow.

---

## Level 0: No claude-flow (Baseline)

Just use Claude Code directly:

```
User: "Add user authentication"
Claude: [Builds backend → then frontend → then tests → then docs]
Time: 30 minutes (sequential)
```

**When to use**: Simple, single-concern tasks

---

## Level 1: Basic Parallelization (No Coordination)

Spawn multiple agents to work simultaneously:

### Example: Basic Feature Development

```javascript
// Single message - spawn 3 agents in parallel
Task("Backend Dev", "Build Express API with JWT auth", "backend-dev")
Task("Frontend Dev", "Create React login form", "coder")
Task("Test Engineer", "Write integration tests", "tester")

TodoWrite { todos: [
  {content: "Backend: Build auth API", status: "in_progress"},
  {content: "Frontend: Create login UI", status: "in_progress"},
  {content: "Tests: Integration tests", status: "in_progress"}
]}
```

**Result**:
- Agents work simultaneously
- No coordination between them
- **Time: ~12 minutes** (3x faster than sequential)
- **Trade-off**: You might need to manually sync their work

**When to use**:
- Tasks are mostly independent
- Manual integration is acceptable
- Speed > perfect coordination

---

## Level 2: Basic Coordination (Memory Sharing)

Agents share context through hooks:

### Example: Coordinated Full-Stack Development

```javascript
[Single Message]:
  Task("Backend Engineer", `
    Build Express API with JWT authentication.

    AFTER CREATING ROUTES:
    npx claude-flow hooks post-edit \\
      --file "api/routes.js" \\
      --memory-key "swarm/api/contract"

    This stores the API contract for the frontend team.
  `, "backend-dev")

  Task("Frontend Engineer", `
    Create React login/register UI.

    BEFORE STARTING:
    npx claude-flow hooks session-restore --session-id "swarm-auth"

    This retrieves the API contract from backend.
    Use exact endpoint signatures from memory.
  `, "coder")

  Task("Test Engineer", `
    Write integration tests.

    BEFORE STARTING:
    npx claude-flow hooks session-restore --session-id "swarm-auth"

    Test against actual API contract from memory.
  `, "tester")

  TodoWrite { todos: [
    {content: "Backend: Setup Express server", status: "in_progress"},
    {content: "Backend: Implement JWT auth", status: "pending"},
    {content: "Frontend: Setup React app", status: "in_progress"},
    {content: "Frontend: Build auth UI", status: "pending"},
    {content: "Tests: Write integration tests", status: "pending"}
  ]}
```

**Result**:
- Agents work simultaneously
- Backend shares API contract → Frontend uses it
- No manual synchronization needed
- **Time: ~12 minutes** (same speed as Level 1)
- **Bonus**: Perfect integration, no mismatches

**When to use**:
- Agents need to share contracts/schemas
- Integration correctness matters
- You want automated coordination

---

## Level 3: Advanced Orchestration (MCP + Coordination)

Use MCP tools to set up sophisticated coordination patterns:

### Example: Multi-Service Architecture

```javascript
// Step 1: Initialize swarm coordination
[Single Message - Setup]:
  mcp__claude-flow__swarm_init {
    topology: "mesh",
    maxAgents: 6,
    session: "microservices-app"
  }

// Step 2: Spawn coordinated agents
[Single Message - Execution]:
  Task("Auth Service", `
    Build authentication microservice (Node.js):
    - JWT token generation
    - User registration/login
    - PostgreSQL integration

    COORDINATION:
    - Before: npx claude-flow hooks session-restore --session-id "microservices-app"
    - After: Store API contract in memory key "swarm/services/auth/contract"
  `, "backend-dev")

  Task("User Service", `
    Build user profile microservice (Node.js):
    - User CRUD operations
    - Profile management
    - MongoDB integration

    COORDINATION:
    - Restore session to get auth contract
    - Store user service contract in memory
  `, "backend-dev")

  Task("API Gateway", `
    Build API Gateway (Express):
    - Route requests to services
    - Authentication middleware
    - Rate limiting

    COORDINATION:
    - Restore session to get ALL service contracts
    - Generate routing table from memory
  `, "system-architect")

  Task("Frontend App", `
    Build React SPA:
    - Login/Register flows
    - User profile dashboard
    - API client integration

    COORDINATION:
    - Restore session to get gateway contract
    - Generate TypeScript client from contracts
  `, "coder")

  Task("Integration Tests", `
    Write comprehensive test suite:
    - Service-to-service communication
    - End-to-end user flows
    - Load testing

    COORDINATION:
    - Restore ALL service contracts
    - Test actual contract implementations
  `, "tester")

  Task("DevOps Engineer", `
    Setup infrastructure:
    - Docker Compose for local dev
    - Kubernetes manifests
    - CI/CD pipeline

    COORDINATION:
    - Restore service metadata
    - Auto-configure container networking
  `, "cicd-engineer")

  TodoWrite { todos: [
    {content: "Auth Service: Build core auth logic", status: "in_progress"},
    {content: "Auth Service: PostgreSQL integration", status: "pending"},
    {content: "User Service: Build profile CRUD", status: "in_progress"},
    {content: "User Service: MongoDB integration", status: "pending"},
    {content: "API Gateway: Setup routing", status: "in_progress"},
    {content: "API Gateway: Add middleware", status: "pending"},
    {content: "Frontend: Build auth UI", status: "pending"},
    {content: "Frontend: Build profile UI", status: "pending"},
    {content: "Tests: Service integration tests", status: "pending"},
    {content: "DevOps: Docker Compose setup", status: "in_progress"}
  ]}
```

**Result**:
- **6 agents** working simultaneously
- **Mesh topology**: All agents coordinate peer-to-peer
- **Memory sharing**: Each service stores contracts → others consume
- **Time: ~15 minutes** (vs 60+ minutes sequential)
- **Bonus**: Zero integration bugs, everything synced

**When to use**:
- Complex multi-service systems
- Multiple teams working together
- Integration correctness is critical
- You need audit trails of decisions

---

## Side-by-Side Comparison

### Task: "Build a full-stack authentication system"

#### No claude-flow (Sequential)
```
User: "Build auth system"

Claude:
1. Builds backend API (15 min)
2. Builds frontend UI (12 min)
3. Writes tests (10 min)
4. Writes docs (5 min)

Total: 42 minutes
```

#### Level 1: Basic Parallelization
```javascript
Task("Backend", "Build API", "backend-dev")
Task("Frontend", "Build UI", "coder")
Task("Tests", "Write tests", "tester")
Task("Docs", "Write docs", "reviewer")

Total: 15 minutes (limited by longest task)
Speed: 2.8x faster
Integration: Manual sync needed
```

#### Level 2: Coordinated Parallelization
```javascript
Task("Backend", "Build API + store contract", "backend-dev")
Task("Frontend", "Build UI + retrieve contract", "coder")
Task("Tests", "Test against contract", "tester")

Total: 15 minutes
Speed: 2.8x faster
Integration: Automatic, zero bugs
```

#### Level 3: Advanced Orchestration
```javascript
mcp__claude-flow__swarm_init { topology: "mesh" }

Task("Auth Service", "...", "backend-dev")
Task("User Service", "...", "backend-dev")
Task("API Gateway", "...", "system-architect")
Task("Frontend", "...", "coder")
Task("Tests", "...", "tester")
Task("DevOps", "...", "cicd-engineer")

Total: 18 minutes (more complex system)
Speed: 3.3x faster than sequential (60+ min)
Integration: Perfect coordination across 6 services
Memory: All decisions/contracts persisted
```

---

## Decision Tree: Which Level?

```
Start: "I have a task"
  │
  ├─ Is it a single file bug fix?
  │  └─ [No claude-flow] Just use Claude
  │
  ├─ Is it 2-5 files, mostly independent?
  │  └─ [Level 1] Basic parallelization
  │
  ├─ Is it 3-10 files, need integration?
  │  └─ [Level 2] Coordinated parallelization
  │
  └─ Is it multi-service/complex architecture?
     └─ [Level 3] Advanced orchestration
```

---

## Quick Setup

### Installation
```bash
# Install claude-flow
npm install -g claude-flow@alpha

# Add MCP server to Claude Code
claude mcp add claude-flow npx claude-flow@alpha mcp start
```

### First Run (Level 1)
```javascript
// Just spawn agents in parallel!
Task("Coder", "Build feature X", "coder")
Task("Tester", "Test feature X", "tester")
```

### Level Up to Level 2
```javascript
// Add hook instructions to agents
Task("Backend", `
  Build API.
  After: npx claude-flow hooks post-edit --file "api.js" --memory-key "swarm/api/contract"
`, "backend-dev")

Task("Frontend", `
  Build UI.
  Before: npx claude-flow hooks session-restore --session-id "swarm-app"
`, "coder")
```

### Level Up to Level 3
```javascript
// Initialize swarm first
mcp__claude-flow__swarm_init { topology: "mesh", maxAgents: 5 }

// Then spawn coordinated agents
Task("Agent 1", "...", "type1")
Task("Agent 2", "...", "type2")
// etc.
```

---

## Common Questions

### "Do I always need MCP tools?"
**No!** Levels 1 and 2 work perfectly with just Claude Code's Task tool.
MCP is only for Level 3 advanced orchestration.

### "What if I don't know all the tasks upfront?"
Start with Level 1, spawn initial agents. As they work and discover new tasks, spawn more agents in follow-up messages.

### "Can I mix levels?"
Yes! Start simple (Level 1), add coordination where needed (Level 2), use MCP for specific complex parts (Level 3).

### "What if an agent fails?"
Agents are independent. If one fails, others continue. Fix the failed one and re-run just that agent.

---

## Real-World Example: E-commerce Platform

### Level 1 Approach (Simple)
```javascript
Task("Product API", "Build product CRUD", "backend-dev")
Task("Order API", "Build order processing", "backend-dev")
Task("Frontend", "Build product pages", "coder")
Task("Tests", "Write tests", "tester")

// Manual integration needed
```

### Level 2 Approach (Better)
```javascript
Task("Product Service", `
  Build product microservice.
  Store API contract in memory for frontend.
`, "backend-dev")

Task("Order Service", `
  Build order microservice.
  Retrieve product contract from memory.
  Store order contract.
`, "backend-dev")

Task("Frontend", `
  Build e-commerce UI.
  Retrieve both service contracts.
  Generate TypeScript clients.
`, "coder")

// Automatic integration!
```

### Level 3 Approach (Enterprise)
```javascript
mcp__claude-flow__swarm_init { topology: "hierarchical", maxAgents: 10 }

// Queen agent coordinates 10 specialized workers:
// - Product service
// - Order service
// - Payment service
// - Inventory service
// - Notification service
// - API Gateway
// - Frontend SPA
// - Admin dashboard
// - Testing suite
// - DevOps/Infrastructure

// All coordinated through memory and hooks
```

---

## Next Steps

1. **Try Level 1**: Just spawn 2-3 agents on your next task
2. **Add hooks**: Move to Level 2 when you need coordination
3. **Scale up**: Use Level 3 for complex projects
4. **Extend**: Build custom agents for your workflow

**Remember**: Start simple, scale as needed!
