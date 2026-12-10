# 🧩 OverlayJS (`overlayjs.js`)

A zero-dependency, modular JavaScript UI overlay and window-management framework designed for building floating widgets, interactive dashboards, media players, and injectable scriptlets/bookmarklets with minimal user code[cite: 3].

---

## 📖 Overview & Purpose

**OverlayJS** (`v1.7.0`) provides a complete desktop-like windowing environment inside any DOM container[cite: 3]. Packaged as a Universal Module Definition (UMD) library (`CommonJS`, `AMD`, and browser global `window.OverlayJS`), it requires zero build tools or external runtime dependencies out of the box, dynamically loading optional streaming engines (`hls.js`, `flv.js`, `mpegts.js`) on demand only when media playback is invoked[cite: 3].

Instead of writing repetitive boilerplate for dragging, resizing, z-index stacking, event routing, settings persistence, and DOM teardown, developers register custom window prototypes, header/toolbar actions, settings schemas, and event listeners against a centralized `Root` instance[cite: 3].

---

## ✨ Core Advantages

* **Zero Dependencies & UMD Ready:** Pure ES5-compatible vanilla JavaScript (`'use strict'`) with UMD exports—works seamlessly via `<script>` tag injection, bookmarklets, userscripts, or module bundlers[cite: 3].
* **Full Class & Prototype Extensibility:** Register custom window types (`registerWindowType`) with inheritance (`extend`), default configurations, and custom `init` / `destroy` lifecycle hooks[cite: 3].
* **Centralized Registry & Reactive Settings:** All active windows, tab groups, window types, header/system buttons, and scoped settings live inside a single `Root` registry (`root.registry`), automatically synchronized with the UI[cite: 3].
* **Decoupled Event Bus Architecture:** Every subsystem communicates via a built-in publish/subscribe `EventBus` (`root.bus`), complete with a 5,000-entry ring buffer log, live inspection UI, and schema-driven payload dispatching[cite: 3].
* **Minimal User Code:** Initialize a full multi-window interface, floating system dock, slide-out settings drawer, toast notifications, and live event inspector in a handful of declarative calls[cite: 3, 4].
* **Clean Teardown & Isolation:** Scoped under the `.ojs-root` CSS custom-property namespace (`--ojs-*`), supporting clean multi-instance isolation and complete DOM/listener cleanup (`root.destroy()`)[cite: 2, 3].

---

## 🏗️ Architecture & Subsystems

Every `OverlayJS.init(container, opts)` call instantiates an isolated `Root` controller that wires together seven core subsystems:

| Subsystem | Class / Module | Responsibility |
| :--- | :--- | :--- |
| **Root Controller** | `Root` | Central orchestrator holding `registry` (`windows`, `tabs`, `settings`), button/type registries, layout JSON export (`exportLayout()`), DOM wipe (`wipe()`), and lifecycle teardown (`destroy()`). |
| **Event Bus** | `EventBus` | Pub/sub message broker (`on`, `off`, `emit`) with contextual binding, ring-buffer history (`getLog()`), and stream listeners (`onLog()`). |
| **Window Manager** | `WindowManager` & `Window` | Manages floating windows (`fixed` positioning), z-index focus stacking, placement strategies (`cascade`, `random`, `fixed`), max-window limits, drag-and-drop, corner resizing (`ResizeObserver`), and proportional wheel zoom/scaling. |
| **Media Engine** | `initVideo` / `startStream` / `startPlaylist` | Built-in `video` window type supporting native MP4, live HLS (`.m3u8`), FLV (`.flv`), and multi-segment MPEG-TS playlists via lazy-loaded CDN adapters. |
| **System Bar** | `SystemBar` | Configurable floating action dock (`top-left`, `top-center`, `top-right`, `bottom-left`, `bottom-center`, `bottom-right`) driven by `registerSystemButton()`. |
| **Settings Panel** | `SettingsPanel` | Slide-out drawer auto-generated from `registerSetting()` definitions (`boolean`, `select`, `number`, `text`), grouped by `scope` and live-applied across active windows. |
| **Toast & Tabs** | `ToastSystem` & `Tabs` | Stacked, auto-dismissing notifications (`info`, `success`, `error`) wired to `toast:show`, plus embeddable tabbed containers (`createTabs()`). |
| **Bus Inspector** | `BusInspector` | Built-in `bus` window providing a real-time event log viewer and dynamic form/raw-JSON event emitter powered by `EVENT_RESOLVERS`[cite: 3]. |

### Subsystem Interaction Flow

```text
User / Scriptlet Code
        │
        ▼
  ┌───────────┐   registers types/buttons/settings   ┌────────────────────────┐
  │   Root    │ ───────────────────────────────────► │  Centralized Registry  │
  └─────┬─────┘                                      └───────────┬────────────┘
        │                                                        │
        ├──────────────────────► ┌──────────────┐ ◄──────────────┤
        │                        │   EventBus   │                │
        │                        │  (root.bus)  │                │
        │                        └──────┬───────┘                │
        │         emits & listens       │       mutates/queries  │
        ▼                               ▼                        ▼
┌───────────────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐
│ WindowManager │  │  SystemBar   │  │SettingsPanel │  │   ToastSystem    │
│   & Windows   │  │ (Dock Btns)  │  │ (Live UI)    │  │ & BusInspector   │
└───────────────┘  └──────────────┘  └──────────────┘  └──────────────────┘

```

