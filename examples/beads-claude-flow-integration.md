# Beads + claude-flow Integration: The Ultimate Workflow

## Why Use Both?

**Beads (bd)** = Long-term project memory & task dependencies
**claude-flow** = Real-time agent coordination & parallel execution
**TodoWrite** = Immediate session progress visibility

They solve **different problems** and work together beautifully.

---

## The Complete Workflow

### Week 1, Session 1: Planning

#### 1. Create Beads for High-Level Tasks

```bash
# Initialize beads for your project
bd init

# Create top-level feature bead
bd create "Implement user authentication system" \
  --labels feature,auth \
  --estimate 3d

# Output: Created bd-a1b2

# Break down into sub-tasks with dependencies
bd create "Design database schema for users" \
  --parent bd-a1b2 \
  --labels design,database \
  --estimate 2h

# Output: Created bd-c3d4

bd create "Implement JWT token generation" \
  --parent bd-a1b2 \
  --blocks bd-c3d4 \
  --labels backend,security \
  --estimate 4h

# Output: Created bd-e5f6

bd create "Build React login UI" \
  --parent bd-a1b2 \
  --blocks bd-e5f6 \
  --labels frontend \
  --estimate 3h

# Output: Created bd-g7h8

# Check dependency graph
bd graph bd-a1b2
```

**Output:**
```
bd-a1b2: Implement user authentication system [feature,auth]
├── bd-c3d4: Design database schema for users [design,database] ✓ READY
├── bd-e5f6: Implement JWT token generation [backend,security] (blocked by bd-c3d4)
└── bd-g7h8: Build React login UI [frontend] (blocked by bd-e5f6)
```

#### 2. Use claude-flow SPARC for Architecture Decisions

```javascript
// Start SPARC specification phase
Task("Specification Agent", `
  We're working on bead bd-a1b2: "Implement user authentication system"

  Before implementation, run interactive specification to decide:
  - JWT structure and claims
  - Token storage (cookies vs localStorage)
  - Database choice and ORM
  - Password hashing strategy
  - Session management approach

  Save all decisions to:
  - .claude-flow/decisions/bd-a1b2.json
  - Update bead with decision summary: bd update bd-a1b2 --note "Architectural decisions made"
`, "specification")
```

**Result**: User makes informed decisions, stored in both claude-flow memory AND bead notes.

---

### Week 1, Session 1: Implementation

#### 3. Work on Ready Beads with claude-flow

```bash
# Check what's ready to work on
bd ready

# Output:
# bd-c3d4: Design database schema for users [design,database]
# Status: Ready (no blockers)
```

#### 4. Assign Bead to Current Session

```bash
# Start working on the ready bead
bd start bd-c3d4
```

#### 5. Use claude-flow to Execute the Bead

```javascript
// Spawn agent to work on the bead
Task("Database Architect", `
  Working on bead bd-c3d4: "Design database schema for users"

  Requirements from bd-a1b2 decisions (.claude-flow/decisions/bd-a1b2.json):
  - Database: PostgreSQL
  - ORM: Drizzle
  - Password: bcrypt with 12 rounds

  Tasks:
  1. Design user schema with Drizzle
  2. Add email, password_hash, created_at, updated_at fields
  3. Create migration files
  4. Document schema in memory for other agents

  After completion:
  - Store schema in memory: swarm/db/schema/users
  - Update bead: bd update bd-c3d4 --note "Schema designed with Drizzle"
  - Mark complete: bd close bd-c3d4
`, "system-architect")

// TodoWrite tracks progress in real-time (for this session only)
TodoWrite { todos: [
  {content: "Design user table schema", status: "in_progress"},
  {content: "Create Drizzle migration", status: "pending"},
  {content: "Document in memory", status: "pending"},
  {content: "Update bead bd-c3d4", status: "pending"}
]}
```

#### 6. Agent Completes Work

After agent finishes:
```bash
# Agent runs these commands
bd update bd-c3d4 --note "Drizzle schema created: users table with email, password_hash, roles"
bd close bd-c3d4

# Check updated graph
bd graph bd-a1b2
```

