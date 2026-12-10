# OverlayJS 2.0

Zero-dependency overlay-window framework. Bus + composer + independent subsystems.

## Quick start

```html
<link rel="stylesheet" href="overlayjs.css">
<script src="overlayjs.js"></script>
<script>
  const host = document.createElement('div');
  host.className = 'ojs-root';
  document.body.appendChild(host);
  const app = OverlayJS.init(host, { systemBar: { position: 'bottom-right' } });
  app.windowManager.create('window', { title: 'Hello', html: '<p>World</p>' });
</script>
```

## Event order (lifecycle)

- `window:creating → created → activated → focused → ready`; `closing → closed → destroying`.
- `window:ready` — after `type.init` resolves (if `init` returns a Promise).
- `tab:created → added × N → changed → ready`; `tab:changed` is the only activation event (`{ tabsId, id, prevId }`).
- `bus:ready → root:init → root:defaultsReady → root:ready`.
- `messagebox:opened → closed` (with `recordId` when opened via `runFor`).

## Extension points

- `registerSchema(ev, fields, { level })` — BusInspector schema + Logger level.
- `registerWindowType(name, { extend, defaults, init, destroy, messageBoxTemplates, messageBoxHooks })`.
- `messagebox:register({ event, name, value, mode, callbackFunctionName, allowMessageBoxEvents })`.
- `registerSetting({ scope, key, type, default, label, options })`.
- `registerHeaderButton`, `registerSystemButton`.

**Note:** `DEFAULT_SYSTEM_BUTTONS.onClick` is declarative (data, not a switch in body); it emits bus events (`bus:show`, `settings:show`, ...) — no direct subsystem calls.

## MessageBoxRouter contract

- `EventBus.emit` calls `router.shouldDefer(ev, payload, ctx)` — returns `true` only for gate records.
- `decorate`/`after` run in `router._post` (`onAny`, `priority: 100`).
- `payload.__approved` — internal flag, skips gate re-check on re-emit after `ok`.
- `payload._fromRouter` — internal flag, prevents `_post` recursion.

## opts

`applyStyles`, `expose`, `theme`, `systemBar`, `settings`, `toasts`, `logger`, `busInspector`, `messageBox`, `zBase`, `zTop`, `wipeKeep`, `cdn`, `windowTypes`, `window: { max, placement, onLimit }`.

`window.max` — max windows (default 20); `window.placement` — `random`/`cascade`/`fixed`; `window.onLimit` — `warn`/`block`/`close-oldest`. UI-настройки `manager.*` переопределяют `opts.window.*` при изменении.

## Logger sync

- `logger.enabled` — setting (`settings:changed`, `scope: 'logger'`).
- `logger:on` / `logger:off` — API, синхронизируют setting через `setSetting`.
- `toggleLogger` system button — `setSetting('logger', 'enabled', !enabled)`.

## Known tech debt

- `style.zoom` in `Zoom.byScale` — non-standard; `transform: scale` is the long-term plan.
- `OVERLAY_CSS` empty; include `overlayjs.css` separately (CSP-friendly). `applyStyles !== false` emits a warning when `OVERLAY_CSS` is empty.
- `SettingsPanel._render` re-renders all rows on any `settings:changed` — fine for ~20 rows, optimize for 100+.
- `Root.destroy` → `root:destroyed` after `_instances.delete` — subscribers cannot `getRoot(id)`.
- `exportLayout` does not serialize `predicate`/`template`/`onResult`/`HTMLElement` content; `importLayout` warns via `messagebox:importWarn`.


