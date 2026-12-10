# 🧩 OverlayJS 2.0.0

A zero-dependency, event-driven UI overlay, window-management, and declarative dialog framework built for floating widgets, interactive dashboards, media playback, and scriptlet/userscript injection with minimal user code[cite: 5, 6].

---

## 📖 Overview & Architecture

**OverlayJS 2.0.0** is a modular, UMD-packaged JavaScript framework (`CommonJS`, `AMD`, and browser globals) structured around a centralized `Root` controller, an indexed `Registry`, a depth-guarded `EventBus`, and composable `Subsystem` components[cite: 5].

Unlike traditional UI widget sets where controls manipulate one another directly, **OverlayJS 2.0.0** decouples state, commands, and reactions through an event bus and a declarative rule engine (`MessageBoxList` + `MessageBoxRouter`)[cite: 5]. Windows, tabs, toolbars, settings, toasts, console logging, and modal dialogs all register into a unified runtime graph that supports live theme updates, layout serialization (`exportLayout` / `importLayout`), and full lifecycle teardown (`destroy` / `wipe`)[cite: 5].

### Subsystem Relationship & Data Flow

* **`Root` & `Registry`:** `Root` mounts an isolated `.ojs-root` container, applies CSS custom properties (`--ojs-*`), initializes built-in subsystems, and exposes `Registry` collections (`windows`, `tabs`, `settings`, `messageBoxList`, `windowTypes`, `headerButtons`, `systemButtons`, `settingsRegistry`) along with event payload schemas[cite: 5, 7].
* **`EventBus` & `MessageBoxRouter`:** Every interaction, state change, or command flows through `EventBus` (`on`, `once`, `onAny`, `off`, `offAll`, `emit`)[cite: 5]. `MessageBoxRouter` intercepts bus emissions in two phases: **gate** mode can pause and defer an event until one or more chained modal confirmations approve it, while **after** / **decorate** modes trigger reactive dialogs after dispatch[cite: 5]. Built-in recursion limits, per-event log sampling, and error channels (`error:*`) prevent runaway loops and isolate subscriber failures[cite: 5].
* **`WindowManager` & `Window`:** `WindowManager` enforces window capacity policies (`warn`, `block`, `close-oldest`), computes placement (`cascade`, `random`, `fixed`), normalizes z-index stacking (including `alwaysOnTop` elevation), and handles pointer-based dragging and resizing (`pointerdown` / `pointermove` / `pointerup` / `pointercancel` with pointer capture)[cite: 5, 7]. Each `Window` instance inherits from `Subsystem`, manages its own header/close controls, `ResizeObserver` updates (throttled via `requestAnimationFrame`), wheel zoom/scaling, embedded `Tabs`, and `window:creating` → `window:created` → `window:ready` / `window:closing` → `window:closed` / `window:destroying` lifecycle hooks[cite: 5].
* **`MessageBox` & `MessageBoxList`:** `MessageBox` renders stacked modal/non-modal dialogs with button presets or custom buttons, keyboard navigation (`Escape`, `Enter`, `Tab` focus trapping), backdrop dismissal, focus restoration, and target/root/browser locking (`none`, `parent`, `browser` with optional visual filters)[cite: 5, 7]. `MessageBoxList` indexes declarative rules by exact event, glob, or regex—matching event names, payload fields, predicates, and window/type contexts[cite: 5].
* **`SettingsPanel`, `SystemBar`, `ToastSystem`, `Tabs`, `BusInspector` & `Logger`:** All UI and diagnostic modules extend `Subsystem` (tracking subscriptions for automatic cleanup) and react to `settings:changed`, `theme:changed`, and domain bus events[cite: 5]. `Logger` mirrors filtered/leveled bus activity to `console` and custom sink functions, while `BusInspector` provides live event filtering (`subs>0`), schema-driven payload forms, and manual event emission[cite: 5, 6, 7].

---

## 🧱 Subsystems & Responsibilities