**Output:**
```
bd-a1b2: Implement user authentication system [feature,auth]
├── bd-c3d4: Design database schema for users [CLOSED] ✓
├── bd-e5f6: Implement JWT token generation ✓ READY (was blocked, now unblocked!)
└── bd-g7h8: Build React login UI (blocked by bd-e5f6)
```

---

### Week 1, Session 2: Parallel Execution

#### 7. Multiple Agents Work on Related Beads

```bash
# Check ready beads
bd ready

# Output:
# bd-e5f6: Implement JWT token generation [backend,security]
# Status: Ready (bd-c3d4 completed)

# Start multiple related beads
bd start bd-e5f6
```

#### 8. Use claude-flow for Parallel Implementation

```javascript
// Spawn MULTIPLE agents in parallel (claude-flow's strength!)
[Single Message - Parallel Agents]:

  Task("Backend JWT Engineer", `
    Working on bead bd-e5f6: "Implement JWT token generation"

    Retrieve from memory:
    - swarm/db/schema/users (designed in bd-c3d4)

    Implement:
    - JWT generation with custom claims
    - Token verification middleware
    - Refresh token rotation

    After completion:
    - Store auth contract in memory: swarm/api/auth
    - Update bead: bd update bd-e5f6 --note "JWT implemented with RS256"
    - Close bead: bd close bd-e5f6
  `, "backend-dev")

  Task("Test Engineer", `
    Write tests for bead bd-e5f6 (in parallel!)

    Retrieve from memory:
    - swarm/api/auth (being created by Backend engineer)

    Write:
    - Unit tests for token generation
    - Integration tests for auth flow
    - Security tests for token validation

    Create new bead for test coverage:
    - bd create "Achieve 90% test coverage for auth" --parent bd-a1b2
  `, "tester")

  Task("Documentation Agent", `
    Document authentication system (in parallel!)

    Create API docs for JWT endpoints
    Update project README
    Store in memory: swarm/docs/auth

    Create bead if needed:
    - bd create "Complete API documentation" --related bd-a1b2
  `, "reviewer")

  TodoWrite { todos: [
    {content: "Backend: Implement JWT generation", status: "in_progress"},
    {content: "Backend: Add token verification", status: "pending"},
    {content: "Tests: Write unit tests", status: "in_progress"},
    {content: "Tests: Write integration tests", status: "pending"},
    {content: "Docs: Create API documentation", status: "in_progress"}
  ]}
```

**Result**:
- **3 agents work simultaneously** on bead bd-e5f6 and related tasks
- **claude-flow memory** ensures they coordinate (backend shares contract → tests use it)
- **TodoWrite** shows real-time progress for this session
- **Beads** tracks completion and unblocks next task (bd-g7h8)

---

### Week 2, Session 1: Continuity Across Sessions

#### 9. Agent Restores Context from Beads

```bash
# You come back a week later, different machine
bd sync  # Pull latest from git

# Check what's ready to work on
bd ready

# Output:
# bd-g7h8: Build React login UI [frontend]
# Status: Ready (bd-e5f6 completed last week)

# Check history to understand context
bd show bd-g7h8 --full
```

**Output:**
```
bd-g7h8: Build React login UI
Parent: bd-a1b2 (Implement user authentication system)
Blocked by: bd-e5f6 (Implement JWT token generation) [CLOSED]
Labels: frontend
Estimate: 3h
Created: 2025-11-01 by lakshminp
Started: <not started>

Notes:
  bd-e5f6 closed: "JWT implemented with RS256, refresh tokens ready"
  bd-c3d4 closed: "Drizzle schema created: users table with email, password_hash, roles"

Dependencies resolved. Ready to work.
```

#### 10. Resume with claude-flow Memory

