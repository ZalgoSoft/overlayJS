(function (global, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory();
  else if (typeof define === 'function' && define.amd) define([], factory);
  else global.OverlayJS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ============================================================
   * SECTION: CONSTANTS
   * ============================================================ */

  const VERSION = '2.0.0';
  const PREFIX = 'ojs';
  const Z_BASE = 1000;
  const Z_TOP = 9000;
  const Z_NORMALIZE_THRESHOLD = 1000;
  const CASCADE_STEP = 32;
  const BORDER = 2;
  const SCALE_NUM = 26;
  const SCALE_DEN = 25;
  const SCALE_MIN = 0.25;
  const SCALE_MAX = 5.0;
  const ZOOM_STEP = 40;
  const ZOOM_DEAD_ZONE = 0.15;
  const LOG_CAP = 5000;
  const LOG_SAMPLE_MS = 1000;
  const LOG_SAMPLE_MAX = 5;
  const RECURSION_LIMIT = 64;
  const POINTER_DOWN = 'pointerdown';
  const POINTER_MOVE = 'pointermove';
  const POINTER_UP = 'pointerup';
  const POINTER_CANCEL = 'pointercancel';
  const KEEP_TAGS = { SCRIPT: 1, STYLE: 1, LINK: 1, META: 1 };
  const DEFAULT_MSG_EVENT = 'windows:closeAll';
  const TYPE_WINDOW = 'window';
  const TYPE_VIDEO = 'video';
  const TYPE_BUS = 'bus';
  const LOGGER_LEVELS = { debug: 0, info: 1, warn: 2, error: 3, off: 99 };
  const TOAST_TYPES = { info: 'info', success: 'success', error: 'error', warn: 'warn' };
  const PLACEMENT = { random: 1, cascade: 1, fixed: 1 };
  const LIMIT_POLICIES = { warn: 1, block: 1, 'close-oldest': 1 };
  const Z_FLAGS = ['draggable', 'zoomable', 'scalable', 'resizable', 'closable', 'focusable', 'alwaysOnTop'];

  const WINDOW_DEFAULTS = {
    title: '', width: 480, height: 320, minWidth: 160, minHeight: 80, x: null, y: null,
    draggable: true, zoomable: true, scalable: true, resizable: true, closable: true,
    focusable: true, alwaysOnTop: false, restartable: false, video: false, url: '', format: '',
    onMove: null, onResize: null, onClose: null, onDestroy: null, onRestart: null, onOpenUrl: null,
    confirmClose: false,
    events: null, html: null, element: null, className: '', contentLayout: 'block', headerButtons: null, tabs: null,
  };

  const MB_DEFAULTS = {
    title: 'Confirm?', text: '', icon: 'question', buttons: 'ok-cancel', lock: 'parent',
    filter: 'blur(4px) grayscale(0.3)', alwaysOnTop: true, modal: true, backdrop: true,
    cancelButton: 'cancel', defaultButton: null, customButtons: null, iconHtml: null, onResult: null
  };

  const MB_PRESETS = {
    'ok': [{ id: 'ok', label: 'OK', value: true, kind: 'primary' }],
    'ok-cancel': [{ id: 'ok', label: 'OK', value: true, kind: 'primary' }, { id: 'cancel', label: 'Cancel', value: false, kind: 'default' }],
    'yes-no': [{ id: 'yes', label: 'Yes', value: true, kind: 'primary' }, { id: 'no', label: 'No', value: false, kind: 'default' }],
    'yes-no-cancel': [{ id: 'yes', label: 'Yes', value: true, kind: 'primary' }, { id: 'no', label: 'No', value: false, kind: 'default' }, { id: 'cancel', label: 'Cancel', value: false, kind: 'default' }],
    'retry-cancel': [{ id: 'retry', label: 'Retry', value: true, kind: 'primary' }, { id: 'cancel', label: 'Cancel', value: false, kind: 'default' }]
  };

  const MB_ICONS = { info: 'ℹ', warning: '⚠', error: '✕', question: '?', success: '✓' };

  const MB_DECL_DEFAULTS = {
    id: null, event: null, typeName: null, winId: null, name: null, value: null,
    callbackFunctionName: null, template: null, mode: 'after', once: false, enabled: true,
    priority: 0, origin: 'api', eventMatch: null, valueMatch: 'loose', allowMessageBoxEvents: false
  };

  const MB_STATE_DEFAULTS = { running: false, hits: 0, lastFired: 0 };

  const DEFAULT_SETTINGS = [
    { scope: 'logger', key: 'level', type: 'select', default: 'info', label: 'Log level', options: ['debug', 'info', 'warn', 'error', 'off'] },
    { scope: 'logger', key: 'enabled', type: 'boolean', default: true, label: 'Enabled' },
    { scope: 'window', key: 'draggable', type: 'boolean', default: true, label: 'Draggable' },
    { scope: 'window', key: 'zoomable', type: 'boolean', default: true, label: 'Zoomable' },
    { scope: 'window', key: 'scalable', type: 'boolean', default: true, label: 'Scalable' },
    { scope: 'window', key: 'resizable', type: 'boolean', default: true, label: 'Resizable' },
    { scope: 'window', key: 'focusable', type: 'boolean', default: true, label: 'Focusable' },
    { scope: 'window', key: 'alwaysOnTop', type: 'boolean', default: false, label: 'Always on top' },
    { scope: 'manager', key: 'maxWindows', type: 'number', default: 20, label: 'Max windows', options: { min: 1, max: 200 } },
    { scope: 'manager', key: 'placement', type: 'select', default: 'cascade', label: 'Placement', options: ['random', 'cascade', 'fixed'] },
    { scope: 'manager', key: 'enforceMaxWindows', type: 'select', default: 'warn', label: 'On limit', options: ['warn', 'block', 'close-oldest'] },
    { scope: 'toasts', key: 'position', type: 'select', default: 'top-right', label: 'Position', options: ['top-right', 'top-left', 'bottom-right', 'bottom-left'] },
    { scope: 'toasts', key: 'limit', type: 'number', default: 3, label: 'Max visible' },
    { scope: 'messageBox', key: 'lock', type: 'select', default: 'parent', label: 'Lock', options: ['none', 'parent', 'browser'] },
    { scope: 'messageBox', key: 'alwaysOnTop', type: 'boolean', default: true, label: 'Always on top' },
    { scope: 'systemBar', key: 'position', type: 'select', default: 'bottom-right', label: 'Position', options: ['top-left', 'top-right', 'bottom-left', 'bottom-right'] },
{ scope: 'window', key: 'closable', type: 'boolean', default: true, label: 'Closable' },
  ];

  const DEFAULT_SYSTEM_BUTTONS = [
    { id: 'bus', label: '⇄', title: 'Bus inspector', order: 10, onClick: (root) => root.bus.emit('bus:show') },
    { id: 'settings', label: '⚙', title: 'Settings', order: 20, onClick: (root) => root.bus.emit('settings:show') },
    { id: 'addWindow', label: '+', title: 'Add window', order: 30, onClick: (root) => root.windowManager.create('window', { title: 'Window ' + Date.now() }) },
    { id: 'closeAll', label: '✕', title: 'Close all', order: 40, confirm: true, onClick: (root) => root.bus.emit('windows:closeAll', { reason: 'closeAll' }) },
    { id: 'export', label: '⤓', title: 'Export layout', order: 50, onClick: (root) => { const json = root.exportLayout(); root.bus.emit('logger:show', { text: json, level: 'info' }); } },
    { id: 'wipe', label: '⌫', title: 'Wipe page', order: 60, confirm: true, onClick: (root) => root.bus.emit('root:wipe') },
    { id: 'destroy', label: '⏻', title: 'Destroy OverlayJS', order: 70, confirm: true, onClick: (root) => root.destroy() }
  ];

  const THEME = {
    bg: '#1e1e1e', panel: '#252526', panel2: '#2d2d2d', border: '#3e3e42', borderHover: '#5a5a60',
    text: '#d4d4d4', textDim: '#9a9a9a', accent: '#0e639c', accentHover: '#1177bb',
    headerBg: '#212c37', headerBgInactive: '#2a2a2e', headerText: '#e6e6e6', headerTextInactive: '#8a8a8a',
    radius: '8px', shadow: '0 8px 32px rgba(0,0,0,.55)', font: "'Segoe UI',Arial,sans-serif", fs: '13px'
  };

  const OVERLAY_CSS = '';

  /* ============================================================
   * SECTION: SCHEMAS
   * ============================================================ */

  const SCHEMAS = new Map();
  const SCHEMA_LEVELS = new Map();

  const registerSchema = (ev, fields, meta) => {
    SCHEMAS.set(ev, typeof fields === 'function' ? fields : () => ({ fields }));
    if (meta && meta.level) SCHEMA_LEVELS.set(ev, meta.level);
  };

  registerSchema(DEFAULT_MSG_EVENT, [{ key: 'reason', type: 'text', value: 'closeAll' }], { level: 'info' });
  registerSchema('bus:show', [], { level: 'info' });
  registerSchema('settings:show', [], { level: 'info' });
  registerSchema('bus:ready', [{ key: 'version', type: 'text', value: '' }], { level: 'info' });
  registerSchema('bus:subscribed', [{ key: 'ev', type: 'text', value: '' }, { key: 'count', type: 'number', value: 0 }], { level: 'debug' });
  registerSchema('bus:unsubscribed', [{ key: 'ev', type: 'text', value: '' }, { key: 'count', type: 'number', value: 0 }], { level: 'debug' });
  registerSchema('root:init', [{ key: 'version', type: 'text', value: '' }], { level: 'info' });
  registerSchema('root:ready', [], { level: 'info' });
  registerSchema('root:defaultsReady', [], { level: 'debug' });
  registerSchema('manager:limitReached', [{ key: 'limit', type: 'number', value: 0 }, { key: 'policy', type: 'text', value: '' }], { level: 'warn' });
  registerSchema('manager:createBlocked', [{ key: 'type', type: 'text', value: '' }], { level: 'warn' });
  registerSchema('registry:duplicate', [{ key: 'kind', type: 'text', value: '' }, { key: 'id', type: 'text', value: '' }], { level: 'warn' });
  registerSchema('theme:changed', [{ key: 'partial', type: 'text', value: '' }], { level: 'info' });
  registerSchema('error:fatal', [{ key: 'op', type: 'text', value: '' }, { key: 'message', type: 'text', value: '' }], { level: 'error' });
  registerSchema('error:io', [{ key: 'url', type: 'text', value: '' }, { key: 'op', type: 'text', value: '' }], { level: 'error' });
  registerSchema('error:bus.subscriber', [{ key: 'op', type: 'text', value: '' }], { level: 'error' });
  registerSchema('error:bus.any', [{ key: 'op', type: 'text', value: '' }], { level: 'error' });
  registerSchema('error:bus.depth', [{ key: 'op', type: 'text', value: '' }], { level: 'error' });
  registerSchema('diagnostics:report', [{ key: 'roots', type: 'number', value: 0 }], { level: 'info' });
  /* ---- bus / root ---- */
  registerSchema('bus:ready', [{ key: 'version', type: 'text', value: '' }], { level: 'info' });
  registerSchema('bus:subscribed', [{ key: 'ev', type: 'text', value: '' }, { key: 'count', type: 'number', value: 0 }], { level: 'debug' });
  registerSchema('bus:unsubscribed', [{ key: 'ev', type: 'text', value: '' }, { key: 'count', type: 'number', value: 0 }], { level: 'debug' });
  registerSchema('bus:eventsChanged', [{ key: 'events', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('bus:show', [], { level: 'info' });
  registerSchema('root:init', [{ key: 'version', type: 'text', value: '' }], { level: 'info' });
  registerSchema('root:ready', [], { level: 'info' });
  registerSchema('root:defaultsReady', [], { level: 'debug' });
  registerSchema('root:destroy', [{ key: 'id', type: 'text', value: '' }], { level: 'info' });
  registerSchema('root:destroyed', [{ key: 'id', type: 'text', value: '' }], { level: 'info' });
  registerSchema('root:wipe', [], { level: 'info' });
  registerSchema('root:wiped', [], { level: 'info' });
  registerSchema('diagnostics:report', [{ key: 'roots', type: 'number', value: 0 }], { level: 'info' });

  /* ---- errors ---- */
  registerSchema('error:fatal', [{ key: 'op', type: 'text', value: '' }, { key: 'message', type: 'text', value: '' }, { key: 'error', type: 'text', value: '' }], { level: 'error' });
  registerSchema('error:io', [{ key: 'url', type: 'text', value: '' }, { key: 'op', type: 'text', value: '' }, { key: 'error', type: 'text', value: '' }], { level: 'error' });
  registerSchema('error:bus.subscriber', [{ key: 'op', type: 'text', value: '' }, { key: 'error', type: 'text', value: '' }, { key: 'message', type: 'text', value: '' }], { level: 'error' });
  registerSchema('error:bus.any', [{ key: 'op', type: 'text', value: '' }, { key: 'error', type: 'text', value: '' }, { key: 'message', type: 'text', value: '' }], { level: 'error' });
  registerSchema('error:bus.depth', [{ key: 'op', type: 'text', value: '' }, { key: 'error', type: 'text', value: '' }, { key: 'message', type: 'text', value: '' }], { level: 'error' });

  /* ---- manager / registry ---- */
  registerSchema('manager:limitReached', [{ key: 'limit', type: 'number', value: 0 }, { key: 'policy', type: 'text', value: '' }], { level: 'warn' });
  registerSchema('manager:createBlocked', [{ key: 'type', type: 'text', value: '' }], { level: 'warn' });
  registerSchema('registry:duplicate', [{ key: 'kind', type: 'text', value: '' }, { key: 'id', type: 'text', value: '' }, { key: 'origin', type: 'text', value: '' }], { level: 'warn' });
  registerSchema('theme:changed', [{ key: 'partial', type: 'text', value: '' }], { level: 'info' });

  /* ---- settings ---- */
  registerSchema('settings:show', [], { level: 'info' });
  registerSchema('settings:changed', [{ key: 'scope', type: 'text', value: '' }, { key: 'key', type: 'text', value: '' }, { key: 'value', type: 'text', value: '' }, { key: 'source', type: 'text', value: 'api' }], { level: 'info' });
  registerSchema('settings:registered', [{ key: 'scope', type: 'text', value: '' }, { key: 'key', type: 'text', value: '' }], { level: 'debug' });

  /* ---- header / system buttons ---- */
  registerSchema('headerbtn:registered', [{ key: 'id', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('sysbtn:registered', [{ key: 'id', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('systembar:action', [{ key: 'id', type: 'text', value: '' }], { level: 'info' });

  /* ---- window types ---- */
  registerSchema('windowType:registered', [{ key: 'name', type: 'text', value: '' }], { level: 'debug' });

  /* ---- windows ---- */
  registerSchema('window:creating', [{ key: 'type', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('window:created', [{ key: 'id', type: 'text', value: '' }, { key: 'type', type: 'text', value: '' }], { level: 'info' });
  registerSchema('window:ready', [{ key: 'id', type: 'text', value: '' }, { key: 'type', type: 'text', value: '' }, { key: 'error', type: 'text', value: '' }], { level: 'info' });
  registerSchema('window:activated', [{ key: 'id', type: 'text', value: '' }], { level: 'info' });
  registerSchema('window:deactivated', [{ key: 'id', type: 'text', value: '' }], { level: 'info' });
  registerSchema('window:focused', [{ key: 'id', type: 'text', value: '' }], { level: 'info' });
  registerSchema('window:closing', [{ key: 'id', type: 'text', value: '' }, { key: 'reason', type: 'text', value: '' }], { level: 'info' });
  registerSchema('window:closed', [{ key: 'id', type: 'text', value: '' }, { key: 'type', type: 'text', value: '' }, { key: 'reason', type: 'text', value: '' }], { level: 'info' });
  registerSchema('window:destroying', [{ key: 'id', type: 'text', value: '' }, { key: 'reason', type: 'text', value: '' }], { level: 'info' });
  registerSchema('window:resized', [{ key: 'id', type: 'text', value: '' }, { key: 'width', type: 'number', value: 0 }, { key: 'height', type: 'number', value: 0 }, { key: 'source', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('window:scaled', [{ key: 'id', type: 'text', value: '' }, { key: 'scale', type: 'number', value: 1 }, { key: 'x', type: 'number', value: 0 }, { key: 'y', type: 'number', value: 0 }, { key: 'width', type: 'number', value: 0 }, { key: 'height', type: 'number', value: 0 }], { level: 'debug' });
  registerSchema('window:moved', [{ key: 'id', type: 'text', value: '' }, { key: 'x', type: 'number', value: 0 }, { key: 'y', type: 'number', value: 0 }], { level: 'debug' });
  registerSchema('window:titleChanged', [{ key: 'id', type: 'text', value: '' }, { key: 'title', type: 'text', value: '' }], { level: 'info' });
  registerSchema('window:contentChanged', [{ key: 'id', type: 'text', value: '' }], { level: 'info' });
  registerSchema('window:restarted', [{ key: 'id', type: 'text', value: '' }], { level: 'info' });
  registerSchema('window:bringToFront', [{ key: 'id', type: 'text', value: '' }], { level: 'info' });
  registerSchema('window:close', [{ key: 'id', type: 'text', value: '' }, { key: 'reason', type: 'text', value: 'bus' }], { level: 'info' });
  ['draggable', 'zoomable', 'scalable', 'resizable', 'closable', 'focusable', 'alwaysOnTop'].forEach(f => {
    registerSchema('window:set' + f.charAt(0).toUpperCase() + f.slice(1), [{ key: 'id', type: 'text', value: '' }, { key: 'value', type: 'boolean', value: true }], { level: 'info' });
  });
  registerSchema('windows:closeAll', [{ key: 'reason', type: 'text', value: 'closeAll' }], { level: 'info' });
  registerSchema('windows:closedAll', [{ key: 'ids', type: 'text', value: '' }, { key: 'reason', type: 'text', value: '' }], { level: 'info' });
  registerSchema('windows:destroyAll', [{ key: 'reason', type: 'text', value: 'destroyAll' }], { level: 'info' });
  registerSchema('windows:destroyedAll', [{ key: 'ids', type: 'text', value: '' }, { key: 'reason', type: 'text', value: '' }], { level: 'info' });

  /* ---- default msg event ---- */
  registerSchema(DEFAULT_MSG_EVENT, [{ key: 'reason', type: 'text', value: 'closeAll' }], { level: 'info' });

  /* ---- tabs ---- */
  registerSchema('tab:created', [{ key: 'id', type: 'text', value: '' }, { key: 'container', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('tab:added', [{ key: 'tabsId', type: 'text', value: '' }, { key: 'id', type: 'text', value: '' }, { key: 'label', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('tab:changed', [{ key: 'tabsId', type: 'text', value: '' }, { key: 'id', type: 'text', value: '' }, { key: 'prevId', type: 'text', value: '' }], { level: 'info' });
  registerSchema('tab:closed', [{ key: 'tabsId', type: 'text', value: '' }, { key: 'id', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('tab:destroyed', [{ key: 'id', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('tab:ready', [{ key: 'id', type: 'text', value: '' }, { key: 'active', type: 'text', value: '' }], { level: 'info' });
  registerSchema('tabs:closeAll', [], { level: 'info' });

  /* ---- messagebox ---- */
  registerSchema('messagebox:show', [{ key: 'title', type: 'text', value: '' }, { key: 'text', type: 'text', value: '' }, { key: 'icon', type: 'select', value: 'question', options: ['info', 'warning', 'error', 'question', 'success', 'custom'] }, { key: 'buttons', type: 'select', value: 'ok-cancel', options: ['ok', 'ok-cancel', 'yes-no', 'yes-no-cancel', 'retry-cancel'] }, { key: 'lock', type: 'select', value: 'parent', options: ['none', 'parent', 'browser'] }, { key: 'reason', type: 'text', value: 'api' }], { level: 'info' });
  registerSchema('messagebox:dismiss', [{ key: 'id', type: 'text', value: '' }, { key: 'button', type: 'text', value: '' }, { key: 'value', type: 'text', value: '' }], { level: 'info' });
  registerSchema('messagebox:register', [{ key: 'event', type: 'text', value: '' }, { key: 'id', type: 'text', value: '' }, { key: 'name', type: 'text', value: '' }, { key: 'value', type: 'text', value: '' }, { key: 'typeName', type: 'text', value: '' }, { key: 'winId', type: 'text', value: '' }, { key: 'callbackFunctionName', type: 'text', value: '' }, { key: 'mode', type: 'select', value: 'after', options: ['gate', 'decorate', 'after'] }, { key: 'once', type: 'boolean', value: false }, { key: 'allowMessageBoxEvents', type: 'boolean', value: false }], { level: 'info' });
  registerSchema('messagebox:unregister', [{ key: 'id', type: 'text', value: '' }], { level: 'info' });
  registerSchema('messagebox:registered', [{ key: 'id', type: 'text', value: '' }, { key: 'event', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('messagebox:unregistered', [{ key: 'id', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('messagebox:registerWarn', [{ key: 'id', type: 'text', value: '' }, { key: 'event', type: 'text', value: '' }, { key: 'detail', type: 'text', value: '' }], { level: 'warn' });
  registerSchema('messagebox:importWarn', [{ key: 'event', type: 'text', value: '' }, { key: 'callbackFunctionName', type: 'text', value: '' }], { level: 'warn' });
  registerSchema('messagebox:updated', [{ key: 'id', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('messagebox:opened', [{ key: 'id', type: 'text', value: '' }, { key: 'reason', type: 'text', value: '' }, { key: 'lock', type: 'text', value: '' }, { key: 'buttons', type: 'text', value: '' }, { key: 'recordId', type: 'text', value: '' }], { level: 'info' });
  registerSchema('messagebox:closed', [{ key: 'id', type: 'text', value: '' }, { key: 'button', type: 'text', value: '' }, { key: 'value', type: 'text', value: '' }, { key: 'ok', type: 'boolean', value: false }, { key: 'reason', type: 'text', value: '' }, { key: 'recordId', type: 'text', value: '' }], { level: 'info' });
  registerSchema('messagebox:declined', [{ key: 'id', type: 'text', value: '' }, { key: 'button', type: 'text', value: '' }, { key: 'value', type: 'text', value: '' }, { key: 'ok', type: 'boolean', value: false }, { key: 'reason', type: 'text', value: '' }, { key: 'recordId', type: 'text', value: '' }], { level: 'info' });
  registerSchema('messagebox:approved', [{ key: 'ev', type: 'text', value: '' }, { key: 'records', type: 'text', value: '' }], { level: 'info' });
  registerSchema('messagebox:result', [{ key: 'recordId', type: 'text', value: '' }, { key: 'event', type: 'text', value: '' }, { key: 'result', type: 'text', value: '' }], { level: 'info' });

  /* ---- toasts ---- */
  registerSchema('toast:show', [{ key: 'text', type: 'text', value: '' }, { key: 'type', type: 'select', value: 'info', options: ['info', 'success', 'error', 'warn'] }, { key: 'id', type: 'text', value: '' }, { key: 'duration', type: 'number', value: 0 }], { level: 'info' });
  registerSchema('toast:shown', [{ key: 'id', type: 'text', value: '' }, { key: 'type', type: 'text', value: '' }, { key: 'text', type: 'text', value: '' }], { level: 'debug' });
  registerSchema('toast:hidden', [{ key: 'id', type: 'text', value: '' }, { key: 'type', type: 'text', value: '' }, { key: 'text', type: 'text', value: '' }], { level: 'debug' });

  /* ---- logger ---- */
  registerSchema('logger:on', [], { level: 'info' });
  registerSchema('logger:off', [], { level: 'info' });
  registerSchema('logger:level', [{ key: 'level', type: 'select', value: 'info', options: ['debug', 'info', 'warn', 'error', 'off'] }], { level: 'info' });
  registerSchema('logger:filter', [{ key: 'events', type: 'text', value: '' }], { level: 'info' });
  registerSchema('logger:show', [{ key: 'text', type: 'text', value: '' }, { key: 'level', type: 'select', value: 'info', options: ['debug', 'info', 'warn', 'error'] }], { level: 'info' });

  /* ---- video ---- */
  registerSchema('video:ready', [{ key: 'id', type: 'text', value: '' }, { key: 'url', type: 'text', value: '' }, { key: 'format', type: 'text', value: '' }], { level: 'info' });
  registerSchema('video:error', [{ key: 'id', type: 'text', value: '' }, { key: 'url', type: 'text', value: '' }, { key: 'format', type: 'text', value: '' }, { key: 'error', type: 'text', value: '' }], { level: 'error' });

  /* ---- layout ---- */
  registerSchema('layout:imported', [{ key: 'windows', type: 'number', value: 0 }], { level: 'info' });

  const buildBusEvents = () => {
    const out = new Set(SCHEMAS.keys());
    ['error:fatal', 'error:io', 'error:bus', 'error:window', 'error:messagebox', 'error:api',
     'error:settings', 'error:tab', 'error:bus.subscriber', 'error:bus.any', 'error:bus.depth',
     'diagnostics:report', 'bus:ready', 'bus:subscribed', 'bus:unsubscribed', 'bus:eventsChanged',
     'root:init', 'root:ready', 'root:defaultsReady', 'root:wipe', 'root:wiped', 'root:destroy', 'root:destroyed',
     'manager:limitReached', 'manager:createBlocked', 'registry:duplicate', 'theme:changed',
     'messagebox:opened', 'messagebox:closed', 'messagebox:declined', 'messagebox:approved',
     'messagebox:result', 'messagebox:registered', 'messagebox:unregistered', 'messagebox:registerWarn',
     'messagebox:importWarn', 'messagebox:updated', 'logger:on', 'logger:off', 'logger:level', 'logger:filter', 'logger:show',
     'toast:show', 'toast:shown', 'toast:hidden', 'settings:show', 'settings:changed', 'settings:registered',
     'bus:show', 'window:creating', 'window:created', 'window:ready', 'window:activated',
     'window:deactivated', 'window:focused', 'window:closing', 'window:closed', 'window:destroying',
     'window:resized', 'window:scaled', 'window:moved', 'window:titleChanged', 'window:contentChanged',
     'window:restarted', 'window:bringToFront', 'window:close', 'windows:closeAll', 'windows:closedAll',
     'windows:destroyAll', 'windows:destroyedAll',
     'headerbtn:registered', 'sysbtn:registered', 'systembar:action', 'windowType:registered',
     'tab:created', 'tab:added', 'tab:changed', 'tab:closed', 'tab:destroyed', 'tab:ready', 'tabs:closeAll',
     'video:ready', 'video:error', 'layout:imported', 'media:selected'].forEach(e => out.add(e));
    Z_FLAGS.forEach(f => out.add('window:set' + f.charAt(0).toUpperCase() + f.slice(1)));
    return Array.from(out);
  };

  const BUS_EVENTS = buildBusEvents();

  /* ============================================================
   * SECTION: UTILITIES
   * ============================================================ */

  let _uid = 0;
  const nextId = (p) => p + '-' + (++_uid).toString(36);

  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };

  const on = (node, type, fn, opts) => {
    node.addEventListener(type, fn, opts || false);
    return () => node.removeEventListener(type, fn, opts || false);
  };

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  const merge = (...objs) => {
    const r = {};
    for (const o of objs) if (o) for (const k of Object.keys(o)) r[k] = o[k];
    return r;
  };

  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  const safe = (root, op, fn, ctx) => {
    try { return fn.call(ctx); }
    catch (e) {
      if (root && root.bus) {
        try { root.bus.emit('error:' + op, { op, error: e, message: e && e.message }); } catch (_) {}
      }
      if (typeof console !== 'undefined' && console.error) console.error('[ojs:' + op + ']', e);
      return undefined;
    }
  };

  const fatal = (root, op, msg, err) => {
    if (typeof console !== 'undefined' && console.error) console.error('[ojs:fatal]', op, msg, err || '');
    if (root && root.bus) {
      try { root.bus.emit('error:fatal', { op, message: msg, error: err }); } catch (_) {}
    }
  };

  const scriptCache = new Map();
  const loadScript = (root, urls) => {
    const list = Array.isArray(urls) ? urls.slice() : [urls];
    const tryNext = (i) => {
      if (i >= list.length) {
        const err = new Error('load fail all: ' + list.join(','));
        if (root && root.bus) {
          try { root.bus.emit('error:io', { url: list.join(','), op: 'loadScript', error: err && err.message }); } catch (_) {}
        }
        fatal(root, 'loadScript', list.join(','), err);
        return Promise.reject(err);
      }
      const url = list[i];
      if (scriptCache.has(url)) {
        return scriptCache.get(url).catch(() => tryNext(i + 1));
      }
      const p = new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = url;
        s.async = true;
        s.onload = () => res();
        s.onerror = () => { scriptCache.delete(url); rej(new Error('load fail ' + url)); };
        document.head.appendChild(s);
      });
      scriptCache.set(url, p);
      return p.catch(() => tryNext(i + 1));
    };
    return tryNext(0);
  };

  const applyTheme = (node, theme) => {
    if (!node || !node.style) return;
    const t = merge(THEME, theme || {});
    node.style.setProperty('--ojs-bg', t.bg);
    node.style.setProperty('--ojs-panel', t.panel);
    node.style.setProperty('--ojs-panel2', t.panel2);
    node.style.setProperty('--ojs-border', t.border);
    node.style.setProperty('--ojs-border-hover', t.borderHover);
    node.style.setProperty('--ojs-text', t.text);
    node.style.setProperty('--ojs-text-dim', t.textDim);
    node.style.setProperty('--ojs-accent', t.accent);
    node.style.setProperty('--ojs-accent-hover', t.accentHover);
    node.style.setProperty('--ojs-header-bg', t.headerBg);
    node.style.setProperty('--ojs-header-bg-inactive', t.headerBgInactive);
    node.style.setProperty('--ojs-header-text', t.headerText);
    node.style.setProperty('--ojs-header-text-inactive', t.headerTextInactive);
    node.style.setProperty('--ojs-radius', t.radius);
    node.style.setProperty('--ojs-shadow', t.shadow);
    node.style.setProperty('--ojs-font', t.font);
    node.style.setProperty('--ojs-fs', t.fs);
  };

  const resolveSchema = (root, ev) => {
    const call = (fnOrFields, key) => {
      if (typeof fnOrFields === 'function') {
        try { return fnOrFields(root, key); } catch (e) { return { noParams: true }; }
      }
      return { fields: fnOrFields };
    };
    const local = root && root.schemas ? root.schemas.get(ev) : null;
    if (local != null) return call(local, '');
    const mod = SCHEMAS.get(ev);
    if (mod != null) return call(mod, '');
    let best = null;
    const candidates = [];
    if (root && root.schemas) for (const [p, fn] of root.schemas) candidates.push([p, fn]);
    for (const [p, fn] of SCHEMAS) candidates.push([p, fn]);
    for (const [p, fn] of candidates) {
      if (ev.indexOf(p) === 0 && (!best || p.length > best.p.length)) best = { p, fn };
    }
    if (!best) return { noParams: true };
    const key = ev.slice(best.p.length);
    return call(best.fn, key.charAt(0).toLowerCase() + key.slice(1));
  };

  const eventMatches = (r, ev) => {
    const e = r.event;
    if (!e || e === '*') return true;
    const mode = r.eventMatch || (e.charAt(0) === '/' && e.lastIndexOf('/') > 0 ? 'regex' : e.indexOf('*') >= 0 ? 'glob' : 'exact');
    if (mode === 'exact') return e === ev;
    if (mode === 'prefix') return ev.indexOf(e.replace(/\*$/, '')) === 0;
    if (mode === 'regex') { try { return new RegExp(e.slice(1, e.lastIndexOf('/'))).test(ev); } catch (x) { return false; } }
    if (mode === 'glob') { try { return new RegExp('^' + e.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$').test(ev); } catch (x) { return false; } }
    return e === ev;
  };

  const matchesValue = (r, payload) => {
    if (typeof r.predicate === 'function') { try { return !!r.predicate(payload, r.event); } catch (e) { return false; } }
    if (!r.name) return true;
    if (payload == null || typeof payload !== 'object') return false;
    const v = payload[r.name];
    const mode = r.valueMatch || 'loose';
    if (mode === 'strict') return v === r.value;
    if (mode === 'loose') return String(v) === String(r.value);
    if (mode === 'regex') { try { return new RegExp(r.value).test(String(v)); } catch (x) { return false; } }
    if (mode === 'fn') return typeof r.value === 'function' ? !!r.value(v, payload) : false;
    return String(v) === String(r.value);
  };

  const Match = {
    event: eventMatches,
    payload: matchesValue,
    ctx: (r, ctx) => (!r.typeName || (ctx && ctx.typeName === r.typeName)) && (!r.winId || (ctx && String(ctx.winId) === String(r.winId))),
    record: (r, ev, payload, ctx) => eventMatches(r, ev) && Match.ctx(r, ctx) && matchesValue(r, payload)
  };

  const FIELD_FACTORY = {
    boolean(value, options, onChange) {
      const wrap = el('label', PREFIX + '-field ' + PREFIX + '-field--boolean');
      const input = el('input');
      input.type = 'checkbox';
      input.checked = !!value;
      on(input, 'change', () => onChange(input.checked));
      wrap.appendChild(input);
      return wrap;
    },
    select(value, options, onChange) {
      const sel = el('select', PREFIX + '-field ' + PREFIX + '-field--select');
      (options || []).forEach(o => {
        const opt = el('option', null, String(o));
        opt.value = o;
        if (String(o) === String(value)) opt.selected = true;
        sel.appendChild(opt);
      });
      on(sel, 'change', () => onChange(sel.value));
      return sel;
    },
    number(value, options, onChange) {
      const input = el('input', PREFIX + '-field ' + PREFIX + '-field--number');
      input.type = 'number';
      if (options && options.min != null) input.min = options.min;
      if (options && options.max != null) input.max = options.max;
      if (options && options.step != null) input.step = options.step;
      input.value = value == null ? '' : value;
      on(input, 'change', () => onChange(Number(input.value)));
      return input;
    },
    text(value, options, onChange) {
      const input = el('input', PREFIX + '-field ' + PREFIX + '-field--text');
      input.type = 'text';
      input.value = value == null ? '' : String(value);
      on(input, 'change', () => onChange(input.value));
      return input;
    }
  };

  const createField = (type, value, options, onChange) => {
    const fn = FIELD_FACTORY[type] || FIELD_FACTORY.text;
    return fn(value, options, onChange);
  };

  /* ============================================================
   * SECTION: SUBSYSTEM
   * ============================================================ */

  class Subsystem {
    constructor(root) {
      this.root = root;
      this._subs = [];
    }
    sub(unsub) {
      if (typeof unsub === 'function') this._subs.push(unsub);
      return unsub;
    }
    _unsubAll() {
      for (let i = 0; i < this._subs.length; i++) {
        try { this._subs[i](); } catch (e) {}
      }
      this._subs = [];
    }
    _cleanup() {}
    destroy() {
      this._cleanup();
      this._unsubAll();
    }
  }

  /* ============================================================
   * SECTION: EVENT BUS
   * ============================================================ */

  class EventBus {
    constructor(root) {
      this._root = root;
      this._map = new Map();
      this._any = [];
      this._log = new Array(LOG_CAP);
      this._logStart = 0;
      this._logLen = 0;
      this._logListeners = [];
      this._sample = new Map();
      this._recursion = 0;
      this._router = null;
    }

    setRouter(router) { this._router = router || null; return router; }

    _logPush(entry) {
      this._log[this._logStart] = entry;
      this._logStart = (this._logStart + 1) % LOG_CAP;
      if (this._logLen < LOG_CAP) this._logLen++;
    }

    getLog() {
      const out = [];
      for (let i = 0; i < this._logLen; i++) {
        out.push(this._log[(this._logStart - this._logLen + i + LOG_CAP * 2) % LOG_CAP]);
      }
      return out;
    }

    onLog(fn) {
      this._logListeners.push(fn);
      return () => {
        const i = this._logListeners.indexOf(fn);
        if (i >= 0) this._logListeners.splice(i, 1);
      };
    }

    on(ev, fn, ctx, opts) {
      if (!this._map.has(ev)) this._map.set(ev, []);
      this._map.get(ev).push({ fn, ctx });
      if (!(opts && opts.silent) && ev !== 'bus:subscribed') {
        this.emit('bus:subscribed', { ev, count: this._map.get(ev).length });
      }
      return () => this.off(ev, fn);
    }

    once(ev, fn, ctx, opts) {
      const u = this.on(ev, function () { u(); return fn.apply(this, arguments); }, ctx, opts);
      return u;
    }

    onAny(fn, ctx, opts) {
      const priority = (opts && opts.priority) || 0;
      this._any.push({ fn, ctx, priority });
      this._any.sort((a, b) => a.priority - b.priority);
      if (!(opts && opts.silent)) {
        this.emit('bus:subscribed', { ev: '*', count: this._any.length });
      }
      return () => this.offAny(fn);
    }

    off(ev, fn) {
      const list = this._map.get(ev);
      if (!list) return;
      for (let i = list.length - 1; i >= 0; i--) {
        if (list[i].fn === fn) list.splice(i, 1);
      }
      this.emit('bus:unsubscribed', { ev, count: list.length });
    }

    offAll(ev) {
      const list = this._map.get(ev);
      if (!list) return false;
      this._map.delete(ev);
      this.emit('bus:unsubscribed', { ev, count: 0 });
      return true;
    }

    offAny(fn) {
      for (let i = this._any.length - 1; i >= 0; i--) {
        if (this._any[i].fn === fn) this._any.splice(i, 1);
      }
      this.emit('bus:unsubscribed', { ev: '*', count: this._any.length });
    }

    _shouldLog(ev) {
      const now = Date.now();
      const s = this._sample.get(ev);
      if (!s) { this._sample.set(ev, { t: now, n: 1 }); return true; }
      if (now - s.t < LOG_SAMPLE_MS) { s.n++; return s.n <= LOG_SAMPLE_MAX; }
      s.t = now; s.n = 1; return true;
    }

    _dispatch(list, ev, payload) {
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        safe(this._root, 'bus.subscriber', () => item.fn.call(item.ctx || null, payload, ev));
      }
    }

    _dispatchAny(ev, payload) {
      const snapshot = this._any.slice();
      for (let i = 0; i < snapshot.length; i++) {
        const item = snapshot[i];
        safe(this._root, 'bus.any', () => item.fn.call(item.ctx || null, payload, ev));
      }
    }

    emit(ev, payload, ctx) {
      if (this._recursion > RECURSION_LIMIT) {
        safe(this._root, 'bus.depth', () => { throw new Error('emit depth exceeded at ' + ev); });
        return false;
      }
      this._recursion++;
      try {
        if (this._shouldLog(ev)) {
          const entry = { ev, payload, ts: Date.now(), subs: (this._map.get(ev) || []).length };
          this._logPush(entry);
          for (let i = 0; i < this._logListeners.length; i++) {
            safe(this._root, 'bus.loglistener', () => this._logListeners[i](entry));
          }
        }
        if (this._router && this._router.shouldDefer(ev, payload, ctx)) return false;
        this._dispatch((this._map.get(ev) || []).slice(), ev, payload);
        this._dispatchAny(ev, payload);
        return true;
      } finally {
        this._recursion--;
      }
    }

    listEvents() {
      const out = [];
      for (const [ev, list] of this._map) out.push({ ev, subs: list.length });
      return out;
    }

    eventsWithSubs() {
      return this.listEvents().filter(x => x.subs > 0).map(x => x.ev);
    }

    stats() {
      const by = {};
      for (const [ev, list] of this._map) by[ev] = list.length;
      let orphans = 0;
      for (const [ev] of this._map) if (this._map.get(ev).length === 0) orphans++;
      return { size: this._logLen, byType: by, any: this._any.length, orphans };
    }
  }

  /* ============================================================
   * SECTION: MESSAGE BOX LIST
   * ============================================================ */

  class MessageBoxList {
    constructor(root) {
      this.root = root;
      this._byId = new Map();
      this._index = { exact: new Map(), glob: [], regex: [] };
      this._seq = 0;
    }

    _reindex() {
      this._index = { exact: new Map(), glob: [], regex: [] };
      for (const r of this._byId.values()) {
        const e = r.decl.event;
        if (!e || e === '*' || e.indexOf('*') >= 0) this._index.glob.push(r);
        else if (e.charAt(0) === '/' && e.lastIndexOf('/') > 0) this._index.regex.push(r);
        else {
          if (!this._index.exact.has(e)) this._index.exact.set(e, []);
          this._index.exact.get(e).push(r);
        }
      }
    }

    add(rec) {
      if (!rec || typeof rec !== 'object') {
        this.root.bus.emit('error:messagebox.register', { op: 'messagebox:register', detail: 'record required' });
        return null;
      }
      const decl = merge(MB_DECL_DEFAULTS, rec);
      if (!decl.id) decl.id = 'mbl-' + (++this._seq).toString(36);
      if (!decl.event) decl.event = DEFAULT_MSG_EVENT;
      if (!decl.eventMatch) {
        decl.eventMatch = decl.event.charAt(0) === '/' ? 'regex' : decl.event.indexOf('*') >= 0 ? 'glob' : 'exact';
      }
      if (decl.event.indexOf('messagebox:') === 0 && !decl.allowMessageBoxEvents) {
        this.root.bus.emit('messagebox:registerWarn', {
          id: decl.id, event: decl.event,
          detail: 'messagebox:* requires allowMessageBoxEvents: true'
        });
        return null;
      }
      const state = merge(MB_STATE_DEFAULTS, {});
      this._byId.set(decl.id, { decl, state });
      this._reindex();
      this.root.bus.emit('messagebox:registered', { id: decl.id, event: decl.event });
      return decl.id;
    }

    remove(id) {
      const rec = this._byId.get(id);
      if (!rec) return false;
      this._byId.delete(id);
      this._reindex();
      this.root.bus.emit('messagebox:unregistered', { id });
      return true;
    }

    list(filter) {
      const out = [];
      for (const { decl } of this._byId.values()) {
        if (filter && filter.event && decl.event !== filter.event) continue;
        if (filter && filter.typeName && decl.typeName !== filter.typeName) continue;
        if (filter && filter.enabled != null && decl.enabled !== filter.enabled) continue;
        out.push(decl);
      }
      return out;
    }

    stats() {
      const by = {};
      for (const [ev, list] of this._index.exact) by[ev] = list.length;
      return { size: this._byId.size, byEvent: by, glob: this._index.glob.length, regex: this._index.regex.length };
    }

    hasAnyFor(ev) {
      if (this._index.exact.has(ev)) return true;
      if (this._index.glob.length) {
        for (const r of this._index.glob) if (eventMatches(r.decl, ev)) return true;
      }
      if (this._index.regex.length) {
        for (const r of this._index.regex) if (eventMatches(r.decl, ev)) return true;
      }
      return false;
    }

    match(ev, payload, ctx) {
      if (!this.hasAnyFor(ev)) return null;
      if (!ctx && payload && payload.id && this.root.registry.windows.has(payload.id)) {
        const w = this.root.registry.windows.get(payload.id);
        ctx = { typeName: w.type, winId: w.id };
      }
      const out = [];
      const seen = new Set();
      const collect = (arr) => {
        for (const item of arr) {
          const { decl, state } = item;
          if (seen.has(decl.id) || decl.enabled === false || state.running) continue;
          seen.add(decl.id);
          if (!Match.record(decl, ev, payload, ctx)) continue;
          out.push({ decl, state });
        }
      };
      const exact = this._index.exact.get(ev);
      if (exact) collect(exact);
      for (const item of this._index.glob) if (eventMatches(item.decl, ev)) collect([item]);
      for (const item of this._index.regex) if (eventMatches(item.decl, ev)) collect([item]);
      return out.length ? out : null;
    }
  }

  /* ============================================================
   * SECTION: MESSAGE BOX ROUTER
   * ============================================================ */

  class MessageBoxRouter extends Subsystem {
    constructor(root) {
      super(root);
      this._postSub = this.root.bus.onAny(
        (payload, ev) => this._post(ev, payload, payload && payload.__ctx),
        null, { priority: 100, silent: true }
      );
    }

    shouldDefer(ev, payload, ctx) {
      if (payload && payload.__approved) return false;
      const list = this.root.registry.messageBoxList;
      if (!list.hasAnyFor(ev)) return false;
      const recs = list.match(ev, payload, ctx);
      if (!recs) return false;
      const gates = recs.filter(r => (r.decl.mode || 'after') === 'gate');
      if (!gates.length) return false;
      this._runGates(ev, payload, ctx, gates);
      return true;
    }

    _runGates(ev, payload, ctx, gates) {
      const self = this;
      const list = this.root.registry.messageBoxList;
      let chain = Promise.resolve(true);
      gates.forEach(g => {
        g.state.running = true;
        g.state.hits++;
        g.state.lastFired = Date.now();
        chain = chain.then(ok => {
          if (ok === false) return false;
          return self.root.messageBox.runFor(g.decl, payload).then(res => res.ok);
        });
      });
      chain.then(ok => {
        gates.forEach(g => {
          g.state.running = false;
          if (g.decl.once) list.remove(g.decl.id);
        });
        if (ok) {
          self.root.bus.emit('messagebox:approved', { ev, records: gates.map(g => g.decl.id) });
          self.root.bus.emit(ev, merge(payload || {}, { __approved: true }), ctx);
        } else {
          self.root.bus.emit('messagebox:declined', { ev, records: gates.map(g => g.decl.id) });
        }
      });
    }

    _post(ev, payload, ctx) {
      if (payload && payload._fromRouter) return;
      const list = this.root.registry.messageBoxList;
      if (!list.hasAnyFor(ev)) return;
      const recs = list.match(ev, payload, ctx);
      if (!recs) return;
      const tail = recs.filter(r => (r.decl.mode || 'after') !== 'gate');
      if (!tail.length) return;
      const safePayload = merge(payload || {}, { _fromRouter: true });
      tail.forEach(r => {
        r.state.running = true;
        r.state.hits++;
        r.state.lastFired = Date.now();
        this.root.messageBox.runFor(r.decl, safePayload).then(() => {
          r.state.running = false;
          if (r.decl.once) list.remove(r.decl.id);
        });
      });
    }

    destroy() {
      if (this._postSub) { try { this._postSub(); } catch (e) {} this._postSub = null; }
      super.destroy();
    }
  }

  /* ============================================================
   * SECTION: MESSAGE BOX
   * ============================================================ */

  class MessageBox extends Subsystem {
    constructor(root, opts) {
      super(root);
      this.opts = opts || {};
      this._templates = new Map();
      this._stack = [];
      this._seq = 0;
      this._bind();
    }

    _bind() {
      const r = this.root;
      this.sub(r.bus.on('messagebox:show', p => this._onShow(p), null, { silent: true }));
      this.sub(r.bus.on('messagebox:dismiss', p => this._onDismiss(p), null, { silent: true }));
      this.sub(r.bus.on('messagebox:register', p => {
        if (!p || (!p.callbackFunctionName && !p.template)) {
          r.bus.emit('messagebox:registerWarn', { detail: 'no template; default will be used', payload: p });
        }
        r.registry.messageBoxList.add(p);
      }, null, { silent: true }));
      this.sub(r.bus.on('messagebox:unregister', p => {
        if (p && p.id) r.registry.messageBoxList.remove(p.id);
      }, null, { silent: true }));
      this.sub(r.bus.on('window:closed', p => {
        const list = r.registry.messageBoxList.list();
        for (const decl of list) {
          if (decl.winId && String(decl.winId) === String(p.id)) r.registry.messageBoxList.remove(decl.id);
        }
      }, null, { silent: true }));
      this.sub(r.bus.on('settings:changed', p => {
        if (!p || p.scope !== 'messageBox') return;
        if (p.key === 'lock') this.opts.lock = p.value;
        else if (p.key === 'alwaysOnTop') this.opts.alwaysOnTop = !!p.value;
      }, null, { silent: true }));
    }

    defineTemplate(name, tpl) { this._templates.set(name, tpl); return this; }

    defineTypeTemplate(typeName, name, tpl) {
      const def = this.root.registry.windowTypes.get(typeName);
      if (!def) return this;
      if (!def.messageBoxTemplates) def.messageBoxTemplates = {};
      def.messageBoxTemplates[name] = tpl;
      return this;
    }

    resolveTemplate(name, decl, payload) {
      if (!name) return (decl && decl.template) || {};
      const typeName = decl && decl.typeName;
      const typeDef = typeName ? this.root.registry.windowTypes.get(typeName) : null;
      const fromType = typeDef && typeDef.messageBoxTemplates && typeDef.messageBoxTemplates[name];
      const fromGlobal = this._templates.get(name);
      const fromWindow = (typeof window !== 'undefined' && typeof window[name] === 'function') ? window[name] : null;
      const src = fromType || fromGlobal || fromWindow;
      if (!src) return (decl && decl.template) || {};
      const win = decl && decl.winId ? this.root.registry.windows.get(decl.winId) : null;
      if (typeof src === 'function') {
        try { return src(win, payload || {}); }
        catch (e) { safe(this.root, 'messagebox.template', () => { throw e; }); return (decl && decl.template) || {}; }
      }
      return src;
    }

    ask(opts) {
      return new Promise(resolve => {
        const req = this._normalize(opts);
        req._resolve = resolve;
        this._open(req);
      });
    }

    runFor(decl, payload) {
      return Promise.resolve(this.resolveTemplate(decl.callbackFunctionName, decl, payload)).then(tpl => {
        tpl = tpl || {};
        const opts = merge(tpl, {
          id: decl.id + ':' + Date.now(),
          reason: 'gate:' + decl.event,
          target: decl.winId ? this.root.registry.windows.get(decl.winId) : null,
          _recordId: decl.id
        });
        return this.ask(opts).then(res => {
          this.root.bus.emit('messagebox:result', { recordId: decl.id, event: decl.event, result: res });
          return res;
        });
      });
    }

    _normalize(o) {
      const defaults = merge(MB_DEFAULTS, {
        lock: this.opts.lock || MB_DEFAULTS.lock,
        alwaysOnTop: this.opts.alwaysOnTop != null ? this.opts.alwaysOnTop : MB_DEFAULTS.alwaysOnTop
      });
      const r = merge(defaults, o || {});
      r.id = r.id || 'mb-' + (++this._seq).toString(36);
      r.reason = r.reason || 'api';
      r._el = null; r._saved = null; r._savedBody = null; r._lockEl = null;
      r._key = null; r._backdrop = null; r._savedFocus = null;
      r._recordId = r._recordId || null; r._resolve = null;
      return r;
    }

    _buttons(req) { return req.customButtons || MB_PRESETS[req.buttons] || MB_PRESETS['ok']; }

    _iconEl(req) {
      const wrap = el('div', PREFIX + '-mb__icon ' + PREFIX + '-mb__icon--' + req.icon);
      if (req.icon === 'custom' && req.iconHtml) wrap.innerHTML = req.iconHtml;
      else wrap.textContent = MB_ICONS[req.icon] || MB_ICONS.info;
      return wrap;
    }

    _open(req) {
      req._savedFocus = document.activeElement;
      this._renderHost(req);
      this._applyLock(req);
      this._bindKeys(req);
      this._bindBackdrop(req);
      this._applyFocus(req);
      this._stack.push(req);
      this._emitOpened(req);
    }

    _renderHost(req) {
      const host = el('div', PREFIX + '-mb-host');
      host.style.zIndex = req.alwaysOnTop ? (this.root.zTop + (++this._seq)) : (this.root.zBase + 100 + this._stack.length);
      if (req.backdrop) host.classList.add(PREFIX + '-mb-host--backdrop');

      const box = el('div', PREFIX + '-mb');
      if (req.icon) box.appendChild(this._iconEl(req));
      if (req.title) box.appendChild(el('div', PREFIX + '-mb__title', req.title));
      if (req.text) box.appendChild(el('div', PREFIX + '-mb__text', req.text));

      const row = el('div', PREFIX + '-mb__row');
      const self = this;
      this._buttons(req).forEach(b => {
        const btn = el('button', PREFIX + '-mb__btn ' + PREFIX + '-mb__btn--' + (b.kind || 'default'), b.label);
        btn.type = 'button';
        btn.dataset.value = String(b.value);
        btn.dataset.id = b.id;
        if (b.title) btn.title = b.title;
        btn.setAttribute('aria-label', b.label);
        on(btn, 'click', () => self._close(req, b));
        row.appendChild(btn);
      });
      box.appendChild(row);
      host.appendChild(box);
      applyTheme(host, this.root.theme);
      document.body.appendChild(host);
      req._el = host;
      req._box = box;
    }

 
_applyLock(req) {
  if (req.lock === 'parent') {
    const t = req.target && req.target.el ? req.target.el : null;
    if (t) {
      req._lockEl = t;
      req._saved = { filter: t.style.filter || '', pointerEvents: t.style.pointerEvents || '' };
      if (req.filter && req.filter !== 'none') t.style.filter = req.filter;
      t.style.pointerEvents = 'none';
      t.classList.add(PREFIX + '-mb-locked');
    } else {
      // нет target — блюрим все окна + root.el
      req._lockEls = [];
      const targets = [this.root.el];
      for (const w of this.root.registry.windows.values()) {
        if (w.el) targets.push(w.el);
      }
      for (const el of targets) {
        req._lockEls.push({
          el,
          saved: { filter: el.style.filter || '', pointerEvents: el.style.pointerEvents || '' }
        });
        if (req.filter && req.filter !== 'none') el.style.filter = req.filter;
        el.style.pointerEvents = 'none';
        el.classList.add(PREFIX + '-mb-locked');
      }
    }
     } else if (req.lock === 'browser') {
        req._savedBody = { overflow: document.body.style.overflow };
        document.body.style.overflow = 'hidden';
      }
    
}

_releaseLock(req) {
  if (req._lockEl && req._saved) {
    req._lockEl.style.filter = req._saved.filter;
    req._lockEl.style.pointerEvents = req._saved.pointerEvents;
    req._lockEl.classList.remove(PREFIX + '-mb-locked');
    req._lockEl = null; req._saved = null;
  }
  if (req._lockEls) {
    for (const item of req._lockEls) {
      item.el.style.filter = item.saved.filter;
      item.el.style.pointerEvents = item.saved.pointerEvents;
      item.el.classList.remove(PREFIX + '-mb-locked');
    }
    req._lockEls = null;
  }

     if (req.lock === 'browser' && req._savedBody) {
        document.body.style.overflow = req._savedBody.overflow;
        req._savedBody = null;
      }
    }

    _applyFocus(req) {
      if (!req._box) return;
      const first = req._box.querySelector('.' + PREFIX + '-mb__btn');
      if (first) first.focus();
    }

    _restoreFocus(req) {
      const target = req._savedFocus;
      if (target && target.isConnected && typeof target.focus === 'function') {
        try { target.focus(); } catch (e) {}
      }
      req._savedFocus = null;
    }

    _emitOpened(req) {
      this.root.bus.emit('messagebox:opened', {
        id: req.id, reason: req.reason, lock: req.lock, buttons: req.buttons, recordId: req._recordId
      });
    }

    _close(req, btn) {
      const idx = this._stack.indexOf(req);
      if (idx >= 0) this._stack.splice(idx, 1);
      if (req._el && req._el.parentNode) req._el.parentNode.removeChild(req._el);
      this._releaseLock(req);
      if (req._key) { req._key(); req._key = null; }
      if (req._backdrop) { req._backdrop(); req._backdrop = null; }
      this._restoreFocus(req);

      const value = btn ? btn.value : null;
      const ok = btn ? (btn.value === true || btn.value === 'ok' || btn.value === 'yes' || btn.value === 'retry') : false;
      const result = { id: req.id, button: btn ? btn.id : null, value, ok, reason: req.reason, recordId: req._recordId };
      if (typeof req.onResult === 'function') safe(this.root, 'messagebox.onResult', () => req.onResult(result));
      this.root.bus.emit('messagebox:closed', result);
      if (!ok) this.root.bus.emit('messagebox:declined', result);
      if (req._resolve) req._resolve(result);
    }

    _bindKeys(req) {
      const self = this;
      const focusable = () => req._box ? Array.from(req._box.querySelectorAll(
        'button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])'
      )).filter(n => !n.disabled && n.offsetParent !== null) : [];

      req._key = on(document, 'keydown', e => {
        if (self._stack[self._stack.length - 1] !== req) return;
        if (e.key === 'Escape' && req.modal) {
          const c = self._buttons(req).filter(b => b.id === req.cancelButton || b.value === false)[0];
          if (c) { e.preventDefault(); self._close(req, c); }
        } else if (e.key === 'Enter') {
          const d = self._buttons(req).filter(b => b.id === req.defaultButton)[0] || self._buttons(req)[0];
          if (d) { e.preventDefault(); self._close(req, d); }
        } else if (e.key === 'Tab') {
          const items = focusable();
          if (!items.length) return;
          const first = items[0];
          const last = items[items.length - 1];
          if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
          else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
        }
      }, true);
    }

    _bindBackdrop(req) {
      if (!req.backdrop || req.modal === false) return;
      const self = this;
      req._backdrop = on(req._el, 'pointerdown', e => {
        if (e.target !== req._el) return;
        const c = self._buttons(req).filter(b => b.id === req.cancelButton || b.value === false)[0];
        if (c) self._close(req, c);
      });
    }

    _onShow(p) {
      if (!p) return;
      this.ask(p).then(res => this.root.bus.emit('messagebox:result', { id: p.id || null, result: res }));
    }

    _onDismiss(p) {
      if (!p) return;
      const req = this._stack.filter(x => x.id === p.id)[0];
      if (!req) return;
      const b = this._buttons(req).filter(x => x.id === p.button || String(x.value) === String(p.value))[0];
      if (b) this._close(req, b);
    }

    setTheme(partial) {
      this.root.theme = merge(this.root.theme, partial || {});
      applyTheme(this.root.el, this.root.theme);
      for (const req of this._stack) {
        if (req._el) applyTheme(req._el, this.root.theme);
      }
      return this;
    }

    stats() { return { open: this._stack.length, templates: this._templates.size }; }

    _cleanup() {
      for (const req of this._stack) {
        if (req._el && req._el.parentNode) req._el.parentNode.removeChild(req._el);
        this._releaseLock(req);
        if (req._key) { try { req._key(); } catch (e) {} }
        if (req._backdrop) { try { req._backdrop(); } catch (e) {} }
      }
      this._stack = [];
      this._templates.clear();
    }
  }

  /* ============================================================
   * SECTION: TABS
   * ============================================================ */

  class Tabs extends Subsystem {
    constructor(root, container, cfg) {
      super(root);
      this.id = nextId('tabs');
      this.container = container || root.el;
      this.tabs = new Map();
      this.activeId = null;
      cfg = cfg || {};

      this.el = el('div', PREFIX + '-tabs');
      this.bar = el('div', PREFIX + '-tabs__bar');
      this.contents = el('div', PREFIX + '-tabs__contents');
      this.el.appendChild(this.bar);
      this.el.appendChild(this.contents);
      this.container.appendChild(this.el);
      this.root.registry.tabs.set(this.id, this);

      this.sub(root.bus.on('tabs:closeAll', () => this.destroy(), null, { silent: true }));

      this.root.bus.emit('tab:created', { id: this.id, container: this.container.id || null });

      (cfg.tabs || []).forEach(t => this.addTab(t));

      const firstId = cfg.active || (this.tabs.size ? this.tabs.keys().next().value : null);
      if (firstId) this.activate(firstId);

      if (cfg.onChange) {
        this.sub(root.bus.on('tab:changed', p => {
          if (p && p.tabsId === this.id) safe(this.root, 'tab.onChange', () => cfg.onChange(p.id, p.prevId));
        }, null, { silent: true }));
      }

      this.root.bus.emit('tab:ready', { id: this.id, active: this.activeId });
    }

    addTab(t) {
      if (!t || typeof t !== 'object') {
        this.root.bus.emit('error:tab', { op: 'addTab', detail: 'tab object required' });
        return null;
      }
      const id = t.id || nextId('tab');
      if (this.tabs.has(id)) {
        this.root.bus.emit('registry:duplicate', { kind: 'tab', id, origin: 'api' });
        return id;
      }
      const btn = el('button', PREFIX + '-tab', t.label || id);
      btn.type = 'button';
      btn.dataset.tabId = id;
      const pane = el('div', PREFIX + '-tab-content');
      if (t.content != null) {
        if (t.content instanceof HTMLElement) {
          pane.appendChild(t.content);
        } else if (typeof t.content === 'function') {
          const node = safe(this.root, 'tab.content', () => t.content());
          if (node instanceof HTMLElement) pane.appendChild(node);
        } else {
          pane.innerHTML = t.content;
        }
      }
      this.bar.appendChild(btn);
      this.contents.appendChild(pane);
      const tab = { id, btn, pane, label: t.label || id };
      this.tabs.set(id, tab);
      on(btn, 'click', () => this.activate(id));
      this.root.bus.emit('tab:added', { tabsId: this.id, id, label: tab.label });
      return id;
    }

    activate(id) {
      const tab = this.tabs.get(id);
      if (!tab) {
        this.root.bus.emit('error:tab', { op: 'activate', detail: id });
        return false;
      }
      if (this.activeId === id) return true;
      const prevId = this.activeId;
      this.activeId = id;
      for (const t of this.tabs.values()) {
        const isActive = t.id === id;
        t.btn.classList.toggle(PREFIX + '-tab--active', isActive);
        t.pane.classList.toggle(PREFIX + '-tab-content--active', isActive);
      }
      this.root.bus.emit('tab:changed', { tabsId: this.id, id, prevId });
      return true;
    }

    removeTab(id) {
      const tab = this.tabs.get(id);
      if (!tab) return false;
      if (tab.btn.parentNode) tab.btn.parentNode.removeChild(tab.btn);
      if (tab.pane.parentNode) tab.pane.parentNode.removeChild(tab.pane);
      this.tabs.delete(id);
      this.root.bus.emit('tab:closed', { tabsId: this.id, id });
      if (this.activeId === id) {
        this.activeId = null;
        const next = this.tabs.size ? this.tabs.keys().next().value : null;
        if (next) this.activate(next);
      }
      return true;
    }

    getActive() { return this.activeId; }

    _cleanup() {
      if (this.el && this.el.parentNode) this.el.parentNode.removeChild(this.el);
      this.tabs.clear();
      this.root.bus.emit('tab:destroyed', { id: this.id });
      this.root.registry.tabs.delete(this.id);
    }
  }

  /* ============================================================
   * SECTION: LOGGER
   * ============================================================ */

  const _levelOf = (ev) => {
    if (SCHEMA_LEVELS.has(ev)) return SCHEMA_LEVELS.get(ev);
    if (ev.indexOf('error:') === 0) return 'error';
    if (ev.indexOf('warn') >= 0) return 'warn';
    if (ev.indexOf('debug') >= 0) return 'debug';
    return 'info';
  };

  class Logger extends Subsystem {
    constructor(root, opts) {
      super(root);
      opts = opts || {};
      this.enabled = opts.enabled !== false;
      this.level = opts.level || 'info';
      this.filter = new Set(opts.events || []);
      this._sinks = [];
      this._bind();
    }

    _bind() {
      const r = this.root, self = this;
      this.sub(r.bus.onAny((payload, ev) => self._handle(ev, payload), null, { priority: 100, silent: true }));
      this.sub(r.bus.on('logger:on', () => {
        self.enabled = true;
        self.root.setSetting('logger', 'enabled', true, 'logger');
      }, null, { silent: true }));
      this.sub(r.bus.on('logger:off', () => {
        self.enabled = false;
        self.root.setSetting('logger', 'enabled', false, 'logger');
      }, null, { silent: true }));
      this.sub(r.bus.on('logger:level', p => { self.level = (p && p.level) || 'info'; }, null, { silent: true }));
      this.sub(r.bus.on('logger:filter', p => { self.filter = new Set((p && p.events) || []); }, null, { silent: true }));
      this.sub(r.bus.on('logger:show', p => self._direct(p), null, { silent: true }));
      this.sub(r.bus.on('settings:changed', p => {
        if (p && p.scope === 'logger' && p.key === 'enabled') self.enabled = !!p.value;
        else if (p && p.scope === 'logger' && p.key === 'level') self.level = p.value;
      }, null, { silent: true }));
    }

    sink(fn) {
      if (typeof fn === 'function') this._sinks.push(fn);
      return () => { const i = this._sinks.indexOf(fn); if (i >= 0) this._sinks.splice(i, 1); };
    }

    _pass(lvl) {
      if (this.level === 'off') return false;
      return LOGGER_LEVELS[lvl] >= LOGGER_LEVELS[this.level];
    }

    _console(lvl, ev, payload) {
      const fnName = lvl === 'error' ? 'error' : lvl === 'warn' ? 'warn' : lvl === 'debug' ? 'debug' : 'log';
      if (typeof console !== 'undefined' && console[fnName]) console[fnName]('[ojs]', ev, payload);
    }

    _handle(ev, payload) {
      if (!this.enabled) return;
      if (ev.indexOf('logger:') === 0) return;
      if (ev === 'bus:subscribed' || ev === 'bus:unsubscribed') return;
      if (this.filter.size && !this.filter.has(ev)) return;
      const lvl = _levelOf(ev);
      if (!this._pass(lvl)) return;
      this._console(lvl, ev, payload);
      for (let i = 0; i < this._sinks.length; i++) safe(this.root, 'logger.sink', () => this._sinks[i](ev, payload, lvl));
    }

    _direct(p) {
      const lvl = (p && p.level) || 'info';
      if (this.level === 'off') return;
      if (!this._pass(lvl)) return;
      const text = p && p.text != null ? p.text : p;
      const fnName = lvl === 'error' ? 'error' : lvl === 'warn' ? 'warn' : lvl === 'debug' ? 'debug' : 'log';
      if (typeof console !== 'undefined' && console[fnName]) console[fnName]('[ojs]', text);
      for (let i = 0; i < this._sinks.length; i++) safe(this.root, 'logger.sink', () => this._sinks[i]('logger:show', p, lvl));
    }

    stats() { return { enabled: this.enabled, level: this.level, filter: this.filter.size, sinks: this._sinks.length }; }
  }

  /* ============================================================
   * SECTION: TOAST SYSTEM
   * ============================================================ */

  class ToastSystem extends Subsystem {
    constructor(root, opts) {
      super(root);
      opts = opts || {};
      this.pos = opts.position || root.getSetting('toasts', 'position') || 'top-right';
      this.max = opts.max != null ? opts.max : (root.getSetting('toasts', 'limit') || 5);
      this.duration = opts.duration != null ? opts.duration : 3000;
      this._items = [];
      this._seq = 0;
      this.el = el('div', PREFIX + '-toasts ' + PREFIX + '-toasts--' + this.pos);
      applyTheme(this.el, root.theme);
      document.body.appendChild(this.el);
      this._bind();
    }

    _bind() {
      const r = this.root, self = this;
      this.sub(r.bus.on('toast:show', p => {
        if (!p || p._fromBus) return;
        self.show(merge(p || {}, { _fromBus: true, origin: p.origin || 'bus' }));
      }, null, { silent: true }));
      this.sub(r.bus.on('settings:changed', p => {
        if (!p || p.scope !== 'toasts') return;
        if (p.key === 'position') { self.pos = p.value; self.el.className = PREFIX + '-toasts ' + PREFIX + '-toasts--' + self.pos; }
        else if (p.key === 'limit') { self.max = Number(p.value) || 5; self._enforceLimit(); }
      }, null, { silent: true }));
      this.sub(r.bus.on('theme:changed', () => applyTheme(self.el, r.theme), null, { silent: true }));
    }

    show(t) {
      if (!t) return null;
      const id = t.id || 'toast-' + (++this._seq).toString(36);
      const type = TOAST_TYPES[t.type] ? t.type : 'info';
      const text = t.text != null ? String(t.text) : '';
      const duration = t.duration != null ? t.duration : this.duration;
      if (!t._fromBus) this.root.bus.emit('toast:show', merge(t, { id, _fromBus: true }));

      const node = el('div', PREFIX + '-toast ' + PREFIX + '-toast--' + type, text);
      node.dataset.id = id;
      this.el.appendChild(node);
      const item = { id, node, type, text, timer: null };
      this._items.push(item);
      this._enforceLimit();
      this.root.bus.emit('toast:shown', { id, type, text });
      if (duration > 0) item.timer = setTimeout(() => this.hide(id), duration);
      return id;
    }

    hide(id) {
      const idx = this._items.findIndex(x => x.id === id);
      if (idx < 0) return false;
      const item = this._items[idx];
      this._items.splice(idx, 1);
      if (item.timer) clearTimeout(item.timer);
      if (item.node) {
        item.node.classList.add(PREFIX + '-toast--out');
        const node = item.node;
        setTimeout(() => { if (node.parentNode) node.parentNode.removeChild(node); }, 300);
      }
      this.root.bus.emit('toast:hidden', { id: item.id, type: item.type, text: item.text });
      return true;
    }

    _enforceLimit() {
      while (this._items.length > this.max) {
        const oldest = this._items[0];
        this.hide(oldest.id);
      }
    }

    setPosition(pos) {
      this.pos = pos || 'top-right';
      this.el.className = PREFIX + '-toasts ' + PREFIX + '-toasts--' + this.pos;
    }

    _cleanup() {
      for (const item of this._items) { if (item.timer) clearTimeout(item.timer); }
      this._items = [];
      if (this.el && this.el.parentNode) this.el.parentNode.removeChild(this.el);
    }

    stats() { return { visible: this._items.length, pos: this.pos, max: this.max }; }
  }

  /* ============================================================
   * SECTION: SETTINGS PANEL
   * ============================================================ */

  class SettingsPanel extends Subsystem {
    constructor(root, opts) {
      super(root);
      this.opts = opts || {};
      this.visible = false;
      this.el = null;
      this._body = null;
      this._build();
      this._bind();
    }

    _build() {
      const self = this;
      const wrap = el('div', PREFIX + '-settings');
      wrap.setAttribute('role', 'dialog');
      wrap.setAttribute('aria-label', 'Settings');
      const inner = el('div', PREFIX + '-settings__inner');
      const head = el('div', PREFIX + '-settings__head');
      const title = el('div', PREFIX + '-settings__title', 'Settings');
      const close = el('button', PREFIX + '-window__btn', '✕');
      close.type = 'button'; close.title = 'Close settings'; close.setAttribute('aria-label', 'Close settings');
      on(close, 'click', () => self.hide());
      head.appendChild(title); head.appendChild(close);
      const body = el('div', PREFIX + '-settings__body');
      inner.appendChild(head); inner.appendChild(body);
      wrap.appendChild(inner);
      this.root.el.appendChild(wrap);
      applyTheme(wrap, this.root.theme);
      this.el = wrap;
      this._body = body;
      this._render();
    }

    _bind() {
      const r = this.root, self = this;
      this.sub(r.bus.on('settings:show', () => self.show(), null, { silent: true }));
      this.sub(r.bus.on('settings:changed', () => self._render(), null, { silent: true }));
      this.sub(r.bus.on('settings:registered', () => self._render(), null, { silent: true }));
      this.sub(r.bus.on('messagebox:registered', () => self._render(), null, { silent: true }));
      this.sub(r.bus.on('messagebox:unregistered', () => self._render(), null, { silent: true }));
      this.sub(r.bus.on('theme:changed', () => applyTheme(self.el, r.theme), null, { silent: true }));
this.sub(on(document, 'pointerdown', e => {
  if (!self.visible) return;
  if (self.el.contains(e.target)) return;
  if (e.target.closest && e.target.closest('.' + PREFIX + '-systembar')) return;
  self.hide();
}));
    }

    show() { this.visible = true; this.el.classList.add(PREFIX + '-settings--open'); return this; }
    hide() { this.visible = false; this.el.classList.remove(PREFIX + '-settings--open'); return this; }
    toggle() { return this.visible ? this.hide() : this.show(); }

    _render() {
      if (!this._body) return;
      const body = this._body;
      body.innerHTML = '';
      const byScope = new Map();
      for (const s of this.root.registry.settingsRegistry) {
        if (!byScope.has(s.scope)) byScope.set(s.scope, []);
        byScope.get(s.scope).push(s);
      }
      for (const [scope, list] of byScope) {
        const group = el('div', PREFIX + '-settings__group');
        group.appendChild(el('div', PREFIX + '-settings__gtitle', scope));
        for (const s of list) group.appendChild(this._row(s));
        body.appendChild(group);
      }
      body.appendChild(this._messageBoxListGroup());
    }

    _row(s) {
      const self = this;
      const row = el('div', PREFIX + '-settings__row');
      const label = el('label', PREFIX + '-settings__label', s.label || s.key);
      const current = this.root.getSetting(s.scope, s.key);
      const field = createField(s.type, current, s.options || null, (v) => {
        self.root.setSetting(s.scope, s.key, v, 'ui');
      });
      row.appendChild(label);
      row.appendChild(field);
      return row;
    }

    _messageBoxListGroup() {
      const group = el('div', PREFIX + '-settings__group');
      group.appendChild(el('div', PREFIX + '-settings__gtitle', 'messageBoxList'));
      const list = this.root.registry.messageBoxList.list();
      if (!list.length) {
        group.appendChild(el('div', PREFIX + '-settings__row', 'No records'));
        return group;
      }
      for (const decl of list) {
        const row = el('div', PREFIX + '-settings__row');
        const label = el('label', PREFIX + '-settings__label', decl.event || '(default)');
        const enabled = createField('boolean', decl.enabled !== false, null, (v) => {
          const rec = this.root.registry.messageBoxList._byId.get(decl.id);
          if (rec) { rec.decl.enabled = !!v; this.root.bus.emit('messagebox:updated', { id: decl.id }); }
        });
        const remove = el('button', PREFIX + '-window__btn', '✕');
        remove.type = 'button'; remove.title = 'Remove'; remove.setAttribute('aria-label', 'Remove record');
        on(remove, 'click', () => this.root.registry.messageBoxList.remove(decl.id));
        row.appendChild(label); row.appendChild(enabled); row.appendChild(remove);
        group.appendChild(row);
      }
      return group;
    }

    _cleanup() {
      if (this.el && this.el.parentNode) this.el.parentNode.removeChild(this.el);
      this.el = null; this._body = null;
    }
  }

  /* ============================================================
   * SECTION: SYSTEM BAR
   * ============================================================ */

  class SystemBar extends Subsystem {
    constructor(root, opts) {
      super(root);
      opts = opts || {};
      this.pos = opts.position || root.getSetting('systemBar', 'position') || 'bottom-right';
      this._btnById = new Map();
      this._mbRecordId = null;
      this.el = el('div', PREFIX + '-systembar ' + PREFIX + '-systembar--' + this.pos);
      applyTheme(this.el, root.theme);
      document.body.appendChild(this.el);
      this._bind();
      this.refresh();
      this._registerConfirmGate();
    }

    _bind() {
      const r = this.root, self = this;
      this.sub(r.bus.on('sysbtn:registered', () => self.refresh(), null, { silent: true }));
      this.sub(r.bus.on('systembar:action', p => {
        const b = self._btnById.get(p && p.id);
        if (b && b.onClick) safe(self.root, 'sysbtn.onClick', () => b.onClick(self.root, p));
      }, null, { silent: true }));
      this.sub(r.bus.on('settings:changed', p => {
        if (p && p.scope === 'systemBar' && p.key === 'position') {
          self.pos = p.value;
          self.el.className = PREFIX + '-systembar ' + PREFIX + '-systembar--' + self.pos;
        }
      }, null, { silent: true }));
      this.sub(r.bus.on('theme:changed', () => applyTheme(self.el, r.theme), null, { silent: true }));
    }

    _registerConfirmGate() {
      const r = this.root, self = this;
      this._mbRecordId = r.registry.messageBoxList.add({
        event: 'systembar:action',
        predicate: p => { const b = self._btnById.get(p && p.id); return !!(b && b.confirm); },
        callbackFunctionName: 'mbSystembarConfirm',
        mode: 'gate',
        origin: 'systembar'
      });
    }

    refresh() {
      const btns = this.root.registry.systemButtons.slice().sort((a, b) => (a.order || 50) - (b.order || 50));
      this.el.innerHTML = '';
      this._btnById.clear();
      for (const b of btns) {
        if (b.visible && !b.visible(this.root)) continue;
        this._btnById.set(b.id, b);
        const btn = el('button', PREFIX + '-systembar__btn', b.label || b.id);
        btn.type = 'button';
        if (b.title) btn.title = b.title;
        btn.setAttribute('aria-label', b.title || b.label || b.id);
        on(btn, 'click', e => {
          e.stopPropagation();
          this.root.bus.emit('systembar:action', { id: b.id });
        });
        this.el.appendChild(btn);
      }
    }

    setPosition(pos) {
      this.pos = pos || 'bottom-right';
      this.el.className = PREFIX + '-systembar ' + PREFIX + '-systembar--' + this.pos;
    }

    _cleanup() {
      if (this._mbRecordId) {
        this.root.registry.messageBoxList.remove(this._mbRecordId);
        this._mbRecordId = null;
      }
      if (this.el && this.el.parentNode) this.el.parentNode.removeChild(this.el);
      this._btnById.clear();
    }

    stats() { return { buttons: this._btnById.size, pos: this.pos }; }
  }

  /* ============================================================
   * SECTION: BUS INSPECTOR
   * ============================================================ */

  class BusInspector extends Subsystem {
    constructor(root, opts) {
      super(root);
      this.opts = opts || {};
      this.onlySubscribed = this.opts.onlySubscribed !== false;
      this.event = this.root.busEvents[0] || '';
      this.visible = false;
      this._debounce = null;
      this._win = null;
      this._select = null;
      this._form = null;
      this._log = null;
      this._bind();
    }

    _bind() {
      const r = this.root, self = this;
      this.sub(r.bus.on('bus:show', () => self.show(), null, { silent: true }));
      this.sub(r.bus.on('bus:subscribed', () => self._debouncedRebuild(), null, { silent: true }));
      this.sub(r.bus.on('bus:unsubscribed', () => self._debouncedRebuild(), null, { silent: true }));
      this.sub(r.bus.on('bus:eventsChanged', () => self._debouncedRebuild(), null, { silent: true }));
      this.sub(r.bus.on('window:created', () => self._debouncedRebuild(), null, { silent: true }));
      this.sub(r.bus.on('window:closed', () => self._debouncedRebuild(), null, { silent: true }));
    }

    ensureWindow() {
      if (this._win && !this._win._destroyed) return this._win;
      const r = this.root;
      this._win = r.windowManager.create(TYPE_BUS, { title: 'Bus Inspector' });
      if (!this._win) return null;
      const body = this._win.contentEl;
      body.style.display = 'flex';
      body.style.flexDirection = 'column';

      const send = el('div', PREFIX + '-bus__send');
      this._select = el('select', PREFIX + '-bus__select');
on(this._select, 'change', () => {
  this.event = this._select.value;
  this._rebuildForm();
});
      const sendBtn = el('button', PREFIX + '-mb__btn ' + PREFIX + '-mb__btn--primary', 'Emit');
      sendBtn.type = 'button';
      on(sendBtn, 'click', () => this._emitSelected());
      const toggle = el('label', PREFIX + '-bus__toggle');
      const toggleInput = el('input');
      toggleInput.type = 'checkbox';
      toggleInput.checked = this.onlySubscribed;
      on(toggleInput, 'change', () => { this.onlySubscribed = toggleInput.checked; this._rebuildSelect(); });
      toggle.appendChild(toggleInput);
      toggle.appendChild(document.createTextNode('subs>0'));
      send.appendChild(this._select);
      send.appendChild(sendBtn);
      send.appendChild(toggle);

      this._form = el('div', PREFIX + '-bus__form');
      this._log = el('div', PREFIX + '-bus__log');
      body.appendChild(send);
      body.appendChild(this._form);
      body.appendChild(this._log);

      this.sub(r.bus.onLog(entry => this._appendLog(entry)));
      this.sub(r.bus.on('window:closed', p => {
        if (p && this._win && p.id === this._win.id) { this._win = null; this.visible = false; }
      }, null, { silent: true }));

      this._rebuildSelect();
      this._rebuildForm();
      this._renderLog();
      this._win.el.style.display = 'none';
      return this._win;
    }

    _debouncedRebuild() {
      const self = this;
      if (this._debounce) return;
      this._debounce = setTimeout(() => {
        self._debounce = null;
        if (!self.visible) return;
        self._rebuildSelect();
      }, 120);
    }

    _rebuildSelect() {
      if (!this._select) return;
      const current = this._select.value || this.event;
      this._select.innerHTML = '';
      const events = this.onlySubscribed ? this.root.bus.eventsWithSubs() : this.root.busEvents;
      for (const ev of events) {
        const opt = el('option', null, ev);
        opt.value = ev;
        if (ev === current) opt.selected = true;
        this._select.appendChild(opt);
      }
      this.event = this._select.value || events[0] || '';
      this._rebuildForm();
    }

    _rebuildForm() {
      const form = this._form;
      if (!form) return;
      form.innerHTML = '';
      const schema = resolveSchema(this.root, this.event);
      if (schema && schema.fields) {
        for (const f of schema.fields) {
          const row = el('div', PREFIX + '-bus__prow');
          row.appendChild(el('span', PREFIX + '-bus__plabel', f.key));
          const field = createField(f.type === 'json' ? 'text' : f.type, f.value, f.options || null, () => {});
          field.dataset.key = f.key;
          row.appendChild(field);
          form.appendChild(row);
        }
      } else {
        form.appendChild(el('div', PREFIX + '-bus__pinfo', 'No schema — raw JSON payload'));
      }
    }

    _emitSelected() {
      const ev = this._select ? this._select.value : this.event;
      let payload;
      const fields = this._form ? Array.from(this._form.querySelectorAll('[data-key]')) : [];
      if (fields.length) {
        payload = {};
        for (const f of fields) {
          const key = f.dataset.key;
          let v;
          if (f.type === 'checkbox') v = f.checked;
          else if (f.type === 'number') v = Number(f.value);
          else v = f.value;
          payload[key] = v;
        }
      } else {
        payload = { ts: Date.now() };
      }
      this.root.bus.emit(ev, payload);
    }

    _appendLog(entry) {
      if (!this._log) return;
      const line = el('div', PREFIX + '-bus__entry', entry.ts + ' ' + entry.ev + ' ' + JSON.stringify(entry.payload));
      this._log.appendChild(line);
      while (this._log.childNodes.length > 500) this._log.removeChild(this._log.firstChild);
      this._log.scrollTop = this._log.scrollHeight;
    }

    _renderLog() {
      if (!this._log) return;
      this._log.innerHTML = '';
      const entries = this.root.bus.getLog().slice(-200);
      for (const e of entries) this._appendLog(e);
    }

    show() {
      const w = this.ensureWindow();
      if (!w) return this;
      w.el.style.display = 'flex';
      w.el.style.flexDirection = 'column';
      this.visible = true;
      this.root.windowManager.bringToFront(w);
      this._rebuildSelect();
      return this;
    }

    hide() {
      if (this._win && !this._win._destroyed) this._win.el.style.display = 'none';
      this.visible = false;
      return this;
    }

    toggle() { return this.visible ? this.hide() : this.show(); }

    _cleanup() {
      if (this._debounce) { clearTimeout(this._debounce); this._debounce = null; }
      if (this._win && !this._win._destroyed) { try { this._win.destroy({ reason: 'rootDestroy' }); } catch (e) {} }
      this._win = null;
    }

    stats() { return { events: this.root.busEvents.length, onlySubscribed: this.onlySubscribed }; }
  }

  /* ============================================================
   * SECTION: VIDEO TYPE HELPERS
   * ============================================================ */

  const CDN_DEFAULTS = {
    hls: ['https://cdn.jsdelivr.net/npm/hls.js@1', 'https://unpkg.com/hls.js@1'],
    flv: ['https://cdn.jsdelivr.net/npm/flv.js@1', 'https://unpkg.com/flv.js@1'],
    mpegts: ['https://cdn.jsdelivr.net/npm/mpegts.js@1', 'https://unpkg.com/mpegts.js@1']
  };

  const detectFormat = (url) => {
    if (/\.m3u8(\?|$)/i.test(url)) return 'hls';
    if (/\.flv(\?|$)/i.test(url)) return 'flv';
    if (/\.ts(\?|$)/i.test(url)) return 'mpegts';
    return 'mp4';
  };

  const cdnFor = (root, kind) => {
    const fromOpts = root.opts.cdn && root.opts.cdn[kind];
    if (Array.isArray(fromOpts)) return fromOpts;
    if (typeof fromOpts === 'string') return [fromOpts];
    return CDN_DEFAULTS[kind] || [];
  };

  const destroyVideo = (win) => {
    if (win._hls) { try { win._hls.destroy(); } catch (e) {} win._hls = null; }
    if (win._flv) { try { win._flv.destroy(); } catch (e) {} win._flv = null; }
    if (win._mpegts) { try { win._mpegts.destroy(); } catch (e) {} win._mpegts = null; }
    if (win._videoEl) {
      try { win._videoEl.pause(); win._videoEl.removeAttribute('src'); win._videoEl.load(); } catch (e) {}
      if (win._videoEl.parentNode) win._videoEl.parentNode.removeChild(win._videoEl);
      win._videoEl = null;
    }
    if (win._videoStage && win._videoStage.parentNode) win._videoStage.parentNode.removeChild(win._videoStage);
    win._videoStage = null;
  };


  const initVideo = (win, cfg) => {
    const stage = el('div', PREFIX + '-window__video');
    stage.style.cssText = 'width:100%;flex:1;min-height:0;position:relative;background:#000';
    win.contentEl.appendChild(stage);
    win._videoStage = stage;
    win._videoEl = null;
    if (cfg.url) startStream(win, cfg.url, cfg.format, cfg);
	win._videoEl.play();
  };

  const startStream = (win, url, format) => {
    if (!url) return;
    const r = win.root;
    const fmt = format || detectFormat(url);
    if (!win._videoEl) {
      win._videoEl = el('video');
      win._videoEl.controls = true;
      win._videoEl.style.cssText = 'width:100%;height:100%;display:block;background:#000';
      if (win._videoStage) win._videoStage.appendChild(win._videoEl);
    }
    if (fmt === 'hls') {
      loadScript(r, cdnFor(r, 'hls')).then(() => {
        if (win._destroyed) return;
        if (window.Hls && window.Hls.isSupported()) {
          const hls = new window.Hls();
          hls.loadSource(url);
          hls.attachMedia(win._videoEl);
          win._hls = hls;
          win._videoEl.play();
          r.bus.emit('video:ready', { id: win.id, url, format: fmt });
        } else if (win._videoEl.canPlayType('application/vnd.apple.mpegurl')) {
          win._videoEl.src = url;
          r.bus.emit('video:ready', { id: win.id, url, format: fmt });
        } else {
          r.bus.emit('video:error', { id: win.id, url, format: fmt, error: 'hls not supported' });
        }
      }).catch(e => r.bus.emit('video:error', { id: win.id, url, format: fmt, error: e && e.message }));
    } else if (fmt === 'flv') {
      loadScript(r, cdnFor(r, 'flv')).then(() => {
        if (win._destroyed) return;
        if (window.flvjs && window.flvjs.isSupported()) {
          const player = window.flvjs.createPlayer({ type: 'flv', url });
          player.attachMediaElement(win._videoEl);
          player.load();
          win._flv = player;
          win._flv.play();
          r.bus.emit('video:ready', { id: win.id, url, format: fmt });
        } else {
          r.bus.emit('video:error', { id: win.id, url, format: fmt, error: 'flv not supported' });
        }
      }).catch(e => r.bus.emit('video:error', { id: win.id, url, format: fmt, error: e && e.message }));
    } else if (fmt === 'mpegts') {
      loadScript(r, cdnFor(r, 'mpegts')).then(() => {
        if (win._destroyed) return;
        if (window.mpegts && window.mpegts.isSupported()) {
          const player = window.mpegts.createPlayer({ type: 'mpegts', url });
          player.attachMediaElement(win._videoEl);
          player.load();
          win._mpegts = player;
          win._mpegts.play();
          r.bus.emit('video:ready', { id: win.id, url, format: fmt });
        } else {
          r.bus.emit('video:error', { id: win.id, url, format: fmt, error: 'mpegts not supported' });
        }
      }).catch(e => r.bus.emit('video:error', { id: win.id, url, format: fmt, error: e && e.message }));
    } else {
      win._videoEl.src = url;
      r.bus.emit('video:ready', { id: win.id, url, format: fmt });
    }
  };

  const restartStream = (win, url, format) => {
    destroyVideo(win);
    initVideo(win, { url, format });
  };

  /* ============================================================
   * SECTION: WINDOW
   * ============================================================ */

  class Window extends Subsystem {
    constructor(root, type, config, def) {
      super(root);
      this.type = type;
      this.config = merge(WINDOW_DEFAULTS, (def && def.defaults) || {}, config || {});
      this.id = this.config.id || nextId('win');
      this.x = this.config.x != null ? this.config.x : 0;
      this.y = this.config.y != null ? this.config.y : 0;
      this.width = this.config.width;
      this.height = this.config.height;
      this.minWidth = this.config.minWidth;
      this.minHeight = this.config.minHeight;
      this._scale = 1;
      this._scaleActive = false;
      this._scaleBaseW = null;
      this._scaleBaseH = null;
      this._scaleHeaderH = null;
      this.active = false;
      this._destroyed = false;
      this._ready = false;
      this.tabs = null;

      this._buildDom();
      if (this.config.x == null || this.config.y == null) {
        const p = root.windowManager._placement(this.width, this.height);
        if (this.config.x == null) this.x = p.x;
        if (this.config.y == null) this.y = p.y;
      }
      this.el.style.left = this.x + 'px';
      this.el.style.top = this.y + 'px';
      this.el.style.width = this.width + 'px';
      this.el.style.height = this.height + 'px';

      this.root.registry.windows.set(this.id, this);
      if (this.config.tabs) this.tabs = new Tabs(root, this.contentEl, this.config.tabs);

      this._bindPointer();
      this._bindWheel();
      this._bindResizeObserver();
      this._bindHeader();
      this._bindSettings();

      if (def && def.init) {
        this._initResult = safe(root, 'window.init', () => def.init(this, this.config));
      } else {
        this._initResult = null;
      }
    }

    _buildDom() {
      const cfg = this.config;
      const cls = PREFIX + '-window' + (cfg.className ? ' ' + cfg.className : '');
      this.el = el('div', cls);
      this.el.dataset.id = this.id;
      this.el.style.resize = cfg.resizable === false ? 'none' : 'both';
      this.header = el('div', PREFIX + '-window__header');
      this.titleEl = el('span', PREFIX + '-window__title', cfg.title || '');
      this.controls = el('div', PREFIX + '-window__controls');
      this.header.appendChild(this.titleEl);
      this.header.appendChild(this.controls);
      this.body = el('div', PREFIX + '-window__body');
      this.contentEl = el('div', PREFIX + '-window__content');
      if (cfg.contentLayout === 'flex-column') {
        this.contentEl.style.display = 'flex';
        this.contentEl.style.flexDirection = 'column';
        this.contentEl.style.minHeight = '0';
      }
      this.body.appendChild(this.contentEl);
      if (cfg.html != null) this.contentEl.innerHTML = cfg.html;
      if (cfg.element) this.contentEl.appendChild(cfg.element);
      this.el.appendChild(this.header);
      this.el.appendChild(this.body);
      this.resizeHandle = el('div', PREFIX + '-window__resize');
      this.resizeHandle.style.display = cfg.resizable === false ? 'none' : '';
      this.el.appendChild(this.resizeHandle);
      applyTheme(this.el, this.root.theme);
      if (cfg.closable !== false) {
        const closeBtn = el('button', PREFIX + '-window__btn', '✕');
        closeBtn.type = 'button';
        closeBtn.title = 'Close';
        closeBtn.setAttribute('aria-label', 'Close');
        closeBtn.dataset.closeBtn = '1';
        on(closeBtn, POINTER_DOWN, e => e.stopPropagation());
        on(closeBtn, 'click', e => { e.stopPropagation(); this.close({ reason: 'user' }); });
        this.controls.appendChild(closeBtn);
        this._closeBtn = closeBtn;
      }
      this.root.el.appendChild(this.el);
    }

    on(ev, fn) {
      return this.sub(this.root.bus.on(ev, fn, null, { silent: true }));
    }

    _bindPointer() {
      const self = this;
      this.sub(on(this.resizeHandle, POINTER_DOWN, e => self.root.windowManager.startResize(self, e)));
      this.sub(on(this.el, POINTER_DOWN, () => {
        if (self.config.focusable !== false) self.root.windowManager.bringToFront(self);
      }));
      this.sub(on(this.header, POINTER_DOWN, e => self.root.windowManager.startDrag(self, e)));
    }

    _bindWheel() {
      if (this.config.zoomable === false) return;
      const self = this;
      this.sub(on(this.el, 'wheel', e => self.root.windowManager._zoomWheel(self, e), { passive: false }));
    }

    _bindResizeObserver() {
      const self = this;
      this._ro = new ResizeObserver(() => self._throttleResize());
      this._ro.observe(this.el);
    }

    _throttleResize() {
      const self = this;
      if (this._resizeRaf) return;
      this._resizeRaf = requestAnimationFrame(() => {
        self._resizeRaf = null;
        if (self._destroyed) return;
        const w = self.el.offsetWidth, h = self.el.offsetHeight;
        if (w === 0 || h === 0) return;
        if (Math.abs(w - self.width) < 1 && Math.abs(h - self.height) < 1) return;
        self.width = w; self.height = h;
        if (self.config.scalable && self._scaleActive) self._rebaseScale(w, h);
        self.root.bus.emit('window:resized', { id: self.id, width: w, height: h, source: 'observer' });
        if (self.config.onResize) safe(self.root, 'window.onResize', () => self.config.onResize(self, { width: w, height: h }));
      });
    }

    _bindHeader() {
      this.sub(this.root.bus.on('headerbtn:registered', () => this.refreshHeaderButtons(), null, { silent: true }));
      this.refreshHeaderButtons();
      if (this.config.headerButtons) {
        for (const b of this.config.headerButtons) this._addHeaderBtn(b);
      }
    }

    _bindSettings() {
      const r = this.root, self = this;
      this.sub(r.bus.on('settings:changed', p => {
        if (!p || p.scope !== 'window') return;
        if (Z_FLAGS.indexOf(p.key) >= 0) self._applyFlag(p.key, p.value);
      }, null, { silent: true }));
    }

    _applyFlag(key, value) {
      this.config[key] = !!value;
      if (key === 'resizable') {
        this.el.style.resize = value ? 'both' : 'none';
        this.resizeHandle.style.display = value ? '' : 'none';
      } else if (key === 'alwaysOnTop') {
        if (value) this.root.windowManager.bringToFront(this);
        else this.root.windowManager._applyZ(this);
      }
  else if (key === 'closable') {
    if (this._closeBtn) this._closeBtn.style.display = value ? '' : 'none';
  }

    }

refreshHeaderButtons() {
  const self = this;
  Array.from(this.controls.querySelectorAll('[data-header-btn]')).forEach(n => n.remove());
  const btns = this.root.registry.headerButtons.slice().sort((a, b) => (a.order || 50) - (b.order || 50));
  btns.forEach(b => {
    if (b.visible && !b.visible(self)) return;
    self._addHeaderBtn(b);
  });
      if (this._closeBtn) this.controls.appendChild(this._closeBtn);   // ← close в конец
}

   _addHeaderBtn(b) {
      const self = this;
      const btn = el('button', PREFIX + '-window__btn' + (b.className ? ' ' + b.className : ''), b.label || '');
      btn.type = 'button';
      btn.dataset.headerBtn = '1';                       // ← маркер: «это headerButton, не close»
      if (b.title) btn.title = b.title;
      btn.setAttribute('aria-label', b.title || b.label || b.id);
      on(btn, POINTER_DOWN, e => e.stopPropagation());
      on(btn, 'click', e => {
        e.stopPropagation();
        if (b.onClick) safe(self.root, 'headerbtn.onClick', () => b.onClick(self, e));
      });
      this.controls.appendChild(btn);
    }

    setActive(v) {
      const was = this.active;
      this.active = !!v;
      this.el.classList.toggle(PREFIX + '-window--active', this.active);
      this.header.classList.toggle(PREFIX + '-window__header--active', this.active);
      if (was !== this.active) {
        this.root.bus.emit(this.active ? 'window:activated' : 'window:deactivated', { id: this.id });
      }
    }

    _zoomBy(delta) { this.root.windowManager._zoomSize(this, delta); }
    _scaleBy(dir) { this.root.windowManager._zoomScale(this, dir); }
    _rebaseScale(w, h) { this.root.windowManager._rebaseScale(this, w, h); }
    _resetScale() { this.root.windowManager._resetScale(this); }

    moveTo(x, y) {
      this.x = x; this.y = y;
      this.el.style.left = x + 'px'; this.el.style.top = y + 'px';
    }

    resizeTo(w, h) {
      this.width = w; this.height = h;
      this.el.style.width = w + 'px'; this.el.style.height = h + 'px';
      if (this.config.scalable && this._scaleActive) this._rebaseScale(w, h);
      this.root.bus.emit('window:resized', { id: this.id, width: w, height: h, source: 'api' });
      if (this.config.onResize) safe(this.root, 'window.onResize', () => this.config.onResize(this, { width: w, height: h }));
    }

    setTitle(t) {
      this.titleEl.textContent = t;
      this.config.title = t;
      this.root.bus.emit('window:titleChanged', { id: this.id, title: t });
    }

    setHtml(h) {
      this.contentEl.innerHTML = h;
      this._resetScale();
      this.root.bus.emit('window:contentChanged', { id: this.id });
    }

    setFocusable(v) { this.config.focusable = !!v; }
    setAlwaysOnTop(v) {
      this.config.alwaysOnTop = !!v;
      if (v) this.root.windowManager.bringToFront(this);
      else this.root.windowManager._applyZ(this);
    }
    setDraggable(v) { this.config.draggable = !!v; }
    setZoomable(v) { this.config.zoomable = !!v; }
    setScalable(v) { this.config.scalable = !!v; }
    setResizable(v) { this._applyFlag('resizable', v); }
    setClosable(v) { this.config.closable = !!v; }

    restart() {
      if (this.config.onRestart) safe(this.root, 'window.onRestart', () => this.config.onRestart(this));
      this.root.bus.emit('window:restarted', { id: this.id });
    }

    openUrl(url, format) {
      if (this.config.onOpenUrl) safe(this.root, 'window.onOpenUrl', () => this.config.onOpenUrl(this, url, format));
    }

    setUrl(url, format) {
      if (!this.config.video) {
        this.root.bus.emit('error:window', { op: 'setUrl', detail: this.id, error: new Error('not a video window') });
        return false;
      }
      this.config.url = url || '';
      this.config.format = format || '';
      destroyVideo(this);
      const stage = el('div', PREFIX + '-window__video');
      stage.style.cssText = 'width:100%;flex:1;min-height:0;position:relative;background:#000';
      this.contentEl.appendChild(stage);
      this._videoStage = stage;
      this._videoEl = null;
      startStream(this, this.config.url, this.config.format, this.config);
      return true;
    }

    close(opts) {
      opts = opts || {};
      if (this._destroyed) {
        this.root.bus.emit('error:window', { op: 'close', detail: this.id, error: new Error('not found') });
        return Promise.resolve(false);
      }
      if (this.config.closable === false && opts.force !== true) {
        this.root.bus.emit('error:window', { op: 'close', detail: this.id, error: new Error('not closable') });
        return Promise.resolve(false);
      }
      const pre = { id: this.id, reason: opts.reason || 'api', _canceled: false };
      this.root.bus.emit('window:closing', pre);
      if (pre._canceled) return Promise.resolve(false);

      let onCloseResult;
      if (this.config.onClose) {
        try { onCloseResult = this.config.onClose(this, opts); }
        catch (e) { this.root.bus.emit('error:window', { op: 'onClose', detail: this.id, error: e }); }
      }
      return Promise.resolve(onCloseResult).then(res => {
        if (res === false) return false;
        this._doClose(opts);
        return true;
      });
    }

    _doClose(opts) { this.destroy(opts); }

    destroy(opts) {
      opts = opts || {};
      if (this._destroyed) return;
      this._destroyed = true;
      const reason = opts.reason || 'api';
      this.root.bus.emit('window:destroying', { id: this.id, reason });
      if (this.tabs) { try { this.tabs.destroy(); } catch (e) {} this.tabs = null; }
      const def = this.root.registry.windowTypes.get(this.type);
      if (def && def.destroy) safe(this.root, 'window.typeDestroy', () => def.destroy(this));
      if (this._ro) { try { this._ro.disconnect(); } catch (e) {} this._ro = null; }
      if (this._resizeRaf) { cancelAnimationFrame(this._resizeRaf); this._resizeRaf = null; }
      super.destroy();
      if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
      this.root.bus.emit('window:closed', { id: this.id, type: this.type, reason });
      this.root.registry.windows.delete(this.id);
      if (this.config.onDestroy) safe(this.root, 'window.onDestroy', () => this.config.onDestroy(this, opts));
    }

    serialize() {
      const out = {
        id: this.id, type: this.type, title: this.config.title,
        x: this.x, y: this.y, width: this.width, height: this.height,
        url: this.config.url, format: this.config.format,
        focusable: this.config.focusable, alwaysOnTop: this.config.alwaysOnTop,
        html: this.config.html || null
      };
      if (this.config.tabs && this.config.tabs.tabs) {
        out.tabs = {
          active: this.tabs ? this.tabs.activeId : this.config.tabs.active,
          tabs: this.config.tabs.tabs.map(t => ({
            id: t.id, label: t.label,
            content: (typeof t.content === 'string') ? t.content : null
          }))
        };
      }
      return out;
    }

    _emitReady() {
      const self = this;
      if (this._ready) return;
      this._ready = true;
      Promise.resolve(this._initResult).then(() => {
        if (self._destroyed) return;
        self.root.bus.emit('window:ready', { id: self.id, type: self.type });
      }).catch(e => {
        safe(self.root, 'window.ready', () => { throw e; });
        if (!self._destroyed) self.root.bus.emit('window:ready', { id: self.id, type: self.type, error: e && e.message });
      });
    }

    _cleanup() {
      if (this._ro) { try { this._ro.disconnect(); } catch (e) {} this._ro = null; }
      if (this._resizeRaf) { cancelAnimationFrame(this._resizeRaf); this._resizeRaf = null; }
    }
  }

  /* ============================================================
   * SECTION: WINDOW MANAGER
   * ============================================================ */

  const Limits = {
    check(manager) {
      const max = manager.maxWindows;
      if (max <= 0 || manager.root.registry.windows.size < max) return { ok: true };
      return { ok: false, policy: manager.overflowPolicy };
    },
    enforce(manager, policy) {
      const r = manager.root;
      if (policy === 'warn') { r.bus.emit('manager:limitReached', { limit: manager.maxWindows, policy }); return false; }
      if (policy === 'block') { r.bus.emit('manager:createBlocked', { type: 'window' }); return false; }
      if (policy === 'close-oldest') {
        const ids = Array.from(r.registry.windows.keys());
        for (let i = 0; i < ids.length - manager.maxWindows + 1; i++) {
          const w = r.registry.windows.get(ids[i]);
          if (w) w.close({ reason: 'limit' });
        }
        r.bus.emit('manager:limitReached', { limit: manager.maxWindows, policy });
        return true;
      }
      return false;
    }
  };

  const Placement = {
    random(manager, w, h) {
      const maxX = Math.max(0, window.innerWidth - w);
      const maxY = Math.max(0, window.innerHeight - h);
      return { x: Math.round(Math.random() * maxX), y: Math.round(Math.random() * maxY) };
    },
    cascade(manager, w, h) {
      const step = manager.cascade % 10;
      manager.cascade = (manager.cascade + 1) % 10;
      return { x: 40 + step * CASCADE_STEP, y: 40 + step * CASCADE_STEP };
    },
    fixed() { return { x: 60, y: 60 }; }
  };

  const Zoom = {
    bySize(win, delta) {
      const nw = Math.round(clamp(win.width + delta, win.minWidth, Math.max(win.width, window.innerWidth)));
      const nh = Math.round(clamp(win.height + delta, win.minHeight, Math.max(win.height, window.innerHeight)));
      if (nw === win.width && nh === win.height) return;
      const cx = win.x + win.width / 2, cy = win.y + win.height / 2;
      win.x = Math.round(cx - nw / 2); win.y = Math.round(cy - nh / 2);
      win.width = nw; win.height = nh;
      win.el.style.left = win.x + 'px'; win.el.style.top = win.y + 'px';
      win.el.style.width = nw + 'px'; win.el.style.height = nh + 'px';
      win.root.bus.emit('window:resized', { id: win.id, width: nw, height: nh, source: 'api' });
      if (win.config.onResize) safe(win.root, 'window.onResize', () => win.config.onResize(win, { width: nw, height: nh }));
    },
    byScale(win, dir) {
      const Hh = win.header.offsetHeight;
      if (!win._scaleActive) {
        win._scaleActive = true;
        win._scaleBaseW = Math.round(win.width - BORDER);
        win._scaleBaseH = Math.round(win.height - Hh - BORDER);
        win._scaleHeaderH = Hh;
        win._scale = 1;
        win.contentEl.style.zoom = 1;
      }
      const step = Math.round(Math.log(win._scale) / Math.log(SCALE_NUM / SCALE_DEN)) + (dir > 0 ? 1 : -1);
      const k = Math.pow(SCALE_NUM / SCALE_DEN, step);
      if (k < SCALE_MIN || k > SCALE_MAX || k === win._scale) return;
      win._scale = k;
      const nw = Math.round(win._scaleBaseW * k + 2 * BORDER);
      const nh = Math.round(win._scaleBaseH * k + win._scaleHeaderH + 2 * BORDER);
      const cx = win.x + win.width / 2, cy = win.y + win.height / 2;
      win.x = Math.round(cx - nw / 2); win.y = Math.round(cy - nh / 2);
      win.width = nw; win.height = nh;
      win.el.style.left = win.x + 'px'; win.el.style.top = win.y + 'px';
      win.el.style.width = nw + 'px'; win.el.style.height = nh + 'px';
      win.contentEl.style.zoom = k;
      win.root.bus.emit('window:scaled', { id: win.id, scale: k, x: win.x, y: win.y, width: nw, height: nh });
      if (win.config.onResize) safe(win.root, 'window.onResize', () => win.config.onResize(win, { width: nw, height: nh }));
    },
    rebase(win, w, h) {
      const Hh = win._scaleHeaderH || win.header.offsetHeight;
      const areaW = w - BORDER, areaH = h - Hh - BORDER;
      win._scaleBaseW = areaW / win._scale;
      win._scaleBaseH = areaH / win._scale;
    },
    reset(win) {
      win._scale = 1; win._scaleActive = false;
      win._scaleBaseW = null; win._scaleBaseH = null; win._scaleHeaderH = null;
      win.contentEl.style.zoom = '';
    }
  };

  class WindowManager extends Subsystem {
    constructor(root) {
      super(root);
      this.z = root.zBase;
      this.cascade = 0;
      this.maxWindows = this._setting('manager', 'maxWindows', (root.opts.window && root.opts.window.max) || 20);
      this.overflowPolicy = this._setting('manager', 'enforceMaxWindows', (root.opts.window && root.opts.window.onLimit) || 'warn');
      this.placement = this._setting('manager', 'placement', (root.opts.window && root.opts.window.placement) || 'cascade');
      this._drag = null;
      this._resize = null;
      this._created = 0;
      this._bind();
    }

    _setting(scope, key, fallback) {
      const v = this.root.getSetting(scope, key);
      return v !== undefined ? v : fallback;
    }

    _bind() {
      const r = this.root, self = this;
      this._pm = e => self._onMove(e);
      this._pu = e => self._onUp(e);
      document.addEventListener(POINTER_MOVE, this._pm);
      document.addEventListener(POINTER_UP, this._pu);
      document.addEventListener(POINTER_CANCEL, this._pu);

      this.sub(r.bus.on('windows:closeAll', p => self.closeAll({ reason: (p && p.reason) || 'closeAll', force: !!(p && p.force) }), null, { silent: true }));
      this.sub(r.bus.on('windows:destroyAll', p => self.destroyAll({ reason: (p && p.reason) || 'destroyAll' }), null, { silent: true }));

      this.sub(r.bus.on('settings:changed', p => {
        if (!p || p.scope !== 'manager') return;
        if (p.key === 'maxWindows') self.maxWindows = Number(p.value) || 20;
        else if (p.key === 'placement') self.placement = p.value;
        else if (p.key === 'enforceMaxWindows') self.overflowPolicy = p.value;
      }, null, { silent: true }));

      Z_FLAGS.forEach(k => {
        const cap = k.charAt(0).toUpperCase() + k.slice(1);
        this.sub(r.bus.on('window:set' + cap, p => {
          const w = self.root.registry.windows.get(p && p.id);
          if (!w) return;
          if (typeof w['set' + cap] === 'function') w['set' + cap](p.value);
          else w._applyFlag(k, p.value);
        }, null, { silent: true }));
      });

      this.sub(r.bus.on('window:close', p => {
        const w = self.root.registry.windows.get(p && p.id);
        if (!w) { r.bus.emit('error:window', { op: 'window:close', detail: p && p.id, error: new Error('not found') }); return; }
        w.close({ reason: (p && p.reason) || 'bus' });
      }, null, { silent: true }));

      this.sub(r.bus.on('window:bringToFront', p => {
        const w = self.root.registry.windows.get(p && p.id);
        if (w) self.bringToFront(w);
      }, null, { silent: true }));
    }

    _placement(w, h) {
      const fn = Placement[this.placement] || Placement.cascade;
      return fn(this, w, h);
    }

    _applyZ(win) {
      win.el.style.zIndex = win.config.alwaysOnTop ? (this.root.zTop + (++this.z)) : (++this.z);
    }

    _normalizeZ() {
      const wins = Array.from(this.root.registry.windows.values());
      wins.sort((a, b) => (parseInt(a.el.style.zIndex, 10) || 0) - (parseInt(b.el.style.zIndex, 10) || 0));
      this.z = this.root.zBase;
      for (const w of wins) this._applyZ(w);
    }

    bringToFront(win) {
      if (!win || win._destroyed) return false;
      if (win.el.style.zIndex && parseInt(win.el.style.zIndex, 10) >= this.z) return false;
      this._applyZ(win);
      if (this.z > this.root.zBase + Z_NORMALIZE_THRESHOLD) this._normalizeZ();
      for (const w of this.root.registry.windows.values()) {
        if (w !== win && !w.config.alwaysOnTop) w.setActive(false);
      }
      win.setActive(true);
      this.root.bus.emit('window:focused', { id: win.id });
      return true;
    }

    create(type, config) {
      const r = this.root;
      const def = r.registry.windowTypes.get(type);
      if (!def) {
        r.bus.emit('error:window', { op: 'create', detail: type, error: new Error('unknown type') });
        return null;
      }
      const pre = { type, config: config || {}, _canceled: false };
      r.bus.emit('window:creating', pre);
      if (pre._canceled) return null;

      const lim = Limits.check(this);
      if (!lim.ok) {
        if (!Limits.enforce(this, lim.policy)) return null;
      }

      const win = new Window(r, type, config, def);
      this._created++;
      r.bus.emit('window:created', { id: win.id, type });
      if (win.config.focusable !== false) this.bringToFront(win);
      win._emitReady();
      return win;
    }

    closeAll(opts) {
      opts = opts || {};
      const reason = opts.reason || 'closeAll';
      const closed = [];
      const promises = this.getAll().map(w => {
        if (w.config.closable === false && opts.force !== true) return Promise.resolve(false);
        closed.push(w.id);
        return Promise.resolve(w.close({ reason })).catch(e => {
          safe(this.root, 'window.closeAll', () => { throw e; });
          return false;
        });
      });
      return Promise.all(promises).then(() => {
        this.root.bus.emit('windows:closedAll', { ids: closed.join(','), reason });
        return closed;
      });
    }

    destroyAll(opts) {
      opts = opts || {};
      const reason = opts.reason || 'destroyAll';
      const ids = [];
      const promises = this.getAll().map(w => {
        ids.push(w.id);
        return Promise.resolve().then(() => { w.destroy({ reason }); return true; }).catch(e => {
          safe(this.root, 'window.destroyAll', () => { throw e; });
          return false;
        });
      });
      return Promise.all(promises).then(() => {
        this.root.bus.emit('windows:destroyedAll', { ids: ids.join(','), reason });
        return ids;
      });
    }

    getAll() { return Array.from(this.root.registry.windows.values()); }

    startDrag(win, e) {
      if (win.config.draggable === false) return;
      if (e.button !== undefined && e.button !== 0) return;
      e.preventDefault();
      const ox = e.clientX - win.x, oy = e.clientY - win.y;
      this._drag = { win, ox, oy, id: e.pointerId };
      win.el.classList.add(PREFIX + '-window--dragging');
      try { win.header.setPointerCapture(e.pointerId); } catch (err) {}
    }

    startResize(win, e) {
      if (win.config.resizable === false) return;
      e.preventDefault();
      e.stopPropagation();
      const start = { x: e.clientX, y: e.clientY, w: win.width, h: win.height };
      this._resize = { win, start, id: e.pointerId };
      try { win.resizeHandle.setPointerCapture(e.pointerId); } catch (err) {}
    }

    _onMove(e) {
      if (this._drag) {
        const d = this._drag;
        if (d.id != null && e.pointerId != null && d.id !== e.pointerId) return;
        d.win.x = e.clientX - d.ox;
        d.win.y = e.clientY - d.oy;
        d.win.el.style.left = d.win.x + 'px';
        d.win.el.style.top = d.win.y + 'px';
      } else if (this._resize) {
        const r = this._resize;
        if (r.id != null && e.pointerId != null && r.id !== e.pointerId) return;
        const nw = Math.max(r.win.minWidth, r.start.w + (e.clientX - r.start.x));
        const nh = Math.max(r.win.minHeight, r.start.h + (e.clientY - r.start.y));
        r.win.width = nw; r.win.height = nh;
        r.win.el.style.width = nw + 'px'; r.win.el.style.height = nh + 'px';
        if (r.win.config.scalable && r.win._scaleActive) r.win._rebaseScale(nw, nh);
      }
    }

    _onUp(e) {
      if (this._drag) {
        const d = this._drag;
        this._drag = null;
        d.win.el.classList.remove(PREFIX + '-window--dragging');
        try { d.win.header.releasePointerCapture(d.id); } catch (err) {}
        this.root.bus.emit('window:moved', { id: d.win.id, x: d.win.x, y: d.win.y });
        if (d.win.config.onMove) safe(this.root, 'window.onMove', () => d.win.config.onMove(d.win, { x: d.win.x, y: d.win.y }));
      }
      if (this._resize) {
        const r = this._resize;
        this._resize = null;
        try { r.win.resizeHandle.releasePointerCapture(r.id); } catch (err) {}
        this.root.bus.emit('window:resized', { id: r.win.id, width: r.win.width, height: r.win.height, source: 'api' });
        if (r.win.config.onResize) safe(this.root, 'window.onResize', () => r.win.config.onResize(r.win, { width: r.win.width, height: r.win.height }));
      }
    }

    _zoomWheel(win, e) {
      if (win.config.zoomable === false) return;
      const rect = win.el.getBoundingClientRect();
      if (e.clientX - rect.left >= rect.width * (1 - ZOOM_DEAD_ZONE)) return;
      e.preventDefault(); e.stopPropagation();
      const dir = e.deltaY < 0 ? 1 : -1;
      if (win.config.scalable) Zoom.byScale(win, dir);
      else Zoom.bySize(win, dir * ZOOM_STEP);
    }

    _zoomSize(win, delta) { Zoom.bySize(win, delta); }
    _zoomScale(win, dir) { Zoom.byScale(win, dir); }
    _rebaseScale(win, w, h) { Zoom.rebase(win, w, h); }
    _resetScale(win) { Zoom.reset(win); }

    _cleanup() {
      document.removeEventListener(POINTER_MOVE, this._pm);
      document.removeEventListener(POINTER_UP, this._pu);
      document.removeEventListener(POINTER_CANCEL, this._pu);
      this._drag = null;
      this._resize = null;
      for (const w of this.getAll()) { try { w.destroy({ reason: 'rootDestroy' }); } catch (e) {} }
    }

    stats() { return { windows: this.root.registry.windows.size, z: this.z, created: this._created, placement: this.placement }; }
  }

  /* ============================================================
   * SECTION: DEFAULT_TYPES
   * ============================================================ */

  const DEFAULT_TYPES = [
    { name: TYPE_WINDOW, def: { defaults: merge(WINDOW_DEFAULTS, {}) } },
    {
      name: TYPE_VIDEO,
      def: {
        extend: TYPE_WINDOW,
        defaults: {
          width: 640, height: 360, scalable: false, restartable: true, video: true,
          onRestart: (win) => restartStream(win, win.config.url, win.config.format)
        },
        init: (win, cfg) => initVideo(win, cfg),
        destroy: (win) => destroyVideo(win)
      }
    },
    {
      name: TYPE_BUS,
      def: {
        extend: TYPE_WINDOW,
        defaults: { title: 'Bus Inspector', width: 520, height: 480, scalable: true }
      }
    }
  ];

  /* ============================================================
   * SECTION: REGISTRY
   * ============================================================ */

  class Registry {
    constructor(root) {
      this.windows = new Map();
      this.tabs = new Map();
      this.settings = {};
      this.messageBoxList = new MessageBoxList(root);
      this.windowTypes = new Map();
      this.headerButtons = [];
      this.systemButtons = [];
      this.settingsRegistry = [];
    }
  }

  /* ============================================================
   * SECTION: ROOT
   * ============================================================ */

  const _instances = new Set();

  class Root {
    constructor(host, opts) {
      this.id = nextId('root');
      this.opts = opts || {};
      this.host = host || document.body;
      this.theme = merge(THEME, this.opts.theme || {});
      this.schemas = new Map();
      this.zBase = this.opts.zBase != null ? this.opts.zBase : Z_BASE;
      this.zTop = this.opts.zTop != null ? this.opts.zTop : Z_TOP;
      this._destroyed = false;

      this.el = el('div', PREFIX + '-root');
      this.el.id = 'ojs-root-' + this.id;
      this.host.appendChild(this.el);
      applyTheme(this.el, this.theme);
      if (this.opts.applyStyles !== false) this._injectStyles();

this.bus = new EventBus(this);
this.bus.emit('bus:ready', { version: VERSION });
this.registry = new Registry(this);

      this.messageBox = new MessageBox(this, this.opts.messageBox);
      this._registerDefaults();
      this._registerDefaultTemplates();
      this.bus.setRouter(new MessageBoxRouter(this));

      this.busEvents = Array.from(new Set([...BUS_EVENTS, ...this.schemas.keys()]));

      this.windowManager = new WindowManager(this);
      this._rootSubs = [];
      this._rootSubs.push(this.bus.on('root:wipe', () => this.wipe(), null, { silent: true }));
      this.toasts = new ToastSystem(this, this.opts.toasts);
      this.settingsPanel = new SettingsPanel(this, this.opts.settings);
      this.systemBar = new SystemBar(this, this.opts.systemBar);
      this.busInspector = new BusInspector(this, this.opts.busInspector);
      this.logger = new Logger(this, this.opts.logger);

      _instances.add(this);
      this.bus.emit('root:init', { version: VERSION });
      this.bus.emit('root:ready', {});
      this.bus.emit('diagnostics:report', { roots: _instances.size });
    }

    wipe() {
      const keep = this.opts.wipeKeep || ((node) => KEEP_TAGS[node.tagName] || node === this.el || node.contains(this.el));
      const nodes = Array.from(document.body.children);
      for (const n of nodes) {
        if (keep(n)) continue;
        if (n.parentNode) n.parentNode.removeChild(n);
      }
      this.bus.emit('root:wiped', {});
    }

    _injectStyles() {
      if (typeof OVERLAY_CSS !== 'string' || !OVERLAY_CSS) {
        if (typeof console !== 'undefined' && console.warn) {
          console.warn('[ojs] applyStyles is on, but OVERLAY_CSS is empty. Include overlayjs.css or set OVERLAY_CSS.');
        }
        return;
      }
      if (document.getElementById('ojs-styles')) return;
      const style = el('style');
      style.id = 'ojs-styles';
      style.textContent = OVERLAY_CSS;
      document.head.appendChild(style);
    }

    _registerDefaults() {
      this._registerDefaultTypes();
      this._registerDefaultSettings();
      this._registerDefaultSystemButtons();
      this.bus.emit('root:defaultsReady', {});
    }

    _registerDefaultTypes() {
      const overrides = this.opts.windowTypes || {};
      const base = {};
      DEFAULT_TYPES.forEach(t => { base[t.name] = t.def; });
      const merged = merge(base, overrides);
      for (const name of Object.keys(merged)) this.registerWindowType(name, merged[name]);
    }

    _registerDefaultSettings() {
      const overrides = (this.opts.settings && this.opts.settings.defaults) || {};
      for (const s of DEFAULT_SETTINGS) {
        const key = s.scope + '.' + s.key;
        const def = has(overrides, key) ? overrides[key] : s.default;
        this.registerSetting(merge(s, { default: def }));
      }
    }

    _registerDefaultSystemButtons() {
      const overrides = (this.opts.systemBar && this.opts.systemBar.buttons) || [];
      const byId = new Map(overrides.map(b => [b.id, b]));
      for (const b of DEFAULT_SYSTEM_BUTTONS) {
        this.registerSystemButton(merge(b, byId.get(b.id) || {}));
      }
    }

    _registerDefaultTemplates() {
      const root = this;
      this.messageBox.defineTemplate('mbSystembarConfirm', (win, payload) => {
        const b = root.registry.systemButtons.find(x => x.id === (payload && payload.id));
        return {
          title: (b && b.title) || 'Confirm?',
          text: ((b && b.title) || '') + '?',
          icon: 'warning',
          buttons: 'ok-cancel',
          defaultButton: 'cancel',
          lock: 'parent',
          filter: 'blur(4px) grayscale(0.3)',
          alwaysOnTop: true
        };
      });
    }

    registerSchema(ev, fields, meta) {
      this.schemas.set(ev, typeof fields === 'function' ? fields : () => ({ fields }));
      if (meta && meta.level) SCHEMA_LEVELS.set(ev, meta.level);
      this.busEvents = Array.from(new Set([...BUS_EVENTS, ...this.schemas.keys()]));
      this.bus.emit('bus:eventsChanged', { events: this.busEvents.join(',') });
      return this;
    }

    registerWindowType(name, def) {
      if (!name || typeof name !== 'string') {
        this.bus.emit('error:windowType', { op: 'registerWindowType', detail: 'name required' });
        return this;
      }
      const parent = def && def.extend ? this.registry.windowTypes.get(def.extend) : null;
      const merged = parent ? merge(parent, def) : merge(def || {});
      merged.name = name;
      if (parent) {
        if (parent.init && def.init) {
          const pi = parent.init, di = def.init;
          merged.init = (win, cfg) => { pi(win, cfg); di(win, cfg); };
        } else if (parent.init) {
          merged.init = parent.init;
        }
        if (parent.destroy && def.destroy) {
          const pd = parent.destroy, dd = def.destroy;
          merged.destroy = (win) => { dd(win); pd(win); };
        } else if (parent.destroy) {
          merged.destroy = parent.destroy;
        }
        if (parent.messageBoxTemplates || def.messageBoxTemplates) {
          merged.messageBoxTemplates = merge(parent.messageBoxTemplates || {}, def.messageBoxTemplates || {});
        }
        if (parent.messageBoxHooks || def.messageBoxHooks) {
          merged.messageBoxHooks = (parent.messageBoxHooks || []).concat(def.messageBoxHooks || []);
        }
      }
      merged.defaults = merge(parent ? parent.defaults : {}, def && def.defaults || {});
      this.registry.windowTypes.set(name, merged);
      this.bus.emit('windowType:registered', { name });
      return this;
    }

    registerSetting(s) {
      if (!s || !s.scope || !s.key) {
        this.bus.emit('error:settings', { op: 'registerSetting', detail: 'scope/key required' });
        return this;
      }
      const entry = merge({ type: 'text', default: null, label: s.key, options: null }, s);
      this.registry.settingsRegistry.push(entry);
      const path = entry.scope + '.' + entry.key;
      if (!has(this.registry.settings, entry.scope)) this.registry.settings[entry.scope] = {};
      if (!has(this.registry.settings[entry.scope], entry.key)) {
        this.registry.settings[entry.scope][entry.key] = entry.default;
      }
      this.bus.emit('settings:registered', { scope: entry.scope, key: entry.key });
      return this;
    }

    registerHeaderButton(b) {
      if (!b || !b.id) { this.bus.emit('error:api', { op: 'registerHeaderButton', detail: 'id required' }); return this; }
      const entry = merge({ order: 50, visible: null, onClick: null, title: '', label: '' }, b);
      this.registry.headerButtons.push(entry);
      this.bus.emit('headerbtn:registered', { id: entry.id });
      return this;
    }

    registerSystemButton(b) {
      if (!b || !b.id) { this.bus.emit('error:api', { op: 'registerSystemButton', detail: 'id required' }); return this; }
      const entry = merge({ order: 50, visible: null, onClick: null, title: '', label: '', confirm: false }, b);
      this.registry.systemButtons.push(entry);
      this.bus.emit('sysbtn:registered', { id: entry.id });
      return this;
    }

    setSetting(scope, key, value, origin) {
      const reg = this.registry.settingsRegistry.find(x => x.scope === scope && x.key === key);
      if (!reg) {
        this.bus.emit('error:settings', { op: 'setSetting', detail: scope + '.' + key });
        return false;
      }
      if (!this.registry.settings[scope]) this.registry.settings[scope] = {};
      this.registry.settings[scope][key] = value;
      this.bus.emit('settings:changed', { scope, key, value, source: origin || 'api' });
      return true;
    }

    getSetting(scope, key) {
      const s = this.registry.settings[scope];
      return s ? s[key] : undefined;
    }

    exportLayout() {
      const windows = [];
      for (const w of this.registry.windows.values()) {
        if (w && typeof w.serialize === 'function') windows.push(w.serialize());
      }
      const declarations = this.registry.messageBoxList.list().map(d => ({
        event: d.event, typeName: d.typeName, winId: d.winId, name: d.name, value: d.value,
        mode: d.mode, once: d.once, enabled: d.enabled, priority: d.priority,
        eventMatch: d.eventMatch, valueMatch: d.valueMatch, origin: d.origin,
        callbackFunctionName: typeof d.callbackFunctionName === 'string' ? d.callbackFunctionName : null,
        allowMessageBoxEvents: d.allowMessageBoxEvents
      }));
      return JSON.stringify({ version: VERSION, windows, messageBoxList: declarations }, null, 2);
    }

    importLayout(json) {
      let data;
      try { data = typeof json === 'string' ? JSON.parse(json) : json; }
      catch (e) { this.bus.emit('error:api', { op: 'importLayout', error: e }); return false; }
      if (!data || typeof data !== 'object') return false;
      (data.windows || []).forEach(cfg => {
        if (cfg && cfg.type) safe(this, 'importLayout.window', () => this.windowManager.create(cfg.type, cfg));
      });
      (data.messageBoxList || []).forEach(d => {
        if (!d || !d.event) return;
        if (d.callbackFunctionName && !this.messageBox._templates.has(d.callbackFunctionName)) {
          this.bus.emit('messagebox:importWarn', { event: d.event, callbackFunctionName: d.callbackFunctionName });
        }
        safe(this, 'importLayout.record', () => this.registry.messageBoxList.add(d));
      });
      this.bus.emit('layout:imported', { windows: (data.windows || []).length });
      return true;
    }

    setTheme(partial) {
      this.theme = merge(this.theme, partial || {});
      applyTheme(this.el, this.theme);
      if (this.messageBox && this.messageBox.setTheme) this.messageBox.setTheme(partial || {});
      this.bus.emit('theme:changed', { partial: Object.keys(partial || {}).join(',') });
      return this;
    }

    createTabs(host, cfg) { return new Tabs(this, host, cfg); }

    destroy() {
      if (this._destroyed) return false;
      this._destroyed = true;
      this.bus.emit('root:destroy', { id: this.id });
      if (this.logger) safe(this, 'root.destroy.logger', () => this.logger.destroy());
      if (this.busInspector) safe(this, 'root.destroy.busInspector', () => this.busInspector.destroy());
      if (this.systemBar) safe(this, 'root.destroy.systemBar', () => this.systemBar.destroy());
      if (this.settingsPanel) safe(this, 'root.destroy.settingsPanel', () => this.settingsPanel.destroy());
      if (this.toasts) safe(this, 'root.destroy.toasts', () => this.toasts.destroy());
      if (this.windowManager) safe(this, 'root.destroy.windowManager', () => this.windowManager.destroy());
      this.bus.setRouter(null);
      if (this.messageBox) safe(this, 'root.destroy.messageBox', () => this.messageBox.destroy());
this._rootSubs.forEach(u => u());
      if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
      _instances.delete(this);
      this.bus.emit('root:destroyed', { id: this.id });
      return true;
    }

    stats() {
      return {
        id: this.id,
        windows: this.registry.windows.size,
        tabs: this.registry.tabs.size,
        settings: this.registry.settingsRegistry.length,
        messageBoxList: this.registry.messageBoxList.stats(),
        theme: merge(this.theme),
        bus: this.bus.stats()
      };
    }
  }

  /* ============================================================
   * SECTION: PUBLIC API
   * ============================================================ */

  const init = (host, opts) => {
    const target = host || document.body;
    const root = new Root(target, opts || {});
    if (opts && opts.expose === false) return root;
    const name = (opts && opts.expose) || 'overlayjs';
    if (typeof window !== 'undefined') {
      try { window[name] = root; } catch (e) {}
    }
    return root;
  };

  const getRoots = () => Array.from(_instances);
  const getRoot = (id) => id ? (Array.from(_instances).find(r => r.id === id) || null) : (Array.from(_instances)[0] || null);

  const diagnostics = () => ({
    version: VERSION,
    roots: getRoots().map(r => safe(r, 'diagnostics', () => r.stats()) || { id: r.id, error: true })
  });

  const api = {
    version: VERSION,
    busEvents: BUS_EVENTS,
    defaultMsgEvent: DEFAULT_MSG_EVENT,
    registerSchema,
    createField,
    applyTheme,
    THEME,
    init,
    getRoot,
    getRoots,
    diagnostics,
    Root,
    EventBus,
    MessageBoxList,
    MessageBoxRouter,
    Subsystem,
startStream,
    destroyVideo,
    restartStream,
    detectFormat,
    cdnFor
  };

  return api;
});