| Subsystem / Component | Role & Key Capabilities |
| :--- | :--- |
| **Root & Registry** | Initializes runtime instances (`init`, `getRoot`, `getRoots`, `diagnostics`), manages `Registry` maps/lists, applies CSS variable themes (`applyTheme`, `setTheme`), exports/imports layouts as JSON, and performs page/instance cleanup (`wipe`, `destroy`) |
| **EventBus** | High-throughput pub/sub bus with priority `onAny` wildcards, `once` subscriptions, `offAll`, circular-buffer event log (`LOG_CAP = 5000`), rate-limited log sampling, recursion guard, and subscriber/log/event statistics |
| **WindowManager & Window** | Pointer-driven drag & corner resize, `requestAnimationFrame`-throttled `ResizeObserver`, proportional content scaling (`zoom`) or size zoom with right-edge scroll dead zone, `alwaysOnTop` and `focusable` flags, window type inheritance (`extend`), and `serialize()` state export |
| **MessageBox, List & Router** | Promise-based `ask()` API plus declarative event-driven dialogs (`gate`, `after`, `decorate`), exact/glob/regex matching, global/per-window-type/window-function templates, focus trapping, and parent/browser lock modes |
| **Tabs** | Standalone or window-embedded tab strip (`createTabs` or window `tabs` config) supporting HTML, DOM elements, or factory functions, active tab switching, dynamic add/remove, and `tab:changed` notifications |
| **SettingsPanel** | Auto-generated drawer grouped by `scope` (`logger`, `window`, `manager`, `toasts`, `messageBox`, `systemBar`, plus custom settings) using typed field factories (`boolean`, `select`, `number`, `text`), plus live toggle/removal of `messageBoxList` rules |
| **SystemBar** | Configurable corner dock (`top-left`, `top-right`, `bottom-left`, `bottom-right`, and layout variants) for system actions, with built-in confirmation gating via `MessageBoxList` |
| **ToastSystem** | Corner-anchored notification stack (`info`, `success`, `error`, `warn`) with configurable position, visible item cap (`limit`), auto-dismiss timers, and `toast:show` / `toast:shown` / `toast:hidden` events |
| **BusInspector** | Dedicated `bus` window for inspecting event logs, toggling `subs>0` filtering, generating input fields from event schemas, and emitting events on demand |
| **Logger & Video Helpers** | Severity-filtered (`debug`, `info`, `warn`, `error`, `off`) and event-filtered logger with pluggable `sink()` callbacks, paired with `video` window helpers (`detectFormat`, `cdnFor`, `startStream`, `restartStream`, `destroyVideo`) for MP4, HLS, FLV, and MPEG-TS with multi-CDN fallback[cite: 5, 6, 7] |

---

## 📊 Key Capabilities Summary

| Capability Area | Highlights in OverlayJS 2.0.0 |
| :--- | :--- |
| **Extensibility & Prototyping** | Custom window types via `registerWindowType` with `extend` inheritance (merging defaults, `init`/`destroy` hooks, `messageBoxTemplates`, and `messageBoxHooks`), custom header/system buttons, custom settings, and custom event payload schemas |
| **Event & Message Automation** | Declarative `messagebox:register` / `messagebox:unregister` rules with `exact`, `glob`, `regex`, and `prefix` event matching; `strict`, `loose`, `regex`, `fn`, and custom `predicate` payload matching; `once` rules and `gate` approval chains |
| **Input, Layout & Theming** | Unified Pointer Events (`pointerdown`/`move`/`up`/`cancel`) with pointer capture for mouse, touch, and pen; `cascade`, `random`, and `fixed` placement; `maxWindows` limits with `warn`, `block`, or `close-oldest` policies; runtime `--ojs-*` theme overrides |
| **Observability & Portability** | Bus statistics (`stats()`), orphan/subscriber tracking, `Logger` sinks, `BusInspector` live log & emitter, `diagnostics()` across roots, and JSON `exportLayout()` / `importLayout()` for windows and `messageBoxList` declarations[cite: 5, 6, 7] |

---

## 🆕 What’s New Compared to Version 1