```javascript
Task("Frontend Engineer", `
  Working on bead bd-g7h8: "Build React login UI"

  RESTORE CONTEXT:
  - npx claude-flow hooks session-restore --session-id "bd-a1b2"
  - Retrieve from memory: swarm/api/auth (JWT contract from bd-e5f6)
  - Retrieve from memory: swarm/db/schema/users (schema from bd-c3d4)

  Build:
  - React login form
  - Register form
  - Protected route wrapper
  - API client using exact JWT contract from memory

  After completion:
  - bd close bd-g7h8
  - bd close bd-a1b2 (parent feature complete!)
`, "coder")
```

**Result**: Agent has full context from previous sessions via beads + claude-flow memory!

---

## Integration Patterns

### Pattern 1: Bead-Driven SPARC

```javascript
// For each ready bead, run SPARC if needed
bd ready  // Returns bd-x1y2

// Specification phase
Task("Spec Agent", "Run spec for bead bd-x1y2, save decisions", "specification")

// Architecture phase
Task("Arch Agent", "Design architecture for bead bd-x1y2", "architecture")

// Implementation phase (parallel agents via claude-flow)
Task("Agent 1", "Implement bead bd-x1y2 part 1", "coder")
Task("Agent 2", "Implement bead bd-x1y2 part 2", "coder")

// Close bead when done
bd close bd-x1y2
```

### Pattern 2: Automatic Bead Creation from Agent Discovery

```javascript
Task("Exploration Agent", `
  Explore codebase for technical debt.

  For each issue discovered:
  1. Create a bead with: bd create "Fix: <issue>" --labels tech-debt
  2. Store issue details in memory
  3. Link related beads with --related

  This builds a backlog automatically.
`, "code-analyzer")
```

### Pattern 3: Cross-Session Memory via Beads

```bash
# Agent stores progress in bead notes
bd update bd-x1y2 --note "API contract: POST /api/auth/login, returns {token, user}"

# Days later, another session
bd show bd-x1y2 --notes  # Agent reads the note
# Now knows exact API contract without re-reading code!
```

---

## Decision Matrix: When to Use What?

| Scenario | Beads | claude-flow | TodoWrite |
|----------|-------|-------------|-----------|
| Plan multi-week project | ✅ Yes | ❌ No | ❌ No |
| Track dependencies | ✅ Yes | ❌ No | ❌ No |
| Spawn parallel agents | ❌ No | ✅ Yes | ⚠️ Optional |
| Share memory between agents | ❌ No | ✅ Yes | ❌ No |
| Make architectural decisions | ❌ No | ✅ Yes (SPARC) | ❌ No |
| Show real-time progress | ❌ No | ❌ No | ✅ Yes |
| Persist across sessions | ✅ Yes (git) | ✅ Yes (memory) | ❌ No |
| Sync across machines | ✅ Yes (git) | ⚠️ Manual | ❌ No |
| Audit trail | ✅ Yes | ⚠️ Limited | ❌ No |
| Discovery/filing new work | ✅ Yes | ❌ No | ❌ No |

---

## Recommended Setup

### Project Initialization

```bash
# 1. Initialize beads for task tracking
bd init

# 2. Install claude-flow for agent coordination
npm install -g claude-flow@alpha

# 3. Add claude-flow MCP to Claude Code
claude mcp add claude-flow npx claude-flow@alpha mcp start

# 4. Create your first epic bead
bd create "Build authentication system" --labels feature,epic
```

### Daily Workflow

```bash
# Morning: Check what's ready to work on
bd ready

# Start working on a ready bead
bd start bd-xyz

# Use Claude Code + claude-flow to implement it
# (Claude will use TodoWrite automatically for progress)

# End of session: Update and close beads
bd update bd-xyz --note "Implemented X, Y, Z"
bd close bd-xyz

# Sync to git for other machines/agents
bd sync
```

---

## Example: Real Blog Post Project

Let's say you're building your follow-up blog post demo app:

### Step 1: Create Beads (10 minutes)

