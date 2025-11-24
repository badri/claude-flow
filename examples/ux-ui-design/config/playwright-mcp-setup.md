# Playwright MCP Setup for UX/UI Design

## Installation

### 1. Add Playwright MCP Server

```bash
# Add Playwright MCP to Claude Code
claude mcp add playwright npx @anthropic/mcp-server-playwright

# Or with specific browser configuration
claude mcp add playwright npx @anthropic/mcp-server-playwright --browser chromium
```

### 2. Configure Claude Flow Integration

Add to your `.claude/settings.json`:

```json
{
  "mcpServers": {
    "claude-flow": {
      "command": "npx",
      "args": ["claude-flow@alpha", "mcp", "start"]
    },
    "playwright": {
      "command": "npx",
      "args": ["@anthropic/mcp-server-playwright"]
    }
  }
}
```

## Available Playwright MCP Tools

### Navigation
- `mcp__playwright__browser_navigate` - Navigate to URL
- `mcp__playwright__browser_back` - Go back in history
- `mcp__playwright__browser_forward` - Go forward in history

### Interaction
- `mcp__playwright__browser_click` - Click element
- `mcp__playwright__browser_type` - Type text
- `mcp__playwright__browser_press_key` - Press keyboard key
- `mcp__playwright__browser_hover` - Hover over element
- `mcp__playwright__browser_select` - Select dropdown option

### Visual Testing
- `mcp__playwright__browser_screenshot` - Capture screenshot
- `mcp__playwright__browser_snapshot` - Get accessibility snapshot
- `mcp__playwright__browser_resize` - Resize viewport

### Evaluation
- `mcp__playwright__browser_evaluate` - Execute JavaScript
- `mcp__playwright__browser_console` - Get console logs

## Usage Examples

### Capture Component Screenshot

```javascript
// Navigate to component in Storybook
mcp__playwright__browser_navigate({
  url: "http://localhost:6006/iframe.html?id=button--primary"
})

// Resize to mobile viewport
mcp__playwright__browser_resize({
  width: 375,
  height: 667
})

// Capture screenshot
mcp__playwright__browser_screenshot({
  filename: "button-primary-mobile.png",
  selector: "#storybook-root"
})
```

### Accessibility Snapshot

```javascript
// Get accessibility tree
mcp__playwright__browser_snapshot()

// Returns structured accessibility data:
// {
//   role: "button",
//   name: "Submit",
//   focused: true,
//   children: [...]
// }
```

### Visual Regression Testing

```javascript
// Test multiple viewports
const viewports = [
  { width: 375, height: 667, name: 'mobile' },
  { width: 768, height: 1024, name: 'tablet' },
  { width: 1440, height: 900, name: 'desktop' }
];

for (const viewport of viewports) {
  mcp__playwright__browser_resize(viewport);
  mcp__playwright__browser_screenshot({
    filename: `component-${viewport.name}.png`
  });
}
```

## Integration with Claude Flow Swarms

### Design Review Swarm

```javascript
// Initialize design review swarm
mcp__claude-flow__swarm_init({
  topology: "hierarchical",
  maxAgents: 4
});

// Spawn specialized agents
Task("UX Designer", "Review component design patterns", "ux-designer");
Task("Visual Tester", "Capture visual snapshots", "visual-tester");
Task("A11y Auditor", "Audit accessibility compliance", "accessibility-auditor");
Task("Code Reviewer", "Review component implementation", "reviewer");
```

## Best Practices

1. **Baseline Management**: Store baseline screenshots in version control
2. **Viewport Consistency**: Always test standard breakpoints
3. **Component Isolation**: Test components in isolation via Storybook
4. **Accessibility First**: Always capture accessibility snapshots
5. **Cross-Browser**: Test in Chromium, Firefox, and WebKit
