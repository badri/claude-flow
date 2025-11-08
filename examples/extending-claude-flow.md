# Extending claude-flow: Custom Agents, Hooks, and Topologies

## Overview

claude-flow is designed to be extended! Here are the main extension points:

1. **Custom Agents** - Add specialized agent types
2. **Custom Hooks** - Intercept operations for automation
3. **Custom Topologies** - Define coordination patterns
4. **Custom Memory Patterns** - Persistent storage strategies

---

## 1. Creating Custom Agents

### Structure
```
src/agents/
  ├── custom-agent-name.ts
  └── index.ts (register your agent)
```

### Example: Creating a "Database Migration Agent"

```typescript
// src/agents/migration-specialist.ts

export interface MigrationAgentConfig {
  database: 'postgresql' | 'mysql' | 'mongodb';
  generateRollback: boolean;
  testDataSeeding: boolean;
}

export class MigrationSpecialist {
  constructor(private config: MigrationAgentConfig) {}

  async execute(task: string): Promise<void> {
    console.log(`🗄️  Migration Specialist starting: ${task}`);

    // Your agent's specialized logic
    await this.analyzeSchemaChanges();
    await this.generateMigrations();
    if (this.config.generateRollback) {
      await this.generateRollbacks();
    }
    if (this.config.testDataSeeding) {
      await this.seedTestData();
    }

    // Store results in memory for other agents
    await this.storeInMemory();
  }

  private async analyzeSchemaChanges(): Promise<void> {
    // Implementation
  }

  private async generateMigrations(): Promise<void> {
    // Create migration files
  }

  private async generateRollbacks(): Promise<void> {
    // Create rollback logic
  }

  private async seedTestData(): Promise<void> {
    // Generate test data
  }

  private async storeInMemory(): Promise<void> {
    // Store schema info for other agents
    const { execSync } = require('child_process');
    execSync('npx claude-flow hooks post-edit --file "db/migrations/001.sql" --memory-key "swarm/db/latest-migration"');
  }
}
```

### Register Your Agent

```typescript
// src/agents/index.ts

import { MigrationSpecialist } from './migration-specialist';

export const AGENT_TYPES = {
  // ... existing agents
  'migration-specialist': MigrationSpecialist,
};

export function createAgent(type: string, config: any) {
  const AgentClass = AGENT_TYPES[type];
  if (!AgentClass) {
    throw new Error(`Unknown agent type: ${type}`);
  }
  return new AgentClass(config);
}
```

### Use Your Custom Agent

```javascript
// Now available via Task tool!
Task("Migration Expert", `
  Create database migrations for user authentication:
  - Users table
  - Sessions table
  - Include rollback scripts
  - Generate test data

  Store schema in memory for other agents.
`, "migration-specialist")
```

---

## 2. Creating Custom Hooks

### Hook Types

1. **Pre-Task** - Before agent starts work
2. **Post-Task** - After agent completes
3. **Pre-Edit** - Before file modification
4. **Post-Edit** - After file modification
5. **Session-Start** - Beginning of session
6. **Session-End** - End of session

### Example: Auto-Documentation Hook

```typescript
// src/hooks/auto-doc.ts

export async function postEditAutoDoc(file: string, content: string): Promise<void> {
  // Automatically generate documentation for code files
  if (file.endsWith('.ts') || file.endsWith('.js')) {
    const docs = await generateDocumentation(content);
    const docFile = file.replace(/\.(ts|js)$/, '.md');

    await writeFile(docFile, docs);
    console.log(`📝 Auto-generated docs: ${docFile}`);
  }
}

async function generateDocumentation(code: string): Promise<string> {
  // Use AST parsing to extract functions, classes, etc.
  // Generate markdown documentation
  return `# API Documentation\n\n...`;
}
```

### Register Hook

```typescript
// src/hooks/index.ts

import { postEditAutoDoc } from './auto-doc';

export const HOOKS = {
  'post-edit': [
    // ... existing hooks
    postEditAutoDoc,
  ],
};
```

### Hook Configuration

```json
// .claude-flow/hooks.json
{
  "post-edit": {
    "enabled": true,
    "hooks": [
      "auto-format",
      "auto-doc",
      "neural-train"
    ]
  }
}
```

---

## 3. Creating Custom Topologies

### Available Topologies
- **Hierarchical** - Queen delegates to workers
- **Mesh** - Peer-to-peer coordination
- **Adaptive** - Dynamic switching based on task
- **Pipeline** - Sequential processing
- **Star** - Central coordinator

### Example: Custom "Review Board" Topology

```typescript
// src/swarm/topologies/review-board.ts

export class ReviewBoardTopology {
  private leadReviewer: Agent;
  private reviewers: Agent[] = [];

  async initialize(config: TopologyConfig): Promise<void> {
    // Lead reviewer coordinates others
    this.leadReviewer = await this.spawnAgent('lead-reviewer');

    // Spawn specialized reviewers
    this.reviewers = await Promise.all([
      this.spawnAgent('security-reviewer'),
      this.spawnAgent('performance-reviewer'),
      this.spawnAgent('accessibility-reviewer'),
      this.spawnAgent('code-quality-reviewer'),
    ]);
  }

  async executeTask(task: string): Promise<void> {
    // Lead assigns work to specialized reviewers
    const assignments = this.leadReviewer.delegate(task, this.reviewers);

    // All reviewers work in parallel
    const results = await Promise.all(
      assignments.map(a => a.reviewer.execute(a.subtask))
    );

    // Lead synthesizes feedback
    const finalReport = this.leadReviewer.synthesize(results);

    // Store in memory
    await this.storeResults(finalReport);
  }
}
```

### Register Topology

```typescript
// src/swarm/topologies/index.ts

import { ReviewBoardTopology } from './review-board';

