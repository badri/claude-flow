# UX/UI Design Extension for Claude Flow

This example demonstrates how to extend Claude Flow for UX/UI design workflows with Playwright MCP integration for visual testing.

## Quick Start

### 1. Install Dependencies

```bash
# Add MCP servers
claude mcp add claude-flow npx claude-flow@alpha mcp start
claude mcp add playwright npx @anthropic/mcp-server-playwright
```

### 2. Use in Claude Code

```javascript
// Single message with all parallel operations:

// Initialize design swarm
mcp__claude-flow__swarm_init({
  topology: "hierarchical",
  maxAgents: 5
});

// Spawn agents via Claude Code's Task tool
Task("UX Designer", "Create component designs...", "ux-designer");
Task("Visual Tester", "Capture screenshots...", "visual-tester");
Task("A11y Auditor", "Audit accessibility...", "accessibility-auditor");
Task("Developer", "Implement components...", "coder");
Task("Reviewer", "Review code quality...", "reviewer");

// Batch todos
TodoWrite({ todos: [...] });
```

## Custom Agents

### UX Designer (`ux-designer`)
- Design system creation
- Component specifications
- Design token management
- Responsive patterns

### Visual Tester (`visual-tester`)
- Screenshot capture
- Visual regression testing
- Cross-browser validation
- Responsive testing

### Accessibility Auditor (`accessibility-auditor`)
- WCAG 2.1 compliance
- ARIA validation
- Keyboard testing
- Screen reader compatibility

## Playwright MCP Tools

| Tool | Purpose |
|------|---------|
| `browser_navigate` | Navigate to URL |
| `browser_screenshot` | Capture screenshot |
| `browser_snapshot` | Get accessibility tree |
| `browser_click` | Click element |
| `browser_resize` | Set viewport size |
| `browser_evaluate` | Execute JavaScript |

## Directory Structure

```
examples/ux-ui-design/
├── agents/
│   └── ux-designer.ts      # Custom agent definitions
├── config/
│   └── playwright-mcp-setup.md  # Setup instructions
├── workflows/
│   └── design-system-workflow.ts  # Example workflow
├── tests/
│   └── visual-regression.spec.ts  # Playwright tests
└── README.md
```

## Example Workflows

### Design System Creation
Complete workflow for creating a design system with visual testing.

### Component Library Audit
Audit existing components for accessibility and visual consistency.

### Visual Regression Pipeline
Continuous visual testing in CI/CD pipelines.

## Best Practices

1. **Always use Storybook** for component isolation
2. **Test all viewports** (mobile, tablet, desktop)
3. **Capture all states** (default, hover, focus, disabled)
4. **Run accessibility audits** for every component
5. **Store baselines in version control**
6. **Use semantic versioning** for design tokens

## Integration Tips

- Use Claude Flow memory for design decisions
- Coordinate via hooks for multi-agent workflows
- Store visual baselines in `/tests/visual-baselines/`
- Generate reports in `/docs/design-reports/`

## Related Resources

- [Playwright MCP](https://github.com/anthropics/mcp-server-playwright)
- [Claude Flow Documentation](https://github.com/ruvnet/claude-flow)
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