| Area | Version 1 (`1.7.0`) | Version 2 (`2.0.0`) |
| :--- | :--- | :--- |
| **Architecture & Base** | Prototype-based classes with ad-hoc event wiring and manual teardown | ES `class` architecture built on a `Subsystem` base class, centralized `Registry`, `safe()` / `fatal()` error wrappers, and recursion/depth protection |
| **Event Bus & Schemas** | Basic `on` / `off` / `emit` and `onLog` with static event list and prefix resolvers | Added `once`, `onAny` (with priority), `offAll`, `eventsWithSubs()`, `stats()`, ring-buffer log with per-event rate sampling, and extensible `registerSchema()` + `SCHEMA_LEVELS` |
| **Declarative Dialogs (`MessageBox`)** | No built-in modal dialog engine or event-triggered confirmation system | Full `MessageBox` subsystem (`ask()`, presets, custom buttons, keyboard/focus trap, backdrop dismiss, `parent`/`browser` locks + filters) paired with `MessageBoxList` and `MessageBoxRouter` (`gate` / `after` / `decorate` modes) |
| **Window Management & Input** | Mouse events (`mousedown`/`mousemove`/`mouseup`), basic `draggable`/`zoomable`/`scalable`/`resizable`/`closable` flags, synchronous `close()` | Pointer Events (`pointerdown`/`pointermove`/`pointerup`/`pointercancel`) with pointer capture; added `focusable`, `alwaysOnTop`, `contentLayout`, `window:creating` / `window:ready` / `window:closing` / `window:destroying` hooks, rAF-throttled `ResizeObserver`, max-window overflow policies (`warn`/`block`/`close-oldest`), and async `close()` returning a Promise |
| **Logging, Theming & Layout** | No dedicated `Logger` subsystem or runtime theme API; basic window-only export | Added `Logger` subsystem (`level`, `enabled`, `filter`, `sink()`), `applyTheme()` / `setTheme()` over CSS variables, `warn` toast type & `limit` setting, `subs>0` filter in `BusInspector`, and `exportLayout()` / `importLayout()` (including windows and `messageBoxList` rules)[cite: 3, 5, 6, 7] |

---

## 💡 Potential & Use Cases

* **Scriptlets, Bookmarklets & Userscripts:** Inject self-contained floating toolbars, inspectors, or action panels into arbitrary web pages with minimal host code, scoped CSS variables, automatic subscription cleanup, and safe `destroy()` / `wipe()` teardown[cite: 5, 7].
* **Interactive Guardrails & Confirmation Workflows:** Intercept critical actions or bus events via `gate` rules in `MessageBoxList` to prompt users before destructive operations, window closures, playback changes, or state transitions proceed[cite: 5, 6].
* **Live Media & Stream Monitoring Consoles:** Combine `video` windows, multi-CDN HLS/FLV/MPEG-TS/MP4 loading, `alwaysOnTop` windows, layout JSON export/import, and event bus triggers for multi-feed monitoring or control panels[cite: 5, 6].
* **In-App Debuggers, Admin Overlays & Telemetry HUDs:** Expose runtime settings in `SettingsPanel`, stream diagnostic events through `Logger` sinks or `BusInspector`, and inspect/trigger events live without rebuilding the host application[cite: 5, 6].
* **Modular Client-Side Workspaces:** Assemble embeddable multi-window and tabbed interfaces where new window prototypes, toolbar actions, and event handlers plug in cleanly without tightly coupling components[cite: 5, 6].

---

## 🧩 Functional Block Diagram

```text
+-----------------------------------------------------------------------+
|                       Host Page / Scriptlet Code                      |
+-----------------------------------+-----------------------------------+
                                    |  OverlayJS.init(host, opts)
                                    v
+-----------------------------------------------------------------------+
|                                 Root                                  |
|  - Lifecycle: init(), wipe(), destroy(), exportLayout(), importLayout()|
|  - Theming: applyTheme(), setTheme() (--ojs-* CSS variables)          |
|  - Central Registry: windows, tabs, settings, messageBoxList, types,  |
|    headerButtons, systemButtons, settingsRegistry, schemas            |
+-------+-------------------+-------------------+-----------------------+
        |                   |                   |
        | emits /           | registers /       | reads / writes
        | subscribes        | dispatches        | state
        v                   v                   v
+---------------+   +---------------+   +-------------------------------+
|   EventBus    |   |MessageBoxRouter|   |      Settings & Controls      |
| - on/once/off |   | - gate (pause |   | - SettingsPanel (by scope)    |
| - onAny (prio)|   |   & approve)  |   | - SystemBar (dock + confirm)  |
| - ring log &  |   | - after /     |   | - ToastSystem (stack & limit) |
|   rate sample |   |   decorate    |   | - Tabs (standalone/embedded)  |
| - depth guard |   +-------+-------+   | - Logger (console + sinks)    |
+-------+-------+           |           | - BusInspector (live & emit)  |
        |                   v           +-------------------------------+
        |           +---------------+
        |           |  MessageBox   |
        |           | - ask()       |
        |           | - templates   |
        |           | - parent/     |
        |           |   browser lock|
        |           +---------------+
        |
        v
+-----------------------------------------------------------------------+
|                            WindowManager                              |
|  - Placement: cascade, random, fixed                                  |
|  - Capacity & Z-order: maxWindows, policies, alwaysOnTop, focusable   |
|  - Pointer drag & resize, rAF ResizeObserver, wheel zoom / CSS zoom   |
+-----------------------------------+-----------------------------------+
                                    |  creates & manages
                                    v
+-----------------------------------------------------------------------+
|                                Window                                 |
|  - Custom types & extend inheritance (init / destroy / hooks / tpls)  |
|  - Header & close buttons, contentLayout, embedded Tabs, serialize() |
|  - Media helpers: MP4, HLS (.m3u8), FLV (.flv), MPEG-TS (.ts) + CDN   |
+-----------------------------------------------------------------------+
```[cite: 5, 6, 7]