export const TOPOLOGIES = {
  hierarchical: HierarchicalTopology,
  mesh: MeshTopology,
  adaptive: AdaptiveTopology,
  'review-board': ReviewBoardTopology, // Your custom topology!
};
```

### Use Custom Topology

```javascript
// Initialize with your topology
mcp__claude-flow__swarm_init {
  topology: "review-board",
  maxAgents: 5
}

// Lead reviewer spawns and coordinates specialized reviewers
Task("Lead Reviewer", "Coordinate comprehensive code review", "lead-reviewer")
```

---

## 4. Custom Memory Patterns

### Example: Context-Aware Memory

```typescript
// src/memory/context-aware.ts

export class ContextAwareMemory {
  private contexts: Map<string, any> = new Map();

  async store(key: string, value: any, context: string[]): Promise<void> {
    // Store with context tags
    this.contexts.set(key, {
      value,
      context,
      timestamp: Date.now(),
    });

    // Also store in global memory
    await this.persistToGlobal(key, value);
  }

  async retrieve(contextQuery: string[]): Promise<any[]> {
    // Retrieve all entries matching context tags
    return Array.from(this.contexts.values())
      .filter(entry =>
        contextQuery.some(tag => entry.context.includes(tag))
      )
      .map(entry => entry.value);
  }

  private async persistToGlobal(key: string, value: any): Promise<void> {
    // Use claude-flow hooks to persist
    const { execSync } = require('child_process');
    execSync(`npx claude-flow hooks memory-store --key "${key}" --value '${JSON.stringify(value)}'`);
  }
}
```

### Use Custom Memory

```javascript
Task("Backend Agent", `
  Build API endpoints.

  Store API contract using context tags:
  - context: ["api", "backend", "v1"]
  - memory-key: "swarm/api/contract"
`, "backend-dev")

Task("Frontend Agent", `
  Build UI components.

  Retrieve from memory using context: ["api", "backend"]
  This gets the API contract automatically!
`, "coder")
```

---

## 5. Complete Custom Agent Example

Let's build a complete **"API Contract Generator"** agent:

```typescript
// src/agents/api-contract-generator.ts

import { execSync } from 'child_process';
import * as fs from 'fs/promises';

export interface APIContractConfig {
  inputFormat: 'openapi' | 'graphql' | 'grpc';
  outputFormats: ('typescript' | 'python' | 'rust')[];
  generateTests: boolean;
}

export class APIContractGenerator {
  constructor(private config: APIContractConfig) {}

  async execute(task: string): Promise<void> {
    console.log(`📜 API Contract Generator: ${task}`);

    // 1. Restore session to get context
    this.runHook('session-restore', '--session-id "swarm-api"');

    // 2. Parse input specification
    const spec = await this.parseSpecification();

    // 3. Generate client code for each language
    for (const lang of this.config.outputFormats) {
      await this.generateClientCode(spec, lang);
    }

    // 4. Generate tests if requested
    if (this.config.generateTests) {
      await this.generateTests(spec);
    }

    // 5. Store contract in memory
    await this.storeContract(spec);

    // 6. Complete task
    this.runHook('post-task', '--task-id "api-contract-generation"');
  }

  private async parseSpecification(): Promise<any> {
    // Parse OpenAPI/GraphQL/gRPC spec
    const specFile = await fs.readFile('api/spec.yaml', 'utf-8');
    return this.parseSpec(specFile, this.config.inputFormat);
  }

  private async generateClientCode(spec: any, language: string): Promise<void> {
    console.log(`  Generating ${language} client...`);

    const code = this.generateCode(spec, language);
    const filename = `clients/${language}/api-client.${this.getExtension(language)}`;

    await fs.writeFile(filename, code);

    // Hook: Post-edit to store in memory
    this.runHook('post-edit', `--file "${filename}" --memory-key "swarm/clients/${language}"`);
  }

  private async generateTests(spec: any): Promise<void> {
    console.log(`  Generating integration tests...`);
    // Generate test suite
  }

  private async storeContract(spec: any): Promise<void> {
    // Store full API contract for other agents
    const contract = JSON.stringify(spec, null, 2);
    await fs.writeFile('.claude-flow/api-contract.json', contract);

    this.runHook('post-edit',
      '--file ".claude-flow/api-contract.json" --memory-key "swarm/api/contract"'
    );
  }

  private runHook(hook: string, args: string): void {
    execSync(`npx claude-flow hooks ${hook} ${args}`);
  }

  private parseSpec(content: string, format: string): any {
    // Implementation based on format
    return {};
  }

  private generateCode(spec: any, language: string): string {
    // Code generation logic
    return `// ${language} API client`;
  }

  private getExtension(language: string): string {
    const extensions = {
      typescript: 'ts',
      python: 'py',
      rust: 'rs',
    };
    return extensions[language] || 'txt';
  }
}
```

### Use It in Your Workflow

```javascript
Task("API Contract Generator", `
  Generate API clients from OpenAPI spec:
  - Input: api/spec.yaml (OpenAPI 3.0)
  - Output: TypeScript, Python, Rust clients
  - Generate integration tests
  - Store contract in memory for frontend team
`, "api-contract-generator")
```

---

## Quick Reference

### File Locations
- **Agents**: `src/agents/your-agent.ts`
- **Hooks**: `src/hooks/your-hook.ts`
- **Topologies**: `src/swarm/topologies/your-topology.ts`
- **Memory**: `src/memory/your-pattern.ts`

### Testing Your Extension
```bash
npm run build
npm test

# Try your custom agent
npx claude-flow agent spawn --type your-agent-name --task "Test task"
```

### Distribution
1. Build: `npm run build`
2. Publish: `npm publish` (if public package)
3. Use: Users install via `npm i -g your-custom-flow@latest`
