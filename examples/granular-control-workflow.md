# Granular Control with claude-flow: Interactive Specification

## The Problem with Autonomous AI

When you say "build a todo app," AI makes hundreds of decisions:
- JWT structure
- Token rotation strategy
- UI library choice
- Database ORM
- Email provider
- Testing framework
- Deployment target

**Issue**: These decisions are hard to change later. Swapping ORMs = days of refactoring.

## The Solution: SPARC + Interactive Agents

claude-flow's SPARC methodology provides the missing **interactive specification phase** before any code is written.

---

## The Right Workflow: Design → Decide → Execute

### Phase 1: Specification (You Control All Decisions)

```javascript
// Spawn a specification agent to ASK YOU about architecture
Task("Specification Architect", `
  We're building a todo application. Before writing ANY code, create an
  interactive specification that asks the user to make these decisions:

  **Authentication**:
  - JWT structure: Standard claims vs custom payload?
  - Token rotation: Simple refresh vs sliding sessions?
  - Storage: HTTP-only cookies vs localStorage?

  **Frontend**:
  - UI library: shadcn/ui vs Material-UI vs Chakra UI?
  - State management: Context API vs Zustand vs Redux?
  - Form handling: React Hook Form vs Formik vs uncontrolled?

  **Backend**:
  - Database: PostgreSQL vs MySQL vs MongoDB?
  - ORM: Prisma vs Drizzle vs Kysely vs TypeORM?
  - API style: REST vs GraphQL vs tRPC?

  **Infrastructure**:
  - Email: SendGrid vs Resend vs Postmark?
  - File storage: S3 vs Cloudinary vs local?
  - Deployment: Vercel vs Railway vs AWS vs Docker?

  **Testing**:
  - Unit tests: Vitest vs Jest?
  - E2E tests: Playwright vs Cypress?
  - Coverage target: 80% vs 90%?

  For EACH decision:
  1. Explain the tradeoffs
  2. Recommend based on project size/needs
  3. Ask user to choose
  4. Document choice in .claude-flow/decisions.json

  DO NOT write any code yet. Only create the specification.
`, "specification")
```

**Result**: You get a questionnaire with expert explanations, then YOU make informed choices.

### Phase 2: Architecture (Design Based on Your Decisions)

```javascript
// After specification is complete, design the system
Task("System Architect", `
  Using the decisions documented in .claude-flow/decisions.json:

  User chose:
  - JWT: Custom payload with roles array
  - ORM: Drizzle (for type safety + performance)
  - UI: shadcn/ui (for customization)
  - Email: Resend (for developer experience)
  - Deployment: Vercel (for simplicity)

  Design the complete system architecture:
  1. Database schema with Drizzle
  2. API endpoint structure
  3. Component hierarchy
  4. Authentication flow
  5. File structure

  Store architecture in .claude-flow/architecture.json
  DO NOT implement yet. Only create the design.
`, "architecture")
```

**Result**: Complete architecture aligned with YOUR decisions.

### Phase 3: Parallel Implementation (Agents Follow Your Spec)

