/**
 * Design System Workflow with Playwright Visual Testing
 *
 * This workflow demonstrates how to use Claude Flow with Playwright MCP
 * for comprehensive UX/UI design and testing.
 */

// Example workflow configuration
export const designSystemWorkflow = {
  name: 'design-system-creation',
  description: 'Create and test a complete design system',

  phases: [
    {
      name: 'specification',
      agents: ['ux-designer', 'researcher'],
      tasks: [
        'Define design tokens (colors, typography, spacing)',
        'Document component API requirements',
        'Establish accessibility standards',
        'Create responsive breakpoint strategy'
      ]
    },
    {
      name: 'implementation',
      agents: ['coder', 'ux-designer'],
      tasks: [
        'Implement base components (Button, Input, Card)',
        'Create design token CSS variables',
        'Build Storybook documentation',
        'Add TypeScript component interfaces'
      ]
    },
    {
      name: 'visual-testing',
      agents: ['visual-tester'],
      tasks: [
        'Capture baseline screenshots for all components',
        'Test responsive behavior at all breakpoints',
        'Validate dark/light theme variations',
        'Document visual specifications'
      ]
    },
    {
      name: 'accessibility-audit',
      agents: ['accessibility-auditor'],
      tasks: [
        'Run WCAG 2.1 AA compliance checks',
        'Test keyboard navigation',
        'Validate screen reader compatibility',
        'Check color contrast ratios'
      ]
    },
    {
      name: 'review',
      agents: ['reviewer', 'ux-designer'],
      tasks: [
        'Review code quality and patterns',
        'Validate design consistency',
        'Approve visual regression tests',
        'Finalize documentation'
      ]
    }
  ]
};

/**
 * Example: How to execute this workflow with Claude Flow
 *
 * In a single message, spawn all required agents:
 */

/*
// Initialize swarm for design system work
mcp__claude-flow__swarm_init({
  topology: "hierarchical",
  maxAgents: 6,
  features: ["visual-testing", "accessibility"]
});

// Spawn all agents in parallel via Claude Code's Task tool
Task(
  "Design System Architect",
  `Create a complete design system with the following requirements:

   1. Design Tokens:
      - Color palette with semantic naming (primary, secondary, error, etc.)
      - Typography scale (heading, body, caption)
      - Spacing scale (4px base unit)
      - Border radius and shadow tokens

   2. Base Components:
      - Button (primary, secondary, ghost variants)
      - Input (text, email, password, with validation states)
      - Card (basic, interactive, with header/footer)
      - Typography components (Heading, Text, Link)

   3. Accessibility Requirements:
      - WCAG 2.1 AA compliance
      - Full keyboard navigation
      - ARIA labels and descriptions
      - 4.5:1 minimum contrast ratio

   Use Playwright MCP to capture visual baselines.
   Store design decisions in memory for team coordination.

   Hooks:
   - npx claude-flow@alpha hooks pre-task --description "Design system creation"
   - npx claude-flow@alpha hooks post-edit --file "tokens.css" --memory-key "design/tokens"
   - npx claude-flow@alpha hooks post-task --export-metrics true`,
  "ux-designer"
);

Task(
  "Visual Tester",
  `Capture visual baselines for all design system components:

   1. Setup:
      - Navigate to Storybook at http://localhost:6006
      - Configure viewports: mobile (375px), tablet (768px), desktop (1440px)

   2. For each component, capture:
      - Default state at all viewports
      - Hover state
      - Focus state
      - Disabled state
      - Error state (for form components)

   3. Generate visual report with:
      - Screenshot grid for each component
      - Viewport comparison
      - State comparison

   Use Playwright MCP tools:
   - mcp__playwright__browser_navigate
   - mcp__playwright__browser_resize
   - mcp__playwright__browser_screenshot
   - mcp__playwright__browser_hover

   Store baselines in /tests/visual-baselines/`,
  "visual-tester"
);

Task(
  "Accessibility Auditor",
  `Audit all design system components for accessibility:

   1. For each component:
      - Capture accessibility snapshot with mcp__playwright__browser_snapshot
      - Validate ARIA roles and labels
      - Test keyboard interaction
      - Check focus indicators

   2. Validate:
      - Color contrast ratios (use browser_evaluate for computed styles)
      - Touch target sizes (minimum 44x44px)
      - Focus trap behavior for modals
      - Screen reader announcements

   3. Generate audit report:
      - Pass/fail for each WCAG criterion
      - Remediation recommendations
      - Priority rankings

   Store findings in memory: design/accessibility-audit`,
  "accessibility-auditor"
);

Task(
  "Component Developer",
  `Implement the design system components based on specifications:

   1. Create React components with TypeScript
   2. Use CSS-in-JS or CSS modules with design tokens
   3. Add comprehensive prop interfaces
   4. Include Storybook stories for documentation
   5. Write unit tests with React Testing Library

   Component structure:
   /src/components/
     /Button/
       Button.tsx
       Button.styles.ts
       Button.test.tsx
       Button.stories.tsx
       index.ts

   Coordinate with UX Designer via memory for design token usage.`,
  "coder"
);

Task(
  "Code Reviewer",
  `Review all design system code for:

   1. Code quality:
      - TypeScript strict mode compliance
      - Consistent naming conventions
      - Proper component composition

   2. Design consistency:
      - Correct design token usage
      - Consistent spacing and typography
      - Theme support

   3. Accessibility:
      - Semantic HTML
      - ARIA attributes
      - Keyboard handlers

   4. Testing:
      - Unit test coverage
      - Visual test coverage
      - Accessibility test coverage

   Provide actionable feedback with file:line references.`,
  "reviewer"
);

// Batch all todos
TodoWrite({
  todos: [
    { content: "Define design tokens", status: "in_progress", activeForm: "Defining design tokens" },
    { content: "Create Button component", status: "pending", activeForm: "Creating Button component" },
    { content: "Create Input component", status: "pending", activeForm: "Creating Input component" },
    { content: "Create Card component", status: "pending", activeForm: "Creating Card component" },
    { content: "Capture visual baselines", status: "pending", activeForm: "Capturing visual baselines" },
    { content: "Run accessibility audit", status: "pending", activeForm: "Running accessibility audit" },
    { content: "Write component tests", status: "pending", activeForm: "Writing component tests" },
    { content: "Review and finalize", status: "pending", activeForm: "Reviewing and finalizing" }
  ]
});
*/
