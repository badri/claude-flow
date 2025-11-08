# claude-flow Hands-On Test Guide

**Status:** Run this AFTER restarting Claude Code
**Bead:** claude-flow-6 (Understand Task tool vs MCP tools)
**Goal:** Prove with real examples how Task tool and MCP tools work

---

## ✅ Pre-Flight Checklist

Before starting, verify:

```bash
# 1. Check claude-flow is available
npx claude-flow@alpha --version
# Expected: v2.7.31 (or higher)

# 2. Check MCP server is configured
claude mcp list | grep claude-flow
# Expected: Should show "claude-flow" server

# 3. Verify you're in the right directory
pwd
# Expected: /Users/lakshminp/claude-tools/claude-flow

# 4. Check beads is working
bd list --limit 3
# Expected: Shows your beads
```

**If all checks pass:** ✅ Ready to test!
**If any fail:** Restart Claude Code and try again

---

## 🧪 Test 1: Single Agent Spawn (Task Tool Only)

**Concept:** Spawn one agent to do a simple task. No MCP needed.

### What You'll Say to Claude

```
Test 1: Task tool only (no MCP)

Please spawn a single agent to create a test file:
- File: examples/test-output/test1-result.txt
- Content: "This file was created by a Task tool agent!"
- Agent type: coder

Use ONLY the Task tool. Do not use any MCP tools.

After the agent completes, show me the file contents.
```

### Expected Result

- ✅ Agent spawns immediately
- ✅ File created: `examples/test-output/test1-result.txt`
- ✅ No MCP tools used
- ✅ Time: ~30 seconds

### Verify

```bash
cat examples/test-output/test1-result.txt
# Should show: "This file was created by a Task tool agent!"
```

### What This Proves

**Task tool spawns real agents that do actual work - no MCP needed!**

---

## 🧪 Test 2: Parallel Agents (Task Tool Only)

**Concept:** Spawn 3 agents simultaneously. They work in parallel without coordination.

### What You'll Say to Claude

```
Test 2: Parallel agents (Task tool only, no MCP)

Please spawn 3 agents in parallel, each creating a different file:

Agent 1:
- File: examples/test-output/test2-backend.txt
- Content: "Backend agent completed at [timestamp]"

Agent 2:
- File: examples/test-output/test2-frontend.txt
- Content: "Frontend agent completed at [timestamp]"

Agent 3:
- File: examples/test-output/test2-database.txt
- Content: "Database agent completed at [timestamp]"

Use ONLY Task tool. Spawn all 3 agents in a SINGLE message.
Do not use any MCP tools.

After completion, show me all 3 file contents with timestamps.
```

### Expected Result

- ✅ 3 agents spawn in parallel (simultaneously)
- ✅ 3 files created
- ✅ Timestamps show they worked at roughly the same time
- ✅ No MCP tools used
- ✅ Time: ~30-45 seconds (NOT 90 seconds sequential!)

### Verify

```bash
cat examples/test-output/test2-*.txt
# Should show 3 files with similar timestamps
```

### What This Proves

**Task tool automatically runs agents in parallel - it's the default behavior!**

---

## 🧪 Test 3: Coordinated Agents (MCP + Task)

**Concept:** Use MCP to set up coordination, then Task to spawn agents that share data.

### What You'll Say to Claude

```
Test 3: Coordinated agents (MCP + Task)

Step 1: Initialize MCP coordination
- Use mcp__claude-flow__swarm_init with mesh topology
- Session ID: "test3-coordination"

Step 2: Spawn 2 coordinated agents:

Backend Agent:
- Create a JSON API contract in memory
- Contract should define: POST /api/users endpoint with {name, email} body
- Store in memory key: "test3/api/contract"
- Also save to file: examples/test-output/test3-api-contract.json

Frontend Agent:
- Wait for backend to complete
- Retrieve API contract from memory key: "test3/api/contract"
- Generate a TypeScript client function based on the contract
- Save to file: examples/test-output/test3-api-client.ts

Both agents should coordinate via memory. Show me both files after completion.
```

### Expected Result

- ✅ MCP swarm initialized
- ✅ Backend agent creates API contract
- ✅ Backend stores contract in memory
- ✅ Frontend agent retrieves contract from memory
- ✅ Frontend generates client matching exact contract
- ✅ Perfect integration (endpoint names match!)

### Verify

```bash
# Check API contract
cat examples/test-output/test3-api-contract.json

# Check TypeScript client
cat examples/test-output/test3-api-client.ts

# Verify they match (endpoint should be POST /api/users in both)
```

### What This Proves

**MCP enables coordination - agents can share data and stay in sync!**

---

## 🧪 Test 4: MCP Without Task (Proves Nothing Happens)

**Concept:** Use ONLY MCP tools without Task tool - nothing executes!

### What You'll Say to Claude

```
Test 4: MCP without Task (negative test)

Please do the following:

1. Initialize a swarm: mcp__claude-flow__swarm_init
2. Register an agent type: mcp__claude-flow__agent_spawn with type "coder"

DO NOT use the Task tool at all.

After running these MCP commands, tell me:
- How many agents were spawned?
- Were any files created?
- Did any actual work happen?
```

### Expected Result

- ✅ MCP commands execute successfully
- ✅ Swarm initialized
- ✅ Agent type registered
- ❌ **ZERO agents spawned**
- ❌ **NO files created**
- ❌ **NO work done**

### What This Proves

**MCP alone does NOTHING - it only sets up coordination infrastructure!**

---

## 🧪 Test 5: Real-World Scenario (Full Stack App Stub)