```javascript
// NOW spawn implementation agents with exact specifications
[Single Message - All Agents]:

  Task("Database Engineer", `
    Implement database layer using Drizzle (user's choice).

    Specification: .claude-flow/architecture.json#database
    - User schema with roles array
    - Todo schema with user foreign key
    - Drizzle migrations

    Store schema in memory: swarm/db/schema
  `, "backend-dev")

  Task("Auth Engineer", `
    Implement JWT authentication (user's custom payload choice).

    Specification: .claude-flow/architecture.json#auth
    - Custom JWT with { userId, email, roles[] }
    - HTTP-only cookie storage (user's choice)
    - Refresh token rotation

    Store auth contract in memory: swarm/api/auth-contract
  `, "backend-dev")

  Task("API Engineer", `
    Implement REST API (user's choice over GraphQL).

    Specification: .claude-flow/architecture.json#api
    Retrieve from memory:
    - swarm/db/schema (database structure)
    - swarm/api/auth-contract (auth endpoints)

    Build:
    - Todo CRUD endpoints
    - User endpoints
    - Validation middleware

    Store API contract in memory: swarm/api/rest-contract
  `, "backend-dev")

  Task("Frontend Engineer", `
    Implement React UI with shadcn/ui (user's choice).

    Specification: .claude-flow/architecture.json#frontend
    Retrieve from memory:
    - swarm/api/rest-contract (API endpoints)
    - swarm/api/auth-contract (auth flow)

    Build:
    - shadcn/ui components (Button, Input, Card, etc.)
    - Todo list with CRUD operations
    - Login/register forms
    - Context API state management (user's choice)

    Use React Hook Form (user's choice) for form handling.
  `, "coder")

  Task("Test Engineer", `
    Write comprehensive tests using Vitest (user's choice).

    Specification: .claude-flow/architecture.json#testing
    Target: 90% coverage (user's choice)

    Retrieve from memory:
    - swarm/api/rest-contract
    - swarm/db/schema

    Write:
    - Unit tests for all API endpoints
    - Integration tests for auth flow
    - Component tests for UI
    - E2E tests with Playwright (user's choice)
  `, "tester")

  Task("DevOps Engineer", `
    Setup deployment to Vercel (user's choice).

    Specification: .claude-flow/architecture.json#deployment

    Configure:
    - vercel.json
    - Environment variables
    - Build scripts
    - Database connection (PostgreSQL on Vercel)
    - Email setup (Resend API keys)
  `, "cicd-engineer")

  TodoWrite { todos: [
    {content: "Database: Implement Drizzle schema", status: "in_progress"},
    {content: "Database: Create migrations", status: "pending"},
    {content: "Auth: Implement JWT with custom payload", status: "in_progress"},
    {content: "Auth: Setup HTTP-only cookies", status: "pending"},
    {content: "API: Build REST endpoints", status: "in_progress"},
    {content: "API: Add validation middleware", status: "pending"},
    {content: "Frontend: Setup shadcn/ui", status: "in_progress"},
    {content: "Frontend: Build todo CRUD UI", status: "pending"},
    {content: "Frontend: Implement auth forms", status: "pending"},
    {content: "Tests: Write unit tests (Vitest)", status: "pending"},
    {content: "Tests: Write E2E tests (Playwright)", status: "pending"},
    {content: "DevOps: Configure Vercel deployment", status: "pending"}
  ]}
```

**Result**:
- All agents implement YOUR exact specifications
- No autonomous decisions
- Coordinated through memory
- 3-4x faster than sequential
- Zero architectural misalignment

---

## The Decision Document Pattern

### .claude-flow/decisions.json (Human-Approved Choices)

```json
{
  "project": "todo-app",
  "decidedAt": "2025-11-08T10:30:00Z",
  "decisions": {
    "authentication": {
      "jwtStructure": {
        "choice": "custom-payload",
        "rationale": "Need role-based permissions for admin features",
        "payload": {
          "userId": "uuid",
          "email": "string",
          "roles": "string[]"
        }
      },
      "tokenRotation": {
        "choice": "refresh-token-rotation",
        "rationale": "Better security for long-lived sessions",
        "accessTokenTTL": "15m",
        "refreshTokenTTL": "7d"
      },
      "storage": {
        "choice": "http-only-cookies",
        "rationale": "XSS protection more important than mobile app support"
      }
    },
    "frontend": {
      "uiLibrary": {
        "choice": "shadcn/ui",
        "rationale": "Need full customization, willing to trade convenience",
        "rejected": ["Material-UI (too opinionated)", "Chakra UI (bundle size)"]
      },
      "stateManagement": {
        "choice": "context-api",
        "rationale": "App is simple, avoid Redux boilerplate",
        "escalationPath": "Switch to Zustand if state grows complex"
      },
      "formHandling": {
        "choice": "react-hook-form",
        "rationale": "Best performance, great DX"
      }
    },
    "backend": {
      "database": {
        "choice": "postgresql",
        "rationale": "ACID compliance for todos, may add complex queries later"
      },
      "orm": {
        "choice": "drizzle",
        "rationale": "Type safety + performance, edge-compatible for future",
        "rejected": [
          "Prisma (slower, larger bundle)",
          "TypeORM (outdated patterns)",
          "Kysely (too low-level)"
        ]
      },
      "apiStyle": {
        "choice": "rest",
        "rationale": "Simple CRUD, no need for GraphQL complexity",
        "escalationPath": "Add GraphQL later if frontend needs flexible queries"
      }
    },
    "infrastructure": {
      "email": {
        "choice": "resend",
        "rationale": "Best DX, generous free tier, React Email integration"
      },
      "storage": {
        "choice": "vercel-blob",
        "rationale": "Integrated with deployment platform, simple API"
      },
      "deployment": {
        "choice": "vercel",
        "rationale": "Zero-config for Next.js, great DX, free tier adequate"
      }
    },
    "testing": {
      "unitTests": {
        "choice": "vitest",
        "rationale": "Faster than Jest, native ESM support"
      },
      "e2eTests": {
        "choice": "playwright",
        "rationale": "Better stability than Cypress, multi-browser support"
      },
      "coverageTarget": {
        "choice": "90%",
        "rationale": "Critical app, want high confidence"
      }
    }
  }
}
```

### .claude-flow/architecture.json (Generated from Decisions)

```json
{
  "project": "todo-app",
  "version": "1.0.0",
  "generatedFrom": ".claude-flow/decisions.json",

  "database": {
    "provider": "postgresql",
    "orm": "drizzle",
    "schemas": {
      "users": {
        "fields": {
          "id": { "type": "uuid", "primaryKey": true },
          "email": { "type": "text", "unique": true },
          "passwordHash": { "type": "text" },
          "roles": { "type": "text[]", "default": ["user"] },
          "createdAt": { "type": "timestamp", "default": "now()" }
        },
        "indexes": ["email"]
      },
      "todos": {
        "fields": {
          "id": { "type": "uuid", "primaryKey": true },
          "userId": { "type": "uuid", "references": "users.id" },
          "title": { "type": "text" },
          "completed": { "type": "boolean", "default": false },
          "createdAt": { "type": "timestamp", "default": "now()" }
        },
        "indexes": ["userId", "completed"]
      }
    }
  },

  "auth": {
    "strategy": "jwt-with-refresh",
    "jwt": {
      "payload": {
        "userId": "uuid from users table",
        "email": "user email",
        "roles": "array of role strings"
      },
      "accessToken": {
        "expiresIn": "15m",
        "storage": "http-only cookie"
      },
      "refreshToken": {
        "expiresIn": "7d",
        "storage": "http-only cookie",
        "rotation": true
      }
    },
    "endpoints": [
      "POST /api/auth/register",
      "POST /api/auth/login",
      "POST /api/auth/refresh",
      "POST /api/auth/logout"
    ]
  },

  "api": {
    "style": "rest",
    "baseUrl": "/api",
    "endpoints": {
      "todos": [
        "GET /api/todos (list user's todos)",
        "POST /api/todos (create todo)",
        "PATCH /api/todos/:id (update todo)",
        "DELETE /api/todos/:id (delete todo)"
      ],
      "users": [
        "GET /api/users/me (get current user)",
        "PATCH /api/users/me (update profile)"
      ]
    },
    "validation": "zod schemas",
    "errorHandling": "RFC 7807 Problem Details"
  },

  "frontend": {
    "framework": "react",
    "uiLibrary": "shadcn/ui",
    "stateManagement": "context-api",
    "formHandling": "react-hook-form",
    "components": {
      "pages": [
        "LoginPage",
        "RegisterPage",
        "TodoListPage",
        "ProfilePage"
      ],
      "features": [
        "TodoList (displays todos)",
        "TodoItem (individual todo with actions)",
        "AddTodoForm (create new todo)",
        "AuthForms (login/register)"
      ],
      "shared": [
        "Button (shadcn/ui)",
        "Input (shadcn/ui)",
        "Card (shadcn/ui)",
        "Checkbox (shadcn/ui)"
      ]
    },
    "routing": "react-router v6",
    "apiClient": "fetch with custom wrapper"
  },

  "testing": {
    "unit": {
      "framework": "vitest",
      "coverage": "90%",
      "focus": ["API endpoints", "Auth logic", "Database queries"]
    },
    "integration": {
      "framework": "vitest",
      "focus": ["Auth flow", "Todo CRUD flow"]
    },
    "e2e": {
      "framework": "playwright",
      "browsers": ["chromium", "firefox", "webkit"],
      "focus": ["User registration → login → create todo → logout"]
    }
  },

  "deployment": {
    "platform": "vercel",
    "database": "vercel-postgres",
    "storage": "vercel-blob",
    "email": "resend",
    "envVars": [
      "DATABASE_URL",
      "JWT_SECRET",
      "RESEND_API_KEY",
      "NEXT_PUBLIC_API_URL"
    ]
  }
}
```

---

## Comparison: Autonomous vs Interactive Specification

### ❌ Autonomous (Current AI Tools)

```
User: "Build a todo app"

AI: *autonomously chooses*
- Prisma ORM
- Material-UI
- SendGrid
- Jest
- AWS deployment

User (2 weeks later): "Actually, I need Drizzle and shadcn/ui"
AI: "That requires rewriting 60% of the codebase"
Time lost: Days of refactoring
```

### ✅ Interactive Specification (claude-flow SPARC)

```
User: "Build a todo app"

PHASE 1 - SPECIFICATION:
Claude: "Let me ask you about critical decisions first..."

Questions:
1. ORM choice? (Prisma vs Drizzle vs Kysely)
   Recommendation: Drizzle for type safety + performance
   You choose: Drizzle ✓

2. UI library? (shadcn/ui vs Material-UI vs Chakra)
   Recommendation: shadcn/ui for full customization
   You choose: shadcn/ui ✓

3. Email provider? (SendGrid vs Resend vs Postmark)
   Recommendation: Resend for DX
   You choose: Resend ✓

[etc. for all 8+ decision areas]

Decisions saved to: .claude-flow/decisions.json

PHASE 2 - ARCHITECTURE:
Claude: "Generating architecture based on your choices..."
Architecture saved to: .claude-flow/architecture.json

PHASE 3 - IMPLEMENTATION:
Claude: "Spawning 6 agents to implement your spec in parallel..."
[All agents follow YOUR decisions, no autonomous choices]

Result:
✓ Exactly what you wanted
✓ Built 3x faster
✓ No refactoring needed
✓ You understand every decision
```

---

## Advanced: Decision Tracking Across Sessions

### Problem: Forgetting Why Decisions Were Made

```bash
# 3 months later...
Developer: "Why did we choose Drizzle over Prisma again?"
# *digs through git history, Slack, docs*
```

### Solution: Decision Memory

```bash
# All decisions stored in memory with rationale
npx claude-flow hooks memory-retrieve --key "swarm/decisions/orm-choice"

# Output:
{
  "decision": "drizzle",
  "date": "2025-11-08",
  "decidedBy": "lakshminp",
  "rationale": "Type safety + performance, edge-compatible for future Vercel deployments",
  "alternatives": {
    "prisma": "Rejected: slower query engine, larger bundle size",
    "typeorm": "Rejected: outdated active record pattern",
    "kysely": "Rejected: too low-level, want better DX"
  },
  "escalationPath": "Switch to Kysely only if we need complex raw SQL queries"
}
```

---

## Interactive Specification Agent (Reference Implementation)

```typescript
// This is what a specification agent does internally
class SpecificationAgent {
  async execute(task: string): Promise<void> {
    console.log("🎯 Starting interactive specification...");

    // 1. Identify decision areas
    const decisionAreas = this.identifyDecisions(task);

    // 2. For each area, ask user to choose
    const decisions = {};
    for (const area of decisionAreas) {
      const choice = await this.askUserDecision(area);
      decisions[area.name] = choice;
    }

    // 3. Save decisions
    await this.saveDecisions(decisions);

    // 4. Generate architecture from decisions
    const architecture = this.generateArchitecture(decisions);
    await this.saveArchitecture(architecture);

    console.log("✅ Specification complete! Ready for implementation.");
  }

  async askUserDecision(area: DecisionArea): Promise<Decision> {
    // Uses Claude Code's AskUserQuestion tool
    return await askUser({
      question: area.question,
      options: area.options.map(opt => ({
        label: opt.name,
        description: opt.tradeoffs
      })),
      recommendation: area.recommendation
    });
  }
}
```

---

## Getting Started with Interactive Specification

### 1. Run Specification Phase

```bash
# In Claude Code chat:
"I want to build a todo app. Before you write any code, let's go through
an interactive specification phase where I make all the architectural decisions."
```

### 2. Answer Questions

Claude will ask about:
- Authentication strategy
- Database choice
- ORM selection
- UI library
- Email provider
- Testing framework
- Deployment target
- etc.

### 3. Review Architecture

Claude generates `.claude-flow/architecture.json` based on your choices.

### 4. Approve Implementation

Once you approve the architecture, Claude spawns parallel agents that implement YOUR exact specification.

---

## Key Takeaway

**claude-flow solves the "autonomous decision problem" through SPARC**:

1. **Specification**: Human makes ALL architectural decisions
2. **Pseudocode**: Algorithm design (human-approved)
3. **Architecture**: System design (human-approved)
4. **Refinement**: TDD implementation (agents follow spec)
5. **Completion**: Integration (agents coordinate)

**Result**: AI speed + Human control = Production-ready code aligned with your needs
