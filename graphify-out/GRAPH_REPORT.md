# Graph Report - PrintHub  (2026-12-04)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 361 nodes · 698 edges · 36 communities (11 shown, 25 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 1 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `2168940d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- React Application Core
- Server & PDF Processing
- Package Dependencies
- Regex Validation
- Data Configuration
- Node.js Core Modules
- TypeScript Config
- Validation Utilities
- Node TypeScript Config
- Railway Deployment
- Order Page
- Order Submission
- UI Icons - Navigation
- UI Icons - Actions
- Root TypeScript Config
- Documentation
- Entry Points
- UI Icons - Security
- UI Icons - Social
- UI Icons - Brand
- UI Icons - Search
- UI Icons - Data
- SVG Icons - Arrow
- SVG Icons - Calendar
- SVG Icons - Check
- SVG Icons - Chevron
- SVG Icons - Clipboard
- SVG Icons - Clock
- SVG Icons - Download
- SVG Icons - Link
- SVG Icons - Mail
- SVG Icons - Menu
- SVG Icons - Package
- SVG Icons - Settings
- SVG Icons - Consolidated
- SVG Icons - Trend

## God Nodes (most connected - your core abstractions)
1. `App()` - 45 edges
2. `createPrintHubServer()` - 31 edges
3. `Icon()` - 24 edges
4. `compilerOptions` - 18 edges
5. `Button()` - 15 edges
6. `compilerOptions` - 15 edges
7. `HttpError` - 14 edges
8. `renderOrderDetails()` - 14 edges
9. `renderTracking()` - 13 edges
10. `Logo()` - 13 edges

## Surprising Connections (you probably didn't know these)
- `setup()` --calls--> `createPrintHubServer()`  [EXTRACTED]
  server/index.test.mjs → server/index.mjs
- `renderOrder()` --calls--> `OrderPage`  [EXTRACTED]
  src/App.tsx → src/pages/OrderPage.tsx
- `PrintHub README` --references--> `Xendit GCash TEST mode setup documentation`  [EXTRACTED]
  README.md → docs/XENDIT_SETUP.md
- `Index HTML entry point` --references--> `App text file (empty)`  [EXTRACTED]
  index.html → src/App.txt
- `Plus Icon` --semantically_similar_to--> `Minus Icon`  [INFERRED] [semantically similar]
  src/assets/icons/plus.svg → src/assets/icons/minus.svg

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **UI Icon Set** — src_assets_icons_filter_filter, src_assets_icons_mail_mail, src_assets_icons_lock_lock [EXTRACTED 1.00]
- **SVG Icon System** — src_assets_icons_svg, src_assets_icons_arrow_svg, src_assets_icons_calendar_svg, src_assets_icons_check_svg, src_assets_icons_chevron_svg, src_assets_icons_clipboard_svg, src_assets_icons_clock_svg, src_assets_icons_download_svg, src_assets_icons_wallet_svg [EXTRACTED 1.00]
- **Content Action Icons** — src_assets_icons_plus, src_assets_icons_minus, src_assets_icons_upload [INFERRED 0.75]
- **Navigation & UI Control Icons** — src_assets_icons_menu, src_assets_icons_search, src_assets_icons_settings [INFERRED 0.75]

## Communities (36 total, 25 thin omitted)

### Community 0 - "React Application Core"
Cohesion: 0.09
Nodes (43): applyPaymentStatus(), assertPaymentRequestMatches(), checkOrigin(), checkStaffCredentials(), contactDigits(), contentTypes, cookieHeader(), createDatabase() (+35 more)

### Community 1 - "Server & PDF Processing"
Cohesion: 0.06
Nodes (44): dependencies, pdfjs-dist@^6.5.438, react@^19.3.1, react-dom@^19.3.1, devDependencies, eslint@^10.14.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1 (+36 more)

### Community 2 - "Package Dependencies"
Cohesion: 0.11
Nodes (30): react, allStatuses, paymentStatuses, ACCEPTED_DOCUMENT_TYPES, ACCEPTED_FILE_TYPES, DEFAULT_PRICING, MAX_FILE_SIZE, MOCK_ORDERS (+22 more)

### Community 3 - "Regex Validation"
Cohesion: 0.19
Nodes (30): beginCheckout(), logout(), navigate(), renderConfirmation(), renderDashboard(), renderOrderDetails(), renderPaymentResult(), renderPricing() (+22 more)

### Community 4 - "Data Configuration"
Cohesion: 0.06
Nodes (19): c, i, m, re, seg, bs, content, nl() (+11 more)

### Community 5 - "Node.js Core Modules"
Cohesion: 0.11
Nodes (21): pdfjs-dist, App(), changeOrderStatus(), continueOrder(), downloadOrderFile(), firstInvalidField(), focusFirstInvalid(), handleFile() (+13 more)

### Community 6 - "TypeScript Config"
Cohesion: 0.11
Nodes (9): processes, root, envPath, loadRootEnv(), root, activeServers, createOrder(), orderBody() (+1 more)

### Community 7 - "Validation Utilities"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 8 - "Node TypeScript Config"
Cohesion: 0.18
Nodes (11): FieldErrors, FileAcceptOptions, MIN_NAME_LENGTH, requiredValue(), RuleResult, validateOrderForm(), validContactNumber(), validCustomerName() (+3 more)

### Community 9 - "Railway Deployment"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 10 - "Order Page"
Cohesion: 0.22
Nodes (8): build, buildCommand, builder, deploy, restartPolicyMaxRetries, restartPolicyType, startCommand, $schema

## Knowledge Gaps
- **26 isolated node(s):** `Xendit GCash TEST mode setup documentation`, `PrintHub README`, `Index HTML entry point`, `App text file (empty)`, `Minus Icon` (+21 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 151 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App()` connect `Node.js Core Modules` to `Node TypeScript Config`, `Package Dependencies`, `Regex Validation`?**
  _High betweenness centrality (0.090) - this node is a cross-community bridge._
- **What connects `Xendit GCash TEST mode setup documentation`, `PrintHub README`, `Index HTML entry point` to the rest of the system?**
  _26 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `React Application Core` be split into smaller, more focused modules?**
  _Cohesion score 0.09387755102040816 - nodes in this community are weakly interconnected._
- **Why does `pdfjs-dist` connect `Node.js Core Modules` to `React Application Core`, `Server & PDF Processing`?**
  _High betweenness centrality (0.086) - this node is a cross-community bridge._
- **Should `Server & PDF Processing` be split into smaller, more focused modules?**
  _Cohesion score 0.060129509713228495 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Package Dependencies` to `Server & PDF Processing`, `Regex Validation`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.11498257839721254 - nodes in this community are weakly interconnected._