# Contrast Loom

[Try the storefront lab](https://qiangua337.github.io/contextcon-lab/contrast-loom/) · ContextCon 01

A storefront team needs a readable status across product pages. Pick a component, vary its colors and disable sharing to see the legacy behavior. The original is deliberately flawed. The right-hand rendering shows a possible repair. Setting both colors to #777777 with a 7:1 target illustrates a valid refusal. The foreground alone cannot achieve that target. Lower the target or change the background.

## How the agents collaborate

The style auditor records two decisions in a shared workspace. One coding agent generates scoped CSS and searches for a foreground that passes. Another emits the React module that names the status and marks the symbol decorative. A reviewer retrieves the rules independently before enabling export. If accepted, download the module, import StockStatus in a React app and place the exported css in its stylesheet. No component is deployed by the playground.

The browser uses local deterministic generators. The recorded panel states whether a service or test fixture supplied the context. The Node study exercises the adapter and checks the emitted component's element tree with an in-memory createElement stub. It measures six synthetic stock states and three checks per state. Baseline uses original colors and prior stock labels. The second run uses records each agent actually retrieved. Missing context can block approval even when all visual checks pass. This is not a claim of third-party IDE sessions, rendered React tests or conformance certification.

## Method and limits

Convert opaque sRGB to linear channels, compute relative luminance, and divide the lighter luminance plus 0.05 by the darker plus 0.05. Test unrounded ratios. Look for the first passing sRGB mix in 1% increments toward black or white. The method does not optimize perceived difference. It ignores gradients, transparency, font rendering and the surrounding layout. Explicit state words and a polite region are project conventions. Verify keyboard behavior, visual coherence and assistive technology with actual users.

Sources: [W3C contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html) and [W3C color cues](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html).

## Reproduce

Open index.html directly. With Node.js 24 run node --test test/*.test.cjs here. Use node shared/run.cjs contrast-loom --fixture from the parent portfolio for a local adapter replay. See the parent runner for Meko setup. All sample colors and products are illustrative.
