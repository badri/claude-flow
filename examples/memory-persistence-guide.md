# Memory Persistence Guide

## Why Memory Matters

In complex projects, agents need to share:
- **API contracts** between backend and frontend
- **Database schemas** across migrations and services
- **Component interfaces** for consistency
- **Design decisions** across sessions
- **Test results** to avoid rework

Without persistence, every agent starts from scratch. With it, they build on each other's work.

---

## How Memory Works in claude-flow

### The Memory Hierarchy

```
┌─────────────────────────────────────┐
│  Session Memory (In-Memory)         │  ← Current session only
│  - Fast access                      │
│  - Lost on session end              │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Persistent Memory (Disk)           │  ← Survives sessions
│  - .claude-flow/memory/             │
│  - Available across sessions        │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│  Global Memory (Cross-Project)      │  ← All projects
│  - ~/.claude-flow/global/           │
│  - Shared patterns & learnings      │
└─────────────────────────────────────┘
```

---

## Basic Memory Operations

### Storing Data

```bash
# Store a simple value
npx claude-flow hooks memory-store \
  --key "swarm/api/base-url" \
  --value "https://api.example.com"

# Store complex object (JSON)
npx claude-flow hooks memory-store \
  --key "swarm/db/schema" \
  --value '{
    "users": {
      "id": "uuid",
      "email": "string",
      "created_at": "timestamp"
    }
  }'

# Store file contents
npx claude-flow hooks post-edit \
  --file "api/routes.js" \
  --memory-key "swarm/api/routes"
```

### Retrieving Data

```bash
# Retrieve a value
npx claude-flow hooks memory-retrieve \
  --key "swarm/api/base-url"

# Restore entire session context
npx claude-flow hooks session-restore \
  --session-id "swarm-fullstack"

# This loads ALL memory from that session:
# - swarm/api/routes
# - swarm/db/schema
# - swarm/frontend/components
# etc.
```

---

## Memory Namespacing

Use consistent namespacing to organize memory:

```
swarm/
  ├── api/
  │   ├── contract          # API specification
  │   ├── routes            # Route definitions
  │   └── base-url          # Configuration
  ├── db/
  │   ├── schema            # Database schema
  │   ├── migrations        # Migration history
  │   └── seed-data         # Test data
  ├── frontend/
  │   ├── components        # Component registry
  │   ├── routes            # Frontend routes
  │   └── state-shape       # Redux/state structure
  └── shared/
      ├── types             # Shared TypeScript types
      ├── constants         # Shared constants
      └── config            # Shared configuration
```

---

## Practical Patterns

### Pattern 1: API Contract Sharing

**Backend Agent** (stores contract):
```typescript
// After creating routes.js
const apiContract = {
  endpoints: [
    { method: 'GET', path: '/api/users', response: 'User[]' },
    { method: 'POST', path: '/api/users', body: 'CreateUserDto' },
  ],
  types: {
    User: { id: 'string', email: 'string' },
    CreateUserDto: { email: 'string', password: 'string' },
  }
};

// Store in memory
execSync(`npx claude-flow hooks memory-store \
  --key "swarm/api/contract" \
  --value '${JSON.stringify(apiContract)}'`);
```

**Frontend Agent** (retrieves contract):
```typescript
// Restore session to get API contract
execSync('npx claude-flow hooks session-restore --session-id "swarm-fullstack"');

// Now generate TypeScript client
const contract = JSON.parse(
  execSync('npx claude-flow hooks memory-retrieve --key "swarm/api/contract"').toString()
);

// Generate client code from contract
const client = generateAPIClient(contract);
```

### Pattern 2: Database Schema Evolution

**Migration Agent** (stores schema):
```sql
-- migrations/001_users.sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Store schema definition
```

```bash
npx claude-flow hooks post-edit \
  --file "migrations/001_users.sql" \
  --memory-key "swarm/db/schema/users"
```

**ORM Agent** (generates models from schema):
```typescript
// Retrieve schema
const userSchema = execSync(
  'npx claude-flow hooks memory-retrieve --key "swarm/db/schema/users"'
).toString();

// Generate ORM model
interface User {
  id: string;
  email: string;
  createdAt: Date;
}
```

### Pattern 3: Component Registry

**UI Library Agent** (registers components):
```bash
# After creating Button.tsx
npx claude-flow hooks memory-store \
  --key "swarm/components/Button" \
  --value '{
    "path": "src/components/Button.tsx",
    "props": {
      "variant": "primary | secondary | danger",
      "size": "sm | md | lg",
      "onClick": "() => void"
    },
    "usage": "<Button variant=\"primary\" size=\"md\">Click me</Button>"
  }'
```

**App Developer Agent** (discovers available components):
```bash
# List all components
npx claude-flow hooks memory-list --pattern "swarm/components/*"

# Output:
# - swarm/components/Button
# - swarm/components/Input
# - swarm/components/Modal
# etc.
```

---

## Session Management

### Creating a Session

```bash
# Sessions are created automatically, but you can name them
npx claude-flow hooks session-start \
  --session-id "swarm-auth-feature" \
  --description "Building authentication system"
```

### Restoring a Session

```bash
# Restore all memory from previous session
npx claude-flow hooks session-restore \
  --session-id "swarm-auth-feature"

# Now all agents have access to:
# - Previous API contracts
# - Database schemas
# - Component definitions
# - Test results
```