---

## ⚡ Basic Usage

### 1. Minimal Code to Add a Window

```javascript
const root = OverlayJS.init(document.body);

root.windowManager.create('window', {
  title: 'Hello',
  html: '<p>Window content</p>',
  width: 360,
  height: 200
});
```[cite: 5]

### 2. Passing an Event from One Window to Another via the Bus

```javascript
const app = OverlayJS.init(document.body);

const sender = app.windowManager.create('window', {
  title: 'Sender',
  html: '<button id="send-ping">Send Ping</button>'
});

const receiver = app.windowManager.create('window', {
  title: 'Receiver',
  html: '<div id="status">Waiting...</div>'
});

// Receiver subscribes to a custom bus event
receiver.on('app:ping', (payload) => {
  const target = receiver.contentEl.querySelector('#status');
  if (target) target.textContent = `From ${payload.from}: ${payload.message}`;
});

// Sender emits the event onto the shared bus
sender.contentEl.querySelector('#send-ping').addEventListener('click', () => {
  app.bus.emit('app:ping', { from: sender.id, message: 'Hello receiver!' });
});
```[cite: 5]

---

## 📋 Additional Mentioned Features

* **Universal Packaging & Multi-Instance Support**
  * Works as a zero-dependency UMD module (`CommonJS`, `AMD`, or browser global) with configurable global exposure name (`expose`) or disabled global exposure (`expose: false`)
  * Supports multiple independent `Root` instances and lookup helpers (`getRoot(id)`, `getRoots()`, `diagnostics()`)
* **Window Behavior, Geometry & Serialization**
  * Per-window and global flags: `draggable`, `zoomable`, `scalable`, `resizable`, `closable`, `focusable`, and `alwaysOnTop`
  * Wheel zoom with a right-edge scroll dead zone (`ZOOM_DEAD_ZONE`), proportional CSS `zoom` scaling (`0.25x`–`5.0x`) with scale rebasing on resize, and `requestAnimationFrame`-throttled `ResizeObserver` events
  * Asynchronous `close()` returning a `Promise` with cancelable `window:closing` events and `onClose` handlers, plus `serialize()` for exporting window state and tabs
* **Declarative Dialogs & Event Bus Controls**
  * `MessageBox` presets (`ok`, `ok-cancel`, `yes-no`, `yes-no-cancel`, `retry-cancel`), custom buttons, keyboard focus trapping (`Tab`, `Shift+Tab`, `Enter`, `Escape`), backdrop dismissal, focus restoration, and `none` / `parent` / `browser` lock modes with visual filters
  * `MessageBoxList` and `MessageBoxRouter` supporting `gate`, `after`, and `decorate` modes, `once` rules, `exact` / `glob` / `regex` / `prefix` event matching, and `strict` / `loose` / `regex` / `fn` / `predicate` payload matching
  * `EventBus` capabilities including `once`, `onAny` with priority ordering, `offAll`, `eventsWithSubs()`, circular log buffer (`LOG_CAP = 5000`) with per-event rate sampling, recursion depth guard, and `stats()`
* **UI Components, Media & Diagnostics**
  * `SystemBar` button confirmation gates, visibility callbacks, and dock positioning (`top-left`, `top-right`, `bottom-left`, `bottom-right`, plus center dock variants in CSS)
  * `ToastSystem` severity styles (`info`, `success`, `error`, `warn`), visible `limit`, and `toast:show` / `toast:shown` / `toast:hidden` events
  * `Tabs` supporting string HTML, `HTMLElement`, or factory functions, standalone or embedded inside windows
  * `Logger` with severity levels (`debug`, `info`, `warn`, `error`, `off`), event filters, and custom `sink()` callbacks, paired with `BusInspector` (`subs>0` filter and schema-driven forms) and lazy-loaded `hls.js` / `flv.js` / `mpegts.js` / MP4 media helpers with multi-CDN fallback[cite: 5, 6, 7]

