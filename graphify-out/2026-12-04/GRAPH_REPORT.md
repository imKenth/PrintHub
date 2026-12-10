# Graph Report - PrintHub  (2026-12-04)

## Corpus Check
- Corpus is ~32,817 words - fits in a single context window. You may not need a graph.

## Summary
- 371 nodes · 706 edges · 38 communities (13 shown, 25 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 9 edges (avg confidence: 0.74)
- Token cost: 0 input · 0 output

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
- SVG Icons - Wallet
- SVG Icons - Wallet Icon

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
- `PrintHub README` --references--> `Xendit GCash TEST mode setup documentation`  [EXTRACTED]
  README.md → docs/XENDIT_SETUP.md
- `Index HTML entry point` --references--> `App text file (empty)`  [EXTRACTED]
  index.html → src/App.txt
- `Folder Icon` --semantically_similar_to--> `Filter Icon`  [INFERRED] [semantically similar]
  src/assets/icons/folder.svg → src/assets/icons/filter.svg
- `Grid Layout Icon` --semantically_similar_to--> `Folder Icon`  [INFERRED] [semantically similar]
  src/assets/icons/grid.svg → src/assets/icons/folder.svg

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **SVG Icon System** — src_assets_icons_svg, src_assets_icons_arrow_svg, src_assets_icons_calendar_svg, src_assets_icons_check_svg, src_assets_icons_chevron_svg, src_assets_icons_clipboard_svg, src_assets_icons_clock_svg, src_assets_icons_download_svg, src_assets_icons_wallet_svg [EXTRACTED 1.00]
- **UI Icon Set** — src_assets_icons_filter_filter, src_assets_icons_folder_folder, src_assets_icons_grid_grid, src_assets_icons_link_link, src_assets_icons_mail_mail, src_assets_icons_lock_lock, src_assets_icons_log_out_logout [EXTRACTED 1.00]
- **Navigation & UI Control Icons** — src_assets_icons_menu, src_assets_icons_search, src_assets_icons_settings, src_assets_icons_refresh [INFERRED 0.75]
- **Content Action Icons** — src_assets_icons_plus, src_assets_icons_minus, src_assets_icons_trash, src_assets_icons_upload, src_assets_icons_save_result [INFERRED 0.75]
- **Communication & Social Icons** — src_assets_icons_message_square, src_assets_icons_users, src_assets_icons_package [INFERRED 0.75]

## Communities (38 total, 25 thin omitted)

### Community 0 - "React Application Core"
Cohesion: 0.10
Nodes (53): react, App(), beginCheckout(), changeOrderStatus(), downloadOrderFile(), handleFile(), handleFileDrop(), logout() (+45 more)

### Community 1 - "Server & PDF Processing"
Cohesion: 0.09
Nodes (44): pdfjs-dist, applyPaymentStatus(), assertPaymentRequestMatches(), checkOrigin(), checkStaffCredentials(), contactDigits(), contentTypes, cookieHeader() (+36 more)

### Community 2 - "Package Dependencies"
Cohesion: 0.06
Nodes (44): dependencies, pdfjs-dist@^6.5.438, react@^19.3.1, react-dom@^19.3.1, devDependencies, eslint@^10.14.0, @eslint/js@^10.0.1, eslint-plugin-react-hooks@^7.1.1 (+36 more)

### Community 3 - "Regex Validation"
Cohesion: 0.06
Nodes (19): c, i, m, re, seg, bs, content, nl() (+11 more)

### Community 4 - "Data Configuration"
Cohesion: 0.12
Nodes (22): ACCEPTED_DOCUMENT_TYPES, ACCEPTED_FILE_TYPES, DEFAULT_PRICING, MAX_FILE_SIZE, MOCK_ORDERS, MOCK_STAFF, PAPER_SIZES, serviceRates (+14 more)

### Community 5 - "Node.js Core Modules"
Cohesion: 0.11
Nodes (9): processes, root, envPath, loadRootEnv(), root, activeServers, createOrder(), orderBody() (+1 more)

### Community 6 - "TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+11 more)

### Community 7 - "Validation Utilities"
Cohesion: 0.18
Nodes (11): FieldErrors, FileAcceptOptions, MIN_NAME_LENGTH, requiredValue(), RuleResult, validateOrderForm(), validContactNumber(), validCustomerName() (+3 more)

### Community 8 - "Node TypeScript Config"
Cohesion: 0.12
Nodes (16): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+8 more)

### Community 9 - "Railway Deployment"
Cohesion: 0.22
Nodes (8): build, buildCommand, builder, deploy, restartPolicyMaxRetries, restartPolicyType, startCommand, $schema

### Community 11 - "Order Submission"
Cohesion: 0.70
Nodes (5): continueOrder(), firstInvalidField(), focusFirstInvalid(), submitOrder(), validateOrderFields()

### Community 12 - "UI Icons - Navigation"
Cohesion: 0.67
Nodes (3): Filter Icon, Folder Icon, Grid Layout Icon

### Community 13 - "UI Icons - Actions"
Cohesion: 0.67
Nodes (3): Minus Icon, Plus Icon, Trash Icon

## Knowledge Gaps
- **34 isolated node(s):** `PrintHub README`, `Xendit GCash TEST mode setup documentation`, `Index HTML entry point`, `App text file (empty)`, `Consolidated SVG icon symbols` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 159 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `App()` connect `React Application Core` to `Package Dependencies`, `Order Submission`, `Validation Utilities`?**
  _High betweenness centrality (0.085) - this node is a cross-community bridge._
- **What connects `PrintHub README`, `Xendit GCash TEST mode setup documentation`, `Index HTML entry point` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `React Application Core` be split into smaller, more focused modules?**
  _Cohesion score 0.09789288849868305 - nodes in this community are weakly interconnected._
- **Why does `pdfjs-dist` connect `Server & PDF Processing` to `React Application Core`, `Package Dependencies`?**
  _High betweenness centrality (0.081) - this node is a cross-community bridge._
- **Should `Server & PDF Processing` be split into smaller, more focused modules?**
  _Cohesion score 0.09098039215686274 - nodes in this community are weakly interconnected._
- **Why does `react` connect `React Application Core` to `Package Dependencies`, `Data Configuration`?**
  _High betweenness centrality (0.079) - this node is a cross-community bridge._
- **Should `Package Dependencies` be split into smaller, more focused modules?**
  _Cohesion score 0.05697278911564626 - nodes in this community are weakly interconnected._