**Concept:** Build a mini full-stack app stub using parallel coordinated agents.

### What You'll Say to Claude

```
Test 5: Real-world parallel coordination

Build a minimal full-stack app stub:

Step 1: Initialize coordination
- Use MCP swarm_init with mesh topology

Step 2: Spawn 4 parallel agents:

Backend Agent (Express):
- Create: examples/test-output/test5-backend/server.js
- Simple Express server with 1 route: GET /api/hello
- Store route info in memory: "test5/api/routes"

Frontend Agent (React):
- Create: examples/test-output/test5-frontend/App.jsx
- Retrieve routes from memory: "test5/api/routes"
- Create fetch call to the exact endpoint from backend

Database Agent (Schema):
- Create: examples/test-output/test5-database/schema.sql
- Simple users table (id, name, email)
- Store schema in memory: "test5/db/schema"

Test Agent:
- Create: examples/test-output/test5-tests/api.test.js
- Retrieve routes and schema from memory
- Generate test for GET /api/hello endpoint

All agents work in parallel. They coordinate via memory.
Show me all 4 files after completion.
```

### Expected Result

- ✅ 4 agents work simultaneously
- ✅ Backend creates `/api/hello` route
- ✅ Frontend calls exact same endpoint
- ✅ Test verifies exact same endpoint
- ✅ Perfect integration via memory
- ✅ Time: ~60 seconds (vs 4+ minutes sequential!)

### Verify

```bash
# Check all files exist
ls -la examples/test-output/test5-*/

# Verify integration
grep "hello" examples/test-output/test5-backend/server.js
grep "hello" examples/test-output/test5-frontend/App.jsx
grep "hello" examples/test-output/test5-tests/api.test.js

# Should all reference /api/hello endpoint
```

### What This Proves

**Real power: Parallel execution + coordination = fast, integrated results!**

---

## 📊 Results Summary

After running all 5 tests, fill this out:

| Test | MCP Used? | Task Used? | Agents Spawned? | Work Done? | Time |
|------|-----------|------------|-----------------|------------|------|
| 1. Single agent | ❌ | ✅ | ✅ | ✅ | ~30s |
| 2. Parallel (3 agents) | ❌ | ✅ | ✅ | ✅ | ~45s |
| 3. Coordinated (2 agents) | ✅ | ✅ | ✅ | ✅ | ~60s |
| 4. MCP only | ✅ | ❌ | ❌ | ❌ | ~5s |
| 5. Real-world (4 agents) | ✅ | ✅ | ✅ | ✅ | ~60s |

---

## 🎓 What You Should Learn

### From Test 1:
**Task tool alone is sufficient for most tasks**

### From Test 2:
**Agents automatically run in parallel - it's the default!**

### From Test 3:
**MCP enables coordination through memory sharing**

### From Test 4:
**MCP without Task = nothing happens (just setup)**

### From Test 5:
**Real power = Parallel + Coordination = Fast + Integrated**

---

## 🚨 Troubleshooting

### Problem: "MCP tools not found"
**Solution:** Restart Claude Code. MCP servers only activate on restart.

```bash
# Verify MCP is active
claude mcp list | grep claude-flow
# Should show the server
```

### Problem: "Agents spawn but don't coordinate"
**Check:** Did you initialize swarm first?

```javascript
// Must do this BEFORE spawning agents
mcp__claude-flow__swarm_init { topology: "mesh" }

// THEN spawn agents
Task("Agent", "...", "type")
```

### Problem: "Memory not persisting"
**Check:** Session ID must be the same

```javascript
// Backend
mcp__claude-flow__swarm_init { session: "my-session" }

// Frontend (same session!)
// Uses same session automatically if in same conversation
```

### Problem: "Task tool not spawning agents"
**Check:** You're talking to Claude, right? Not running commands manually.

The Task tool is something **I (Claude)** use, not a command-line tool you run yourself.

---

## ✅ Completion Checklist

After running all tests, you should be able to:

- [ ] Explain when to use Task tool only vs MCP + Task
- [ ] Spawn multiple agents in parallel
- [ ] Make agents coordinate via memory
- [ ] Understand that MCP alone does nothing
- [ ] See real-world speedup from parallel execution

**Once you check all boxes, you can close bead claude-flow-6!**

```bash
bd update claude-flow-6 --note "Completed hands-on tests. Understand Task vs MCP tools."
bd close claude-flow-6
```

---

## 🎯 Next Steps

After completing these tests:

1. **Close claude-flow-6 bead**
2. **Check ready work:** `bd ready`
3. **Start claude-flow-7:** Agent coordination patterns
4. **Or start claude-flow-8:** SPARC methodology

---

## 💬 If You Have Questions

**After restart, just ask me:**

"I finished Test [X] and have a question about [Y]"

Or:

"I'm ready for the next bead (claude-flow-7)"

I'll be here! 🚀

---

## Quick Reference

### Task Tool (Execution)
```javascript
Task("Agent Name", "What to do", "agent-type")
```
**Result:** Spawns real agent, does actual work

### MCP Tools (Coordination)
```javascript
mcp__claude-flow__swarm_init { topology: "mesh" }
mcp__claude-flow__agent_spawn { type: "coder" }
```
**Result:** Sets up coordination, spawns NOTHING

### Both Together
```javascript
mcp__claude-flow__swarm_init { topology: "mesh" }
Task("Agent", "Do work with coordination", "type")
```
**Result:** Agent spawns AND can coordinate

---

**Good luck with the tests! Come back after restart and we'll continue your learning journey!** 🎓
