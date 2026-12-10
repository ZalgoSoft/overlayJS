# 🧩 OverlayJS Repository

A zero-dependency JavaScript overlay, window-management, and event-driven UI toolkit paired with a single-file browser development sandbox (`overlayJS.webIDE.html`) and evolving framework generations (`v1` and `v2`)[cite: 1, 3, 5].

---

## 📖 What This Project Is

The **OverlayJS** repository brings together two closely related tracks for building and testing floating UI overlays, custom windows, media players, and injectable browser scriptlets/bookmarklets without heavy external build stacks[cite: 1, 3, 5]:

* **OverlayJS Framework (`v1` & `v2`):** A zero-dependency vanilla JavaScript UI overlay framework (`UMD` compatible: CommonJS, AMD, and browser globals) designed to mount floating windows, tabs, system toolbars, notifications, settings panels, modals, and event-driven workflows with minimal host/scriptlet code[cite: 3, 5].
* **OverlayJS Dev Loader (`overlayJS.webIDE.html`):** A self-contained, single-file browser Web IDE powered by Ace Editor that streamlines live CSS/JS injection, snippet patching, syntax checking, `localStorage` persistence, and isolated pointer/event debugging behind a glass backdrop[cite: 1].

---

## 🎯 Goals & Objectives

* **Minimize User & Scriptlet Boilerplate:** Let developers and scriptlet authors create interactive windows, controls, and event workflows with concise, declarative configuration instead of rewriting drag, resize, z-index, and teardown logic from scratch[cite: 3, 5].
* **Preserve Zero-Dependency Portability:** Keep runtime execution lightweight and self-contained so it can be injected via scriptlets, bookmarklets, userscripts, or `<script>` tags with optional lazy-loaded media engines (`hls.js`, `flv.js`, `mpegts.js`) only when needed[cite: 1, 3, 5].
* **Decouple State & Reactions:** Centralize registries, settings, and event dispatch (`EventBus`) so windows, panels, and modal/gate rules stay modular and easy to extend[cite: 3, 5].
* **Accelerate Iterative & Event-Isolated Debugging:** Provide a fast browser feedback loop (`overlayJS.webIDE.html`) where DOM events, styling patches, and runtime state can be tested safely and reset cleanly[cite: 1].
* **Evolve Toward Modularity & Visual Authoring:** Refine the `v2` architecture into leaner, decoupled building blocks with simpler end-user APIs and visual/UI generators for custom windows and controls[cite: 5].

---

## Screenshots
![v2](ov20.png)

## ⚙️ Implementation Highlights

### Repository Tracks & Components

* **`overlayJS.webIDE.html` (Web IDE / Dev Loader)**
  * Three-pane Ace Editor layout for stylesheet (`overlayjs.css`), framework (`overlayjs.js`), and runner/demo scripts (`console code`) backed by `localStorage`[cite: 1].
  * Glass isolation overlay (`#overlay-glass` + `Esc` / stop button) that intercepts background pointer/click events during event and focus debugging[cite: 1].
  * Smart CSS rule/variable patch merger with diff preview, JS signature finder with line-jump navigation, brace/quote balance validation, basic formatting, and clean teardown/reload helpers[cite: 1].
* **OverlayJS `v1` (`1.7.0`)**
  * Prototype-based windowing and event bus foundation with a centralized `Root` registry, floating windows, wheel zoom/scaling, `Tabs`, `ToastSystem`, `SettingsPanel`, `SystemBar`, `BusInspector`, and lazy-loaded stream players[cite: 3].
* **OverlayJS `v2` (`2.0.0` — Active Development)**
  * Refactored ES `class` architecture built around a `Subsystem` base class, `Registry`, `EventBus` (with `once`, priority `onAny`, `offAll`, circular log buffer, rate sampling, and recursion guards), and `registerSchema()` payload schemas[cite: 5].
  * Declarative dialog and event-routing engine (`MessageBox`, `MessageBoxList`, and `MessageBoxRouter`) supporting `gate`, `after`, and `decorate` modes, exact/glob/regex/prefix event rules, focus trapping, and `none` / `parent` / `browser` lock modes[cite: 5, 7].
  * Unified Pointer Events (`pointerdown`/`move`/`up`/`cancel`) with pointer capture, `alwaysOnTop` and `focusable` window controls, `requestAnimationFrame`-throttled `ResizeObserver` updates, `Logger` with pluggable sinks, runtime `--ojs-*` theming, and JSON layout export/import[cite: 5, 6, 7].

---

## 📚 Detailed Documentation

For deep dives into each component and version, refer to the dedicated documents in the repository:

* **Web IDE (`overlayJS.webIDE.html`):** [`overlayJS.webIDE.md`](https://github.com/ZalgoSoft/overlayJS/blob/main/overlayJS.webIDE.md)[cite: 1]
* **OverlayJS v1:** [`v1/overlayJS_v1.md`](https://github.com/ZalgoSoft/overlayJS/blob/main/v1/overlayJS_v1.md)[cite: 3]
* **OverlayJS v2 Architecture Brief:** [`v2/BRIEF.md`](https://github.com/ZalgoSoft/overlayJS/blob/main/v2/BRIEF.md)[cite: 5]
* **OverlayJS v2 Reference:** [`v2/README.md`](https://github.com/ZalgoSoft/overlayJS/blob/main/v2/README.md)[cite: 5]

---

## 🗺️ Roadmap & Future Features

**OverlayJS v2 is under active development** with a clear direction toward greater modularity, simplicity, and visual tooling:

* **Extraction of Standalone Subsystems:** Split core subsystems (such as window management, event bus, message boxes/gates, tabs, toasts, and logger) into independent, composable sub-packages/modules so adopters can bundle only what they need.
* **Unified & Simplified Public API:** Consolidate overlapping configuration options, bus commands, and helper methods into a cleaner, more ergonomic high-level API while keeping low-level extension hooks intact.
* **Leaner Codebase:** Trim redundant helpers, duplicate schema/event boilerplate, and legacy paths as modules are extracted and standardized.
* **UI Generator for Custom Windows & Controls:** Introduce an interactive visual builder/generator to design custom window types, header/system buttons, tab layouts, and `MessageBox` rules—reducing heavy manual coding for recurring UI patterns.
* **Planned & Prospective Capabilities:**
  * **Declarative JSON/Schema Window & Control Definitions:** Export/import full custom window prototypes, button bindings, and event gates—not just open window instances—for shareable scriptlet presets.
  * **Workspace Snapping, Tiling & Multi-Monitor Bounds Clamping:** Optional viewport clamping, edge snapping, and quick tile/minimize/dock states for crowded multi-window workspaces.
  * **Record/Replay Event Bus Sessions:** Capture bus event streams in `BusInspector` or `Logger` and replay them deterministically for reproducing UI bugs and testing gates.
  * **Scoped Shadow DOM / Style Containment Option:** Optional shadow/style isolation modes for hostile third-party host pages where global CSS rules might interfere with embedded controls.