```bash
bd init

# Epic
bd create "Build demo app for blog post" --labels epic,blog
# Output: bd-a1a1

# Features
bd create "Interactive specification phase" --parent bd-a1a1
# Output: bd-b2b2

bd create "Parallel agent implementation" --parent bd-a1a1 --blocks bd-b2b2
# Output: bd-c3c3

bd create "Write blog post comparing approaches" --parent bd-a1a1 --blocks bd-c3c3
# Output: bd-d4d4

# Sub-tasks
bd create "Run SPARC spec phase with user decisions" --parent bd-b2b2
# Output: bd-e5e5

bd create "Generate architecture.json from decisions" --parent bd-b2b2 --blocks bd-e5e5
# Output: bd-f6f6

bd create "Spawn 5 parallel agents for implementation" --parent bd-c3c3
# Output: bd-g7g7

bd create "Document time savings vs sequential" --parent bd-c3c3 --blocks bd-g7g7
# Output: bd-h8h8
```

### Step 2: Work Through Beads with claude-flow (Your Sessions)

```bash
# Session 1: Specification
bd ready  # Returns bd-e5e5
bd start bd-e5e5

# In Claude Code chat:
"Work on bead bd-e5e5: Run SPARC specification phase for demo app.
Ask me architectural decisions interactively."

# Claude uses claude-flow SPARC + TodoWrite for progress
# After completion:
bd close bd-e5e5

# Session 2: Architecture (days later, different machine)
bd sync  # Pull latest
bd ready  # Returns bd-f6f6 (unblocked!)
bd start bd-f6f6

"Work on bead bd-f6f6: Generate architecture from my decisions"

bd close bd-f6f6

# Session 3: Implementation
bd ready  # Returns bd-g7g7
bd start bd-g7g7

"Work on bead bd-g7g7: Spawn 5 parallel agents to implement the app"
# Claude uses claude-flow for parallel execution + TodoWrite for real-time progress

bd close bd-g7g7
```

### Step 3: Write Blog Post

```bash
bd ready  # Returns bd-d4d4

# All previous work is tracked in bead notes!
bd graph bd-a1a1 --show-notes

# You have a complete audit trail for your blog post
```

---

## Benefits of Integration

### 1. **Long-term Memory** (Beads)
- Dependencies tracked across weeks
- Git-backed, survives machine changes
- Audit trail for blog posts/documentation

### 2. **Real-time Coordination** (claude-flow)
- Parallel agent execution (3-4x faster)
- Memory sharing between agents
- Architectural decision tracking

### 3. **User Visibility** (TodoWrite)
- Know what Claude is doing RIGHT NOW
- Progress bars for current work
- Disposable after session

### 4. **Together**
- **Beads**: "What should I work on?" → "bd-x1y2 is ready"
- **claude-flow**: "How do I build it?" → "Spawn 5 agents in parallel"
- **TodoWrite**: "What's happening now?" → "Agent 3 is writing tests"

---

## Your Blog Post Structure Suggestion

### Part 1: The Problem (Your First Article)
- Autonomous AI makes bad architectural decisions
- Expensive to refactor later

### Part 2: The Solution Demo (This Article)
1. **Beads** for long-term task planning
2. **claude-flow SPARC** for interactive specification
3. **Parallel agents** for implementation
4. **TodoWrite** for real-time visibility
5. **Complete example** with time comparisons

### Part 3: Results
- Time saved: 3-4x faster
- Control gained: 100% (you made ALL decisions)
- Context preserved: Beads + memory = perfect handoffs

---

## Quick Reference

```bash
# Start new project
bd init
bd create "My feature" --labels feature

# Daily workflow
bd ready                          # What can I work on?
bd start bd-xyz                   # Start working
# (Use Claude Code + claude-flow)
bd close bd-xyz                   # Mark done

# Cross-session
bd sync                           # Sync via git
bd graph bd-xyz                   # Visualize dependencies
bd show bd-xyz --full             # Full context

# Integration with claude-flow
"Work on bead bd-xyz using SPARC methodology"
# Claude will:
# 1. Use TodoWrite for real-time progress
# 2. Use claude-flow for parallel agents
# 3. Update bead when complete
```

**Bottom line**: Keep using beads! It's perfect for what it does. Add claude-flow for agent coordination and SPARC methodology. They're designed to work together.