### Exporting Session Data

```bash
# Export session for sharing with team
npx claude-flow hooks session-export \
  --session-id "swarm-auth-feature" \
  --output "session-exports/auth-feature.json"

# Another developer imports it
npx claude-flow hooks session-import \
  --file "session-exports/auth-feature.json"
```

---

## Memory in Agent Instructions

### Template for Agents

```javascript
Task("Backend Engineer", `
  Build user authentication API.

  MEMORY PROTOCOL:
  1. Before starting:
     npx claude-flow hooks session-restore --session-id "swarm-auth"

  2. After creating routes:
     npx claude-flow hooks post-edit \\
       --file "api/auth.js" \\
       --memory-key "swarm/api/auth-routes"

  3. Store API contract:
     npx claude-flow hooks memory-store \\
       --key "swarm/api/auth-contract" \\
       --value '<JSON contract>'

  4. After completion:
     npx claude-flow hooks post-task --task-id "backend-auth"
`, "backend-dev")
```

---

## Advanced: AgentDB Integration

claude-flow can integrate with AgentDB for vector-based semantic memory:

### Storing Semantic Memory

```typescript
import { AgentDB } from 'agentdb';

const db = new AgentDB();

// Store decision with embedding
await db.store({
  id: 'decision-auth-method',
  content: 'We chose JWT over sessions because the app is stateless and needs mobile support',
  embedding: await db.embed('authentication decision JWT vs sessions'),
  metadata: {
    type: 'decision',
    project: 'fullstack-app',
    date: Date.now()
  }
});

// Store in claude-flow memory too
execSync(`npx claude-flow hooks memory-store \\
  --key "swarm/decisions/auth-method" \\
  --value "JWT for stateless authentication"`);
```

### Semantic Search

```typescript
// Later, agents can search semantically
const results = await db.search(
  'How did we decide to handle authentication?',
  { limit: 3 }
);

// Result: Finds "decision-auth-method" even though query uses different words
```

---

## Memory Cleanup

### Auto-Cleanup (Recommended)

```json
// .claude-flow/config.json
{
  "memory": {
    "autoCleanup": true,
    "retentionDays": 30,
    "keepKeys": [
      "swarm/api/contract",      // Always keep API contracts
      "swarm/db/schema/*",       // Keep all schemas
      "swarm/decisions/*"        // Keep all decisions
    ]
  }
}
```

### Manual Cleanup

```bash
# Remove old session data
npx claude-flow hooks memory-cleanup \
  --older-than "30d"

# Remove specific key
npx claude-flow hooks memory-delete \
  --key "swarm/temp/debug-info"

# Clear entire namespace
npx claude-flow hooks memory-delete \
  --pattern "swarm/temp/*"
```

---

## Best Practices

### 1. Use Descriptive Keys
```bash
# ✅ Good
swarm/api/auth/jwt-config
swarm/db/schema/users-v2
swarm/frontend/routes/authenticated

# ❌ Bad
temp-data
xyz
data123
```

### 2. Version Important Data
```bash
# Store with version
swarm/api/contract/v1
swarm/api/contract/v2
swarm/api/contract/latest  # Pointer to current version
```

### 3. Store Metadata
```json
{
  "value": "actual data",
  "metadata": {
    "createdBy": "backend-agent",
    "createdAt": "2025-11-08T10:30:00Z",
    "version": "1.0",
    "relatedKeys": ["swarm/db/schema/users"]
  }
}
```

### 4. Cross-Reference Related Data
```json
{
  "api-contract": {
    "endpoints": [...],
    "relatedSchema": "swarm/db/schema/users",
    "tests": "swarm/tests/api/auth-tests"
  }
}
```

---

## Troubleshooting

### Memory Not Persisting

```bash
# Check if session is active
npx claude-flow hooks session-status

# Verify memory directory
ls -la .claude-flow/memory/

# Check for write permissions
chmod -R u+w .claude-flow/
```

### Can't Retrieve Data

```bash
# List all keys
npx claude-flow hooks memory-list

# Search for pattern
npx claude-flow hooks memory-list --pattern "swarm/api/*"

# Check specific key exists
npx claude-flow hooks memory-retrieve --key "swarm/api/contract" || echo "Not found"
```

### Memory Growing Too Large

```bash
# Check memory size
du -sh .claude-flow/memory/

# Run cleanup
npx claude-flow hooks memory-cleanup --older-than "7d"

# Compress old sessions
npx claude-flow hooks session-archive --older-than "30d"
```

---

## Quick Reference

### Essential Commands

```bash
# Store
npx claude-flow hooks memory-store --key "key" --value "value"

# Retrieve
npx claude-flow hooks memory-retrieve --key "key"

# List
npx claude-flow hooks memory-list --pattern "swarm/*"

# Session restore
npx claude-flow hooks session-restore --session-id "session-name"

# Cleanup
npx claude-flow hooks memory-cleanup --older-than "30d"
```

### Common Memory Keys

- `swarm/api/contract` - API specification
- `swarm/db/schema/*` - Database schemas
- `swarm/frontend/routes` - Frontend routing
- `swarm/shared/types` - Shared TypeScript types
- `swarm/decisions/*` - Architecture decisions
- `swarm/tests/*` - Test results and coverage
