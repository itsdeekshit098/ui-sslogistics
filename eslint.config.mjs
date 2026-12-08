import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// A bare element, and the library component that replaces it.
const HTML_ELEMENT_REPLACEMENTS = {
  div: "Box",
  section: "Box as=\"section\"",
  header: "Box as=\"header\"",
  footer: "Box as=\"footer\"",
  nav: "Box as=\"nav\"",
  main: "Box as=\"main\"",
  aside: "Box as=\"aside\"",
  article: "Box as=\"article\"",
  fieldset: "Box as=\"fieldset\"",
  figure: "Box as=\"figure\"",
  label: "Label (or Box as=\"label\" around a control)",
  span: "Text",
  strong: "Text as=\"strong\"",
  em: "Text as=\"em\"",
  mark: "Text as=\"mark\"",
  small: "Text as=\"small\"",
  code: "Text as=\"code\"",
  b: "Text as=\"b\"",
  i: "Text as=\"i\"",
  p: "Paragraph",
  h1: "Heading level={1}",
  h2: "Heading level={2}",
  h3: "Heading level={3}",
  h4: "Heading level={4}",
  h5: "Heading level={5}",
  h6: "Heading level={6}",
  br: "LineBreak",
  pre: "Preformatted",
  ul: "List",
  ol: "List as=\"ol\"",
  li: "ListItem",
  dl: "DescriptionList",
  dt: "DescriptionTerm",
  dd: "DescriptionDetails",
  a: "Anchor (or next/link for in-app links)",
  img: "Image",
  form: "Form",
  button: "Button (or ButtonBase when it has no button look)",
  input: "Input, Checkbox, Switch, FileInput or DatePicker",
  textarea: "Textarea",
  select: "Select",
  iframe: "Frame",
  details: "Disclosure",
  summary: "DisclosureSummary",
  table: "Table (or PlainTable)",
  thead: "TableHeader (or PlainTableHead)",
  tbody: "TableBody (or PlainTableBody)",
  tr: "TableRow (or PlainTableRow)",
  th: "TableHead (or PlainTableHeaderCell)",
  td: "TableCell (or PlainTableCell)",
  svg: "an icon from @ui/icons (or Svg)",
  path: "SvgPath",
  style: "a styled-component in a *.styles.ts file",
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Build output of the isolated mocked-e2e dev server (playwright.config.ts
    // webServer, E2E_MOCK_AUTH=true) — generated chunks, not source.
    ".next-mock-e2e/**",
    // Test output (git-ignored): the Playwright report ships minified trace
    // viewer code and coverage writes its own scripts; neither is source.
    "coverage/**",
    "e2e-report/**",
    "test-results/**",
    "visual-snapshots/**",
  ]),
  {
    // Everything outside the UI library reaches it through a component's own
    // folder entry (`@ui/components/button`), never a file inside it.
    // `@ui/components/button/button.styles` would couple callers to internals.
    files: ["src/**/*.{ts,tsx}", "test/**/*.{ts,tsx}", "e2e/**/*.ts"],
    ignores: ["src/ui/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@ui/components/*/*", "@ui/patterns/*/*", "@ui/mobile/*/*"],
              message:
                "Import a component from its folder entry (e.g. @ui/components/button), not a file inside it.",
            },
          ],
        },
      ],
    },
  },
  {
    // App code never writes a bare HTML element: every tag has a component in
    // the UI library (`src/ui`), which is the only place elements are written.
    // `html` and `body` are not listed: the root layout and `global-error`
    // must render them.
    files: ["src/**/*.tsx"],
    ignores: ["src/ui/**"],
    rules: {
      "react/forbid-elements": [
        "error",
        {
          forbid: Object.entries(HTML_ELEMENT_REPLACEMENTS).map(([element, use]) => ({
            element,
            message: `Use ${use} from @ui/components instead of a bare <${element}>. If none fits, add a component to src/ui (see docs/ui/README.md).`,
          })),
        },
      ],
    },
  },
  {
    // App code has no inline styles either: a look is a styled-component in
    // `componentName.styled.ts`; a value that changes at run time is a `$prop`.
    files: ["src/**/*.tsx"],
    ignores: ["src/ui/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='style']",
          message:
            "No inline style in app code. Use a styled-component in componentName.styled.ts (a changing value goes through a $prop and a CSS variable set with .attrs).",
        },
      ],
    },
  },
  {
    // The UI library is built to be liftable into its own package, so it must
    // not import app code.
    files: ["src/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["@/*"],
              message:
                "src/ui must not import app code. Pass the value in as a prop, or move the helper into src/ui/utils or src/ui/hooks.",
            },
          ],
        },
      ],
    },
  },
  {
    // Components in the library style themselves in `*.styles.ts`
    // (styled-components): no inline `style`, no class-name strings.
    // (A caller's own `className` / `style` is passed through as a prop or a
    // spread, never written here; the few dynamic values — a tooltip's
    // position, a progress bar's width — are set as CSS custom properties with
    // `.attrs` in the styles file.)
    files: ["src/ui/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector: "JSXAttribute[name.name='style']",
          message:
            "No inline styles in src/ui. Put the rule in the component's *.styles.ts (a dynamic value goes through a CSS custom property set with .attrs).",
        },
        {
          selector:
            "JSXAttribute[name.name='className'][value.type='Literal'], JSXAttribute[name.name='className'] > JSXExpressionContainer > TemplateLiteral",
          message:
            "No class-name strings in src/ui. Style with styled-components in *.styles.ts.",
        },
      ],
    },
  },
  {
    // Chai's BDD assertions (`expect(x).to.eq(y)`) are bare expression
    // statements by construction — the rule exists to catch accidental
    // no-ops elsewhere, not this idiom, which is how every Cypress/Chai
    // assertion in this suite is written.
    files: ["cypress/**/*.ts"],
    rules: {
      "@typescript-eslint/no-unused-expressions": "off",
    },
  },
]);

export default eslintConfig;
