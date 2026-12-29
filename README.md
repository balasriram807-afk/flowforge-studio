# FlowForge — Visual Workflow Automation Studio

**Design. Connect. Execute.**

FlowForge is a browser-based visual workflow automation studio built with React, Vite, React Flow (`@xyflow/react`), and Lucide React. Drag nodes onto the canvas, connect them, configure real data operations, execute the workflow with live status tracking, inspect outputs, and persist or export workflows as JSON.

---

## Quick Start

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```

---

## Features

- **Visual Node Editor (`@xyflow/react`)**: Drag-and-drop from the searchable node library, double-click quick insert, snap-to-grid, zoom, pan, fit view, mini-map, connection validation, cycle protection, and context menu actions.
- **7 Functional Node Types**:
  - **Start** (`Triggers`): Entry point with optional initial Text or JSON payload.
  - **Input** (`Inputs`): Text, Number, Boolean, JSON Object, or Array inputs.
  - **Transform** (`Processing`): Uppercase, lowercase, trim whitespace, convert to number, add prefix/suffix, extract nested JSON field (dot notation), map/rename object keys, and format templates (`{{value}}` / `{{field}}`).
  - **Filter** (`Logic`): Filters array items (with optional field path) or gates single values using `equals`, `notEquals`, `greaterThan`, `lessThan`, `greaterOrEqual`, `lessOrEqual`, `contains`, `startsWith`, `endsWith`, `isEmpty`, and `isNotEmpty`.
  - **Condition** (`Logic`): If/else branching with separate **True** and **False** output handles, comparison operators, and boolean truthiness evaluation.
  - **Delay** (`Utilities`): Configurable millisecond delay (up to 30,000 ms) with waiting indicator and live cancellation via `AbortController`.
  - **Output** (`Outputs`): Display mode selection, copy result to clipboard, and download result as JSON.
- **Real Workflow Execution Engine**: Validates the graph, traverses connected nodes, passes real processed data between nodes, follows conditional branches, skips unselected branches, records logs/durations/errors, and guards against infinite loops.
- **Workflow Management**: Create, rename, save, load, duplicate, delete, reset canvas, restore samples, and import/export `.json` workflows. Stored automatically in `localStorage`.
- **3 Ready-to-Run Sample Workflows**:
  1. **Text Transform Pipeline**: `Start → Input → Transform (Trim) → Transform (Uppercase) → Output`
  2. **Dataset Score Filter**: `Start → Input (Array) → Filter (score >= 80) → Output`
  3. **Order Value Router**: `Start → Input (JSON) → Condition (total >= 150) → True / False Branches`
- **Dark & Light Themes**: Dark developer theme using the exact FlowForge palette (`#0A0B14`, `#12131F`, `#171827`, `#1C1D2B`, `#7C6AF2`, `#34D399`, `#C9A66B`), plus a crisp light theme toggle.
- **Keyboard Shortcuts** (safe against text inputs):
  - `Ctrl + S`: Save workflow
  - `Ctrl + Enter`: Run workflow
  - `Ctrl + Z`: Undo
  - `Ctrl + Shift + Z`: Redo
  - `Ctrl + D`: Duplicate selected node
  - `Delete` / `Backspace`: Remove selected node or connection

---

## Project Structure

```text
flowforge/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── canvas/
│   │   │   ├── CanvasContextMenu.jsx
│   │   │   └── WorkflowCanvas.jsx
│   │   ├── common/
│   │   │   ├── ConfirmDialog.jsx
│   │   │   ├── NodeIcon.jsx
│   │   │   └── ToastContainer.jsx
│   │   ├── configuration/
│   │   │   └── ConfigPanel.jsx
│   │   ├── console/
│   │   │   └── ExecutionConsole.jsx
│   │   ├── modals/
│   │   │   ├── HelpModal.jsx
│   │   │   ├── SettingsModal.jsx
│   │   │   └── WorkflowManagerModal.jsx
│   │   ├── nodes/
│   │   │   └── FlowNode.jsx
│   │   ├── sidebar/
│   │   │   └── NodeLibrary.jsx
│   │   └── toolbar/
│   │       └── TopToolbar.jsx
│   ├── data/
│   │   ├── nodeDefinitions.js
│   │   └── sampleWorkflows.js
│   ├── engine/
│   │   ├── dataFlow.js
│   │   ├── executor.js
│   │   ├── nodeOperations.js
│   │   └── validator.js
│   ├── hooks/
│   │   ├── useHistory.js
│   │   ├── useKeyboardShortcuts.js
│   │   └── useToast.js
│   ├── styles/
│   │   ├── app.css
│   │   ├── global.css
│   │   └── variables.css
│   ├── utils/
│   │   ├── fileIO.js
│   │   ├── format.js
│   │   └── storage.js
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── package.json
├── README.md
└── vite.config.js
```

---

## Limitations

- All data processing runs client-side in the browser; workflows are persisted in `localStorage` rather than a remote database.
- External HTTP requests / API webhooks are intentionally excluded in this offline-first version (no API keys or backend required).
- For safety, Delay nodes are capped at 30 seconds and execution stops if a graph exceeds the configurable step safety limit.


## Reliability fixes in this build
- Import validates node types, IDs, positions, configs, connection endpoints, duplicates, and size limits before loading.
- Save checks LocalStorage write success and displays an error instead of a false success toast.

---

## Ownership

© 2026 **BALA SRI RAM S.** ([balasriram807-afk](https://github.com/balasriram807-afk)). All rights reserved.

This is the original repository. The work may not be copied, redistributed, or submitted as someone else's without written permission. See [LICENSE](LICENSE).

Original site: <https://flowforge-studio-ten.vercel.app>