* **Command & State Propagation:** Subsystems avoid tight coupling by emitting and subscribing to standardized bus channels (e.g., `windows:closeAll`, `windows:setAll`, `window:setDraggable`, `settings:changed`, `toast:show`).


* **Dynamic UI Reflection:** Calling `root.registerHeaderButton()`, `root.registerSystemButton()`, or `root.registerSetting()` updates the central registry and emits registration events (`headerbtn:registered`, `sysbtn:registered`), causing active window headers, the `SystemBar`, and the `SettingsPanel` to re-render automatically.


* **Interactive Window Scaling:** Scrolling the mouse wheel over a window (outside the right-hand 15% scroll dead zone) either steps window dimensions (`_zoomBy`) or proportionally scales both the frame and inner content via CSS `zoom` (`_scaleBy`, `0.25x`–`5.0x`) while broadcasting `window:scaled`.



---

## 🚀 Quick Start

Include `overlayjs.css` and `overlayjs.js` (or inject them via scriptlet), mount a root container, and create windows or custom controls:

```javascript
// 1. Create or select a root container
const host = document.createElement('div');
document.body.appendChild(host);

// 2. Initialize OverlayJS
const app = OverlayJS.init(host, {
  systemBar: { position: 'bottom-right' },
  toasts: { position: 'top-right' }
});

// 3. Spawn a floating window
app.windowManager.create('window', {
  title: 'Hello OverlayJS',
  html: '<div style="padding:16px">Drag header to move, scroll wheel to scale, drag corner to resize.</div>',
  width: 420,
  height: 220
});

```

---

## 🛠️ Customization & Extensibility

### Custom Window Prototypes

Extend the base `'window'` type with default options and lifecycle hooks:

```javascript
app.registerWindowType('monitor', {
  extend: 'window',
  defaults: { width: 340, height: 200, restartable: true },
  init(win, cfg) {
    win.contentEl.textContent = 'Monitoring: ' + cfg.target;
    win._timer = setInterval(() => { /* poll */ }, 1000);
  },
  destroy(win) {
    clearInterval(win._timer);
  }
});

app.windowManager.create('monitor', { title: 'CPU', target: 'node-01' });

```

### Custom Header & System Bar Buttons

Inject contextual buttons into every window title bar or the global dock:

```javascript
app.registerHeaderButton({
  id: 'pin',
  label: '📌',
  title: 'Pin window',
  order: 5,
  visible: (win) => win.type === 'window',
  onClick: (win) => app.toasts.show({ text: 'Pinned ' + win.id, type: 'success' })
});

app.registerSystemButton({
  id: 'notify',
  label: '🔔',
  title: 'Trigger notification',
  order: 60,
  onClick: () => app.bus.emit('toast:show', { text: 'Event via bus!', type: 'info' })
});

```

### Custom Settings & Bus Events

Register reactive settings that automatically appear in the slide-out `SettingsPanel` and fire `settings:changed` on update:

```javascript
app.registerSetting({
  scope: 'network',
  key: 'autoReconnect',
  type: 'boolean',
  default: true,
  label: 'Auto-reconnect streams'
});

app.bus.on('settings:changed', ({ scope, key, value }) => {
  console.log(`[${scope}.${key}] ->`, value);
});

```

---

## 📡 Built-in Event Bus Channels

| Category | Events |
| --- | --- |
| **Window Lifecycle** | `window:created`, `window:closed`, `window:focused`, `window:moved`, `window:resized`, `window:scaled`, `window:restarted` |
| **Window Commands** | `window:close`, `window:focus`, `window:restart`, `window:setDraggable`, `window:setZoomable`, `window:setResizable`, `window:setClosable`, `window:setScalable` |
| **Bulk Window Control** | `windows:closeAll`, `windows:destroyAll`, `windows:setAll` |
| **Tabs & Settings** | `tab:created`, `tab:closed`, `tab:changed`, `tabs:closeAll`, `settings:changed`, `settings:opened`, `settings:closed` |
| **UI & Root Actions** | `toast:show`, `systembar:action`, `headerbtn:registered`, `sysbtn:registered`, `root:wipe`, `root:destroy`

 |

---

## 💡 Use Cases

* **Bookmarklets & Browser Scriptlets:** Inject rich multi-window toolkits, DOM inspectors, or automation panels onto any third-party webpage without style collisions or external dependencies.


* **Multi-Stream Video Monitoring:** Open multiple resizable, wheel-scalable HLS, FLV, MPEG-TS, or MP4 players simultaneously with per-window restart and JSON layout export.


* **In-App Debug Consoles & Telemetry HUDs:** Embed an interactive `BusInspector`, live logs, and runtime configuration toggles into web apps or WebViews.


* **Modular Web Dashboards:** Build lightweight floating workspace interfaces with tabbed panels, toast alerts, and user-customizable window behaviors.


