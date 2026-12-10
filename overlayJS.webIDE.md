# 🧩 OverlayJS Dev Loader (`overlayJS.webIDE.html`)

A zero-build, single-file browser Web IDE designed for rapid development, live patching, and isolated debugging of **OverlayJS** (`overlayjs.js`) and other JavaScript scriptlet/bookmarklet frameworks[cite: 1].

---

## 📖 Overview & Purpose

Developing and debugging injected UI frameworks, bookmarklets, or scriptlets directly inside a live DOM environment often leads to event-propagation conflicts, tedious page reloads, and lost snippets. **OverlayJS Dev Loader** solves this by providing a self-contained three-pane workspace powered by **Ace Editor** with instant hot-injection, persistent `localStorage` state, and an interactive **glass isolation layer** for safe UI/event testing[cite: 1].

While pre-configured for **OverlayJS** (`overlayjs.css`, `overlayjs.js`, and `.ojs-root` cleanup hooks), its lightweight architecture makes it trivial to adapt for any custom scriptlet, userscript, or injectable widget framework[cite: 1].

---

## ✨ Key Features

### 1. Three-Pane Live Workspace
* **CSS Pane (`overlayjs.css`):** Live-injects styles into `<style id="ojs-injected-css">` upon saving, letting you iterate on component themes and layouts without resetting JavaScript state[cite: 1].
* **Framework Pane (`overlayjs.js`):** Evaluates and hot-swaps the core library script via `<script id="ojs-injected-js">`, automatically tearing down previous instances before re-injecting[cite: 1].
* **Console / Runner Pane (`console code`):** Acts as an execution scratchpad for demo initialization, API calls, and automated test suites against the loaded framework[cite: 1].

### 2. Event-Isolated Overlay Sandbox (`overlay-glass`)
* Clicking **▶ Run** activates a full-viewport backdrop (`#overlay-glass`) with `backdrop-filter: blur(3px)` and `pointer-events: auto` before executing your console script[cite: 1].
* **Why it matters:** Captures background pointer and click events so stray interactions do not leak into the underlying IDE editors or toolbars while testing drag-and-drop, modals, focus traps, or custom event listeners[cite: 1].
* Can be dismissed anytime via the floating **✕ Stop overlay (Esc)** button or by pressing the **`Esc`** key[cite: 1].

### 3. Smart CSS Rule Patching & Diff Preview
* **Patch Merger (`Replace ▾`):** Paste partial CSS snippets to intelligently merge them into your main stylesheet—existing selectors are updated in place, new selectors are appended, and `:root` CSS custom properties (`--var`) are merged at the variable level rather than overwriting the entire `:root` block[cite: 1].
* **Visual Diff Modal (`Preview`):** Inspects the merge plan before applying it, listing exact counts and names of **Replaced** vs. **Added** selectors[cite: 1].

### 4. JS Signature Lookup & Navigation
* **Quick Jump (`Find ▾`):** Parses `function name()`, `var name = function()`, `Class.prototype.method = function()`, and `var obj = {}` signatures from pasted snippets, matches them against the main framework buffer, and generates clickable line links that jump the Ace Editor cursor straight to the target definition[cite: 1].

### 5. Built-in Code Utilities & Persistence
* **Syntax Balance Validator (`Validate`):** Scans braces `{}`, brackets `[]`, parentheses `()`, and string quotes (ignoring `//` and `/* */` comments) to catch unclosed delimiters with exact line numbers before execution[cite: 1].
* **Code Formatter (`Beautify`):** Lightweight bracket- and semicolon-aware indentation formatter for CSS and JS panes[cite: 1].
* **Automatic Persistence:** All three buffers are stored in browser `localStorage` (`overlayjs.css`, `overlayjs.js`, `overlayjs.console`) and automatically restored and injected on page boot[cite: 1].
* **Clean Lifecycle Management:** **↻ Reload All** destroys active `.ojs-root` nodes, resets global `window.OverlayJS` / `window.overlayjs` references, re-injects CSS/JS, and re-runs the console script after a `300ms` settle delay; **🗑 Clear** wipes `localStorage` for a fresh start[cite: 1].

---

## 🚀 Quick Start

1. **Open the IDE:** Open `overlayJS.webIDE.html` directly in any modern browser (no local server, bundler, or `npm install` required; loads Ace Editor from jsDelivr CDN)[cite: 1].
2. **Load Your Assets:**
   * Paste your stylesheet into the **`overlayjs.css`** pane and click **💾 Update**[cite: 1].
   * Paste the framework source into the **`overlayjs.js`** pane and click **💾 Update**[cite: 1].
3. **Write a Test / Demo Script:** In the **`console code`** pane, add your initialization code (e.g., creating an overlay window or running UI assertions) and click **💾 Update**[cite: 1].
4. **Execute in Isolation:** Click **▶ Run** in the top toolbar to launch the glass backdrop and run your script[cite: 1]. Press **`Esc`** when finished to return to editing[cite: 1].

---

## Screenshots

  ![1](v1/ov0.png)
  ![2](v1/ov1.png)
    

## 🛠️ Adapting for Your Own Scriptlet Framework

Because the entire IDE lives in a single HTML file, customizing it for another scriptlet or library takes only a few edits[cite: 1]:

1. **Change Storage Keys:** Update the `KEYS` object to avoid `localStorage` collisions across projects[cite: 1]:
```javascript
   const KEYS = { css: 'myscriptlet.css', js: 'myscriptlet.js', code: 'myscriptlet.console' };
``` 

2. **Customize Teardown Logic:** Modify `cleanupOverlay()` to match your framework's DOM root selectors and global namespace:


```javascript
function cleanupOverlay() {
  document.querySelectorAll('.my-widget-root').forEach(el => el.remove());
  delete window.MyScriptlet;
}
```


3. **Adjust Z-Index Layering:** Ensure your scriptlet's UI renders above `#overlay-glass` (`z-index: 500` / `100000`) while remaining below `#overlay-stop-btn` (`z-index: 100001`) so the emergency exit button stays accessible.



---

## 💡 Use Cases

* **Bookmarklet & Scriptlet Development:** Prototype self-contained tools meant to be injected into third-party web pages without constantly switching tabs or re-pasting into DevTools.


* **DOM Event & Focus Debugging:** Test modal overlays, custom context menus, drag handlers, and keyboard shortcuts on an isolated glass surface without accidental clicks disrupting the IDE.


* **AI-Assisted / Iterative Patching:** Paste partial CSS rules or JS function signatures generated during refactoring to preview selector diffs and locate target methods immediately.


* **Offline-Capable Portable Sandbox:** Keep a single HTML file on disk or in a repo for quick UI reproduction tests and regression checks.



```

```
