(function (global, factory) {
  if (typeof module === 'object' && typeof module.exports === 'object') module.exports = factory();
  else if (typeof define === 'function' && define.amd) define([], factory);
  else global.OverlayJS = factory();
}
)(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var VERSION = '1.7.0';
  var PREFIX = 'ojs';
  var CDN = {
    flv: 'https://cdn.jsdelivr.net/npm/flv.js@latest/dist/flv.min.js',     hls: 'https://cdn.jsdelivr.net/npm/hls.js@latest/dist/hls.min.js',     mpegts: 'https://cdn.jsdelivr.net/npm/mpegts.js@latest/dist/mpegts.min.js'
  }
  ;
  var BORDER = 2;
  var SCALE_NUM = 26, SCALE_DEN = 25;
  var SCALE_FACTOR = SCALE_NUM / SCALE_DEN;
  var SCALE_MIN = 0.25, SCALE_MAX = 5.0;
  var ZOOM_STEP = 40;
  var ZOOM_DEAD_ZONE_RIGHT = 0.15;
  var Z_BASE = 1000, CASCADE_STEP = 32;
  var KEEP_TAGS = {
    SCRIPT: 1, STYLE: 1, LINK: 1, META: 1
  }
  ;
  var BUS_EVENTS = [   'window:created','window:closed','window:focused','window:moved','window:resized','window:scaled','window:restarted',   'window:close','window:focus','window:restart',   'window:setDraggable','window:setZoomable','window:setResizable','window:setClosable','window:setScalable',   'windows:closeAll','windows:destroyAll','windows:setAll',   'tab:created','tab:closed','tab:changed','tabs:closeAll',   'settings:changed','settings:opened','settings:closed',   'toast:show','systembar:action','headerbtn:registered','sysbtn:registered',   'root:wipe','root:destroy'   ];
  var EVENT_RESOLVERS = {
    'window:set': function (root, key) {
      var list = root.windowManager.getAll();
      return {
        fields: [         {
          key: 'id', type: 'select', options: ['*'].concat(list.map(function (w) {
            return w.id;
          }
          )), value: list[0] ? list[0].id : '*'
        }
        ,         {
          key: 'value', type: 'boolean', value: list[0] ? !!list[0].config[key] : true, currentFor: 'id', currentFn: function (id) {
            var w = id === '*' ? null : root.windowManager.get(id);
            return w ? !!w.config[key] : true;
          }
        }
        ]
      }
      ;
    }
    ,     'window:close': function (root) {
      return {
        fields: [{
          key: 'id', type: 'select', options: root.windowManager.getAll().map(function (w) {
            return w.id;
          }
          ), value: (root.windowManager.getAll()[0] || {
          }
          ).id || ''
        }
        ]
      }
      ;
    }
    ,     'window:focus': function (root) {
      return {
        fields: [{
          key: 'id', type: 'select', options: root.windowManager.getAll().map(function (w) {
            return w.id;
          }
          ), value: (root.windowManager.getAll()[0] || {
          }
          ).id || ''
        }
        ]
      }
      ;
    }
    ,     'window:restart': function (root) {
      return {
        fields: [{
          key: 'id', type: 'select', options: root.windowManager.getAll().map(function (w) {
            return w.id;
          }
          ), value: (root.windowManager.getAll()[0] || {
          }
          ).id || ''
        }
        ]
      }
      ;
    }
    ,     'window:': function (root) {
      return {
        fields: [{
          key: 'id', type: 'select', options: root.windowManager.getAll().map(function (w) {
            return w.id;
          }
          ), value: (root.windowManager.getAll()[0] || {
          }
          ).id || ''
        }
        ]
      }
      ;
    }
    ,     'windows:setAll': function () {
      return {
        fields: [{
          key: 'value', type: 'boolean', value: true
        }
        ]
      }
      ;
    }
    ,     'windows:': function () {
      return {
        noParams: true
      }
      ;
    }
    ,     'tab:changed': function (root) {
      var ids = [];
      root.registry.tabs.forEach(function (t) {
        t.tabs.forEach(function (x) {
          ids.push(x.id);
        }
        );
      }
      );
      return {
        fields: [{
          key: 'id', type: 'select', options: ids, value: ids[0] || ''
        }
        ]
      }
      ;
    }
    ,     'tab:': function (root) {
      var ids = [];
      root.registry.tabs.forEach(function (t) {
        ids.push(t.id);
      }
      );
      return {
        fields: [{
          key: 'id', type: 'select', options: ids, value: ids[0] || ''
        }
        ]
      }
      ;
    }
    ,     'tabs:': function () {
      return {
        noParams: true
      }
      ;
    }
    ,     'settings:changed': function (root) {
      var scopes = {
      }
      ;
      root.settingsRegistry.forEach(function (s) {
        scopes[s.scope] = 1;
      }
      );
      return {
        fields: [{
          key: 'scope', type: 'select', options: Object.keys(scopes), value: Object.keys(scopes)[0] || ''
        }
        , {
          key: 'key', type: 'text', value: ''
        }
        , {
          key: 'value', type: 'text', value: ''
        }
        ]
      }
      ;
    }
    ,     'settings:': function () {
      return {
        noParams: true
      }
      ;
    }
    ,     'toast:show': function () {
      return {
        fields: [{
          key: 'text', type: 'text', value: 'hello'
        }
        , {
          key: 'type', type: 'select', options: ['info', 'success', 'error'], value: 'info'
        }
        , {
          key: 'duration', type: 'number', value: 3000
        }
        ]
      }
      ;
    }
    ,     'systembar:action': function (root) {
      return {
        fields: [{
          key: 'id', type: 'select', options: root.systemButtons.map(function (b) {
            return b.id;
          }
          ), value: (root.systemButtons[0] || {
          }
          ).id || ''
        }
        ]
      }
      ;
    }
    ,     'headerbtn:registered': function () {
      return {
        fields: [{
          key: 'id', type: 'text', value: 'demo'
        }
        , {
          key: 'label', type: 'text', value: '★'
        }
        , {
          key: 'title', type: 'text', value: 'Demo'
        }
        ]
      }
      ;
    }
    ,     'sysbtn:registered': function () {
      return {
        fields: [{
          key: 'id', type: 'text', value: 'demo'
        }
        , {
          key: 'label', type: 'text', value: '★'
        }
        , {
          key: 'title', type: 'text', value: 'Demo'
        }
        ]
      }
      ;
    }
    ,     'root:': function () {
      return {
        noParams: true
      }
      ;
    }
  }
  ;
  var scriptCache = {
  }
  , uid = 0;
  var nextId = function (p) {
    return p + '-' + (++uid).toString(36);
  }
  ;
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function on(node, type, fn, opts) {
    node.addEventListener(type, fn, opts || false);
    return function () {
      node.removeEventListener(type, fn, opts || false);
    }
    ;
  }
  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function merge(a, b) {
    var r = {
    }
    , k;
    for (k in a) if (a.hasOwnProperty(k)) r[k] = a[k];
    for (k in b) if (b.hasOwnProperty(k)) r[k] = b[k];
    return r;
  }
  function loadScript(url) {
    if (scriptCache[url]) return scriptCache[url];
    scriptCache[url] = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = url;
      s.async = true;
      s.onload = function () {
        res();
      }
      ;
      s.onerror = function () {
        delete scriptCache[url];
        rej(new Error('load fail ' + url));
      }
      ;
      document.head.appendChild(s);
    }
    );
    return scriptCache[url];
  }
  function resolveSchema(root, ev) {
    var best = null, p;
    for (p in EVENT_RESOLVERS) if (EVENT_RESOLVERS.hasOwnProperty(p) && ev.indexOf(p) === 0 && (!best || p.length > best.p.length)) best = {
      p: p, fn: EVENT_RESOLVERS[p]
    }
    ;
    if (!best) return {
      noParams: true
    }
    ;
    var key = ev.slice(best.p.length);
    key = key.charAt(0).toLowerCase() + key.slice(1);
    return best.fn(root, key);
  }
  function EventBus() {
    this._map = {
    }
    ;
    this._log = [];
    this._logCap = 5000;
    this._logListeners = [];
  }
  EventBus.prototype.on = function (ev, fn, ctx) {
    var self = this;
    (this._map[ev] || (this._map[ev] = [])).push({
      fn: fn, ctx: ctx
    }
    );
    return function () {
      self.off(ev, fn);
    }
    ;
  }
  ;
  EventBus.prototype.off = function (ev, fn) {
    var list = this._map[ev];
    if (!list) return;
    for (var i = list.length - 1;
    i >= 0;
    i--) if (list[i].fn === fn) list.splice(i, 1);
  }
  ;
  EventBus.prototype.emit = function (ev, payload) {
    var entry = {
      ev: ev, payload: payload, ts: Date.now(), subs: (this._map[ev] || []).length
    }
    ;
    this._log.push(entry);
    if (this._log.length > this._logCap) this._log.shift();
    var i;
    for (i = 0;
    i < this._logListeners.length;
    i++) {
      try {
        this._logListeners[i](entry);
      }
      catch (e) {
      }
    }
    var list = (this._map[ev] || []).slice();
    for (i = 0;
    i < list.length;
    i++) {
      try {
        list[i].fn.call(list[i].ctx || null, payload, ev);
      }
      catch (e) {
      }
    }
  }
  ;
  EventBus.prototype.getLog = function () {
    return this._log.slice();
  }
  ;
  EventBus.prototype.onLog = function (fn) {
    var self = this;
    this._logListeners.push(fn);
    return function () {
      var i = self._logListeners.indexOf(fn);
      if (i >= 0) self._logListeners.splice(i, 1);
    }
    ;
  }
  ;
  EventBus.prototype.listEvents = function () {
    var out = [], k;
    for (k in this._map) if (this._map.hasOwnProperty(k)) out.push({
      ev: k, subs: this._map[k].length
    }
    );
    return out;
  }
  ;
  function Root(container, opts) {
    opts = opts || {
    }
    ;
    this.opts = opts;
    this.el = container;
    this.el.classList.add(PREFIX + '-root');
    this.el._ojsRoot = this;
    Root._instances.add(this);
    this.bus = new EventBus();
    this.registry = {
      windows: new Map(), tabs: new Map(), settings: {
      }
    }
    ;
    this.headerButtons = [];
    this.systemButtons = [];
    this.windowTypes = {
    }
    ;
    this.settingsRegistry = [];
    this.settingsPanel = null;
    this.systemBar = null;
    this.toasts = null;
    this.windowManager = null;
    this.busInspector = null;
    this._applyStyles(opts.applyStyles !== false);
    this._registerDefaults();
    this.windowManager = new WindowManager(this);
    this.toasts = new ToastSystem(this, opts.toasts);
    this.settingsPanel = new SettingsPanel(this, opts.settings);
    this.systemBar = new SystemBar(this, opts.systemBar);
    this.busInspector = new BusInspector(this);
    this._wireToastBus();
  }
  Root._instances = new Set();
  Root.prototype._wireToastBus = function () {
    var self = this;
    this.bus.on('toast:show', function (p) {
      if (!p) return;
      if (self._toastFromBus) return;
      self._toastFromBus = true;
      try {
        self.toasts.show({
          text: p.text != null ? String(p.text) : '',           type: p.type || 'info',           duration: p.duration != null ? p.duration : self.getSetting('toast', 'duration')
        }
        );
      }
      finally {
        self._toastFromBus = false;
      }
    }
    );
  }
  ;
  Root.prototype._applyStyles = function (inject) {
    if (!inject) return;
    if (document.getElementById(PREFIX + '-style')) return;
    var s = el('style');
    s.id = PREFIX + '-style';
    s.textContent = OVERLAY_CSS;
    document.head.appendChild(s);
  }
  ;
  Root.prototype._registerDefaults = function () {
    var self = this;
    this.registerWindowType('window', {
      defaults: {
      }
      , init: null, destroy: null
    }
    );
    this.registerWindowType('video', {
      extend: 'window',       defaults: {
        restartable: true, video: true, scalable: true
      }
      ,       init: function (win, cfg) {
        initVideo(win, cfg);
      }
      ,       destroy: function (win) {
        destroyVideo(win);
      }
    }
    );
    this.registerWindowType('bus', {
      extend: 'window',       defaults: {
        title: 'Bus Inspector', width: 520, height: 560, resizable: true, draggable: true, zoomable: true, scalable: true, closable: true
      }
      ,       init: null, destroy: null
    }
    );
    this.registerHeaderButton({
      id: 'restart', label: '↻', title: 'Restart', order: 10, visible: function (w) {
        return !!w.config.restartable;
      }
      , onClick: function (w) {
        w.restart();
      }
    }
    );
    this.registerHeaderButton({
      id: 'close', label: '✕', title: 'Close', order: 100, visible: function (w) {
        return w.config.closable !== false;
      }
      , onClick: function (w) {
        w.close();
      }
    }
    );
    this.registerSystemButton({
      id: 'addHlsPlayer', label: 'HLS', title: 'Add HLS player', order: 25, onClick: function () {
        self.windowManager.create('window', {
          title: 'HLS player', width: 480, height: 320,           element: (function () {
            var wrap = el('div', PREFIX + '-emptyvideo');
            var row = el('div', PREFIX + '-emptyvideo__row');
            var input = el('input', PREFIX + '-emptyvideo__input');
            input.type = 'text';
            input.placeholder = 'https://.../stream.m3u8';
            var openBtn = el('button', PREFIX + '-window__btn', 'Open');
            var videoWrap = el('div', PREFIX + '-emptyvideo__stage');
            var video = el('video', PREFIX + '-window__video');
            video.controls = true;
            video.autoplay = true;
            video.muted = true;
            videoWrap.appendChild(video);
            row.appendChild(input);
            row.appendChild(openBtn);
            wrap.appendChild(row);
            wrap.appendChild(videoWrap);
            var start = function (url) {
              if (!url) return;
              loadScript(CDN.hls).then(function () {
                if (!window.Hls || !Hls.isSupported()) {
                  video.src = url;
                  video.play().catch(function () {
                  }
                  );
                  return;
                }
                try {
                  if (video._player && video._player.destroy) video._player.destroy();
                }
                catch (e) {
                }
                var hls = new Hls();
                hls.loadSource(url);
                hls.attachMedia(video);
                video._player = hls;
                video._ptype = 'hls';
                video.play().catch(function () {
                }
                );
              }
              );
            }
            ;
            on(openBtn, 'click', function () {
              start(input.value.trim());
            }
            );
            on(input, 'keydown', function (e) {
              if (e.key === 'Enter') start(input.value.trim());
            }
            );
            return wrap;
          }
          )()
        }
        );
      }
    }
    );
    this.registerSystemButton({
      id: 'addMpegtsPlayer', label: 'TS', title: 'Add MPEGTS player', order: 26, onClick: function () {
        self.windowManager.create('window', {
          title: 'MPEGTS player', width: 480, height: 320,           element: (function () {
            var wrap = el('div', PREFIX + '-emptyvideo');
            var row = el('div', PREFIX + '-emptyvideo__row');
            var input = el('input', PREFIX + '-emptyvideo__input');
            input.type = 'text';
            input.placeholder = 'https://.../stream.ts';
            var openBtn = el('button', PREFIX + '-window__btn', 'Open');
            var videoWrap = el('div', PREFIX + '-emptyvideo__stage');
            var video = el('video', PREFIX + '-window__video');
            video.controls = true;
            video.autoplay = true;
            video.muted = true;
            videoWrap.appendChild(video);
            row.appendChild(input);
            row.appendChild(openBtn);
            wrap.appendChild(row);
            wrap.appendChild(videoWrap);
            var start = function (url) {
              if (!url) return;
              loadScript(CDN.mpegts).then(function () {
                if (!window.mpegts || !mpegts.isSupported()) return;
                try {
                  if (video._player && video._player.destroy) video._player.destroy();
                }
                catch (e) {
                }
                var p = mpegts.createPlayer({
                  type: 'flv', url: url, cors: true, isLive: true
                }
                );
                p.attachMediaElement(video);
                p.load();
                p.play();
                video._player = p;
                video._ptype = 'mpegts';
              }
              );
            }
            ;
            on(openBtn, 'click', function () {
              start(input.value.trim());
            }
            );
            on(input, 'keydown', function (e) {
              if (e.key === 'Enter') start(input.value.trim());
            }
            );
            return wrap;
          }
          )()
        }
        );
      }
    }
    );
    this.registerSystemButton({
      id: 'addFlvPlayer', label: 'FLV', title: 'Add FLV player', order: 27, onClick: function () {
        self.windowManager.create('window', {
          title: 'FLV player', width: 480, height: 320,           element: (function () {
            var wrap = el('div', PREFIX + '-emptyvideo');
            var row = el('div', PREFIX + '-emptyvideo__row');
            var input = el('input', PREFIX + '-emptyvideo__input');
            input.type = 'text';
            input.placeholder = 'https://.../stream.flv';
            var openBtn = el('button', PREFIX + '-window__btn', 'Open');
            var videoWrap = el('div', PREFIX + '-emptyvideo__stage');
            var video = el('video', PREFIX + '-window__video');
            video.controls = true;
            video.autoplay = true;
            video.muted = true;
            videoWrap.appendChild(video);
            row.appendChild(input);
            row.appendChild(openBtn);
            wrap.appendChild(row);
            wrap.appendChild(videoWrap);
            var start = function (url) {
              if (!url) return;
              loadScript(CDN.flv).then(function () {
                if (!window.flvjs || !flvjs.isSupported()) return;
                try {
                  if (video._player && video._player.destroy) video._player.destroy();
                }
                catch (e) {
                }
                var p = flvjs.createPlayer({
                  type: 'flv', url: url, cors: true, isLive: true
                }
                );
                p.attachMediaElement(video);
                p.load();
                p.play();
                video._player = p;
                video._ptype = 'flv';
              }
              );
            }
            ;
            on(openBtn, 'click', function () {
              start(input.value.trim());
            }
            );
            on(input, 'keydown', function (e) {
              if (e.key === 'Enter') start(input.value.trim());
            }
            );
            return wrap;
          }
          )()
        }
        );
      }
    }
    );
    this.registerSystemButton({
      id: 'bus', label: '⇄', title: 'Bus inspector', order: 5, onClick: function () {
        self.busInspector.toggle();
      }
    }
    );
    this.registerSystemButton({
      id: 'settings', label: '⚙', title: 'Settings', order: 10, onClick: function () {
        self.settingsPanel.toggle();
      }
    }
    );
    this.registerSystemButton({
      id: 'closeAll', label: '✕', title: 'Close all windows', order: 20, onClick: function () {
        self.bus.emit('windows:closeAll');
      }
    }
    );
    this.registerSystemButton({
      id: 'addWindow', label: '▢', title: 'Add window', order: 21, onClick: function () {
        self.windowManager.create('window', {
          title: 'Window', html: '<div style="padding:16px;font-family:var(--ojs-font)"><h3 style="margin:0 0 8px;color:#4ec9b0">Empty window</h3><p>Произвольное содержимое</p></div>', width: 360, height: 220
        }
        );
      }
    }
    );
    this.registerSystemButton({
      id: 'addVideo', label: '▶', title: 'Add video player (video1.mp4)', order: 22, onClick: function () {
        self.windowManager.createVideo({
          title: 'video1.mp4', url: 'video1.mp4', format: 'mp4', width: 480, height: 300
        }
        );
      }
    }
    );
    this.registerSystemButton({
      id: 'addVideoPlaylist', label: '☰', title: 'Add video player (playlist1.m3u)', order: 23, onClick: function () {
        self.windowManager.createVideo({
          title: 'playlist1.m3u', url: 'playlist1.m3u', format: 'hls', width: 480, height: 300
        }
        );
      }
    }
    );
    this.registerSystemButton({
      id: 'addEmptyVideo', label: '🎬', title: 'Add empty video player', order: 24, onClick: function () {
        self.windowManager.create('window', {
          title: 'Empty video player', width: 520, height: 360,           init: null, html: '', className: 'ojs-window--empty-video',           element: (function () {
            var wrap = el('div', PREFIX + '-emptyvideo');
            var row = el('div', PREFIX + '-emptyvideo__row');
            var input = el('input', PREFIX + '-emptyvideo__input');
            input.type = 'text';
            input.placeholder = 'http(s)://... or file.mp4/.m3u8/.flv';
            var openBtn = el('button', PREFIX + '-window__btn', 'Open');
            var videoWrap = el('div', PREFIX + '-emptyvideo__stage');
            var video = el('video', PREFIX + '-window__video');
            video.controls = true;
            video.autoplay = true;
            video.muted = true;
            videoWrap.appendChild(video);
            row.appendChild(input);
            row.appendChild(openBtn);
            wrap.appendChild(row);
            wrap.appendChild(videoWrap);
            var start = function (url) {
              if (!url) return;
              var lower = url.toLowerCase();
              var fmt = lower.indexOf('.m3u8') >= 0 ? 'hls' : lower.indexOf('.flv') >= 0 ? 'flv' : 'mp4';
              if (fmt === 'mp4') {
                try {
                  if (video._player && video._player.destroy) video._player.destroy();
                }
                catch (e) {
                }
                video._player = null;
                video._ptype = 'mp4';
                video.src = url;
                video.play().catch(function () {
                }
                );
              }
              else if (fmt === 'hls') {
                loadScript(CDN.hls).then(function () {
                  if (!window.Hls || !Hls.isSupported()) {
                    video.src = url;
                    video.play().catch(function () {
                    }
                    );
                    return;
                  }
                  try {
                    if (video._player && video._player.destroy) video._player.destroy();
                  }
                  catch (e) {
                  }
                  var hls = new Hls();
                  hls.loadSource(url);
                  hls.attachMedia(video);
                  video._player = hls;
                  video._ptype = 'hls';
                  video.play().catch(function () {
                  }
                  );
                }
                );
              }
              else {
                loadScript(CDN.flv).then(function () {
                  if (!window.flvjs || !flvjs.isSupported()) return;
                  try {
                    if (video._player && video._player.destroy) video._player.destroy();
                  }
                  catch (e) {
                  }
                  var p = flvjs.createPlayer({
                    type: 'flv', url: url, cors: true, isLive: true
                  }
                  );
                  p.attachMediaElement(video);
                  p.load();
                  p.play();
                  video._player = p;
                  video._ptype = 'flv';
                }
                );
              }
            }
            ;
            on(openBtn, 'click', function () {
              start(input.value.trim());
            }
            );
            on(input, 'keydown', function (e) {
              if (e.key === 'Enter') start(input.value.trim());
            }
            );
            wrap._start = start;
            return wrap;
          }
          )()
        }
        );
      }
    }
    );
    this.registerSystemButton({
      id: 'export', label: '⤓', title: 'Export layout', order: 30, onClick: function () {
        self.exportLayout();
      }
    }
    );
    this.registerSystemButton({
      id: 'wipe', label: '⌫', title: 'Wipe body', order: 40, confirm: true, onClick: function () {
        self.wipe();
      }
    }
    );
    this.registerSystemButton({
      id: 'close', label: '⏻', title: 'Destroy interface', order: 50, confirm: true, onClick: function () {
        OverlayJS.destroy(self);
      }
    }
    );
    this.registerSetting({
      scope: 'manager', key: 'placement', type: 'select', options: ['random', 'cascade', 'fixed'], default: 'cascade', label: 'Window placement'
    }
    );
    this.registerSetting({
      scope: 'manager', key: 'maxWindows', type: 'number', default: 20, label: 'Max windows'
    }
    );
    this.registerSetting({
      scope: 'window', key: 'draggable', type: 'boolean', default: true, label: 'Draggable'
    }
    );
    this.registerSetting({
      scope: 'window', key: 'zoomable', type: 'boolean', default: true, label: 'Zoomable'
    }
    );
    this.registerSetting({
      scope: 'window', key: 'scalable', type: 'boolean', default: true, label: 'Scalable'
    }
    );
    this.registerSetting({
      scope: 'window', key: 'resizable', type: 'boolean', default: true, label: 'Resizable'
    }
    );
    this.registerSetting({
      scope: 'window', key: 'closable', type: 'boolean', default: true, label: 'Closable'
    }
    );
    this.registerSetting({
      scope: 'video', key: 'muted', type: 'boolean', default: true, label: 'Video muted'
    }
    );
    this.registerSetting({
      scope: 'toast', key: 'width', type: 'number', default: 320, label: 'Toast max width (px)'
    }
    );
    this.registerSetting({
      scope: 'toast', key: 'height', type: 'number', default: 0, label: 'Toast min height (0=auto)'
    }
    );
    this.registerSetting({
      scope: 'toast', key: 'duration', type: 'number', default: 3000, label: 'Toast duration (ms)'
    }
    );
  }
  ;
  Root.prototype.registerHeaderButton = function (btn) {
    for (var i = 0;
    i < this.headerButtons.length;
    i++) if (this.headerButtons[i].id === btn.id) {
      this.headerButtons[i] = btn;
      this.bus.emit('headerbtn:registered', btn);
      return;
    }
    this.headerButtons.push(btn);
    this.bus.emit('headerbtn:registered', btn);
  }
  ;
  Root.prototype.registerSystemButton = function (btn) {
    for (var i = 0;
    i < this.systemButtons.length;
    i++) if (this.systemButtons[i].id === btn.id) {
      this.systemButtons[i] = btn;
      this.bus.emit('sysbtn:registered', btn);
      if (this.systemBar) this.systemBar.refresh();
      return;
    }
    this.systemButtons.push(btn);
    this.bus.emit('sysbtn:registered', btn);
    if (this.systemBar) this.systemBar.refresh();
  }
  ;
  Root.prototype.registerWindowType = function (name, def) {
    this.windowTypes[name] = def;
  }
  ;
  Root.prototype.registerSetting = function (s) {
    for (var i = 0;
    i < this.settingsRegistry.length;
    i++) if (this.settingsRegistry[i].scope === s.scope && this.settingsRegistry[i].key === s.key) {
      this.settingsRegistry[i] = s;
      if (this.settingsPanel) this.settingsPanel.render();
      return;
    }
    this.settingsRegistry.push(s);
    if (this.registry.settings[s.scope] == null) this.registry.settings[s.scope] = {
    }
    ;
    if (this.registry.settings[s.scope][s.key] == null) this.registry.settings[s.scope][s.key] = s.default;
    if (this.settingsPanel) this.settingsPanel.render();
  }
  ;
  Root.prototype.getSetting = function (scope, key) {
    return this.registry.settings[scope] ? this.registry.settings[scope][key] : undefined;
  }
  ;
  Root.prototype.setSetting = function (scope, key, value) {
    if (!this.registry.settings[scope]) this.registry.settings[scope] = {
    }
    ;
    this.registry.settings[scope][key] = value;
    this.bus.emit('settings:changed', {
      scope: scope, key: key, value: value
    }
    );
  }
  ;
  Root.prototype.createTabs = function (container, cfg) {
    var t = new Tabs(this, container, cfg);
    this.registry.tabs.set(t.id, t);
    this.bus.emit('tab:created', {
      id: t.id
    }
    );
    return t;
  }
  ;
  Root.prototype.exportLayout = function () {
    var out = {
      version: VERSION, ts: Date.now(), windows: []
    }
    ;
    this.registry.windows.forEach(function (w) {
      out.windows.push({
        id: w.id, type: w.type, title: w.config.title, x: w.x, y: w.y, width: w.width, height: w.height, url: w.config.url, format: w.config.format, events: w.config.events
      }
      );
    }
    );
    var blob = new Blob([JSON.stringify(out, null, 2)], {
      type: 'application/json'
    }
    );
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'overlayjs-export-' + Date.now() + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }
    , 0);
  }
  ;
  Root.prototype.wipe = function () {
    if (this.opts.confirmWipe !== false && !window.confirm('Remove all body content except overlay root?')) return;
    this.bus.emit('root:wipe', null);
    this.bus.emit('windows:destroyAll', null);
    this.bus.emit('tabs:closeAll', null);
    var keep = this.el;
    var kids = Array.prototype.slice.call(document.body.children);
    for (var i = 0;
    i < kids.length;
    i++) {
      var n = kids[i];
      if (n === keep || n.contains(keep) || KEEP_TAGS[n.tagName]) continue;
      n.remove();
    }
    if (this.toasts) this.toasts.show({
      text: 'Body wiped', type: 'success'
    }
    );
  }
  ;
  Root.prototype.destroy = function () {
    this.bus.emit('root:destroy', null);
    if (this.busInspector) this.busInspector.destroy();
    if (this.settingsPanel) this.settingsPanel.destroy();
    if (this.systemBar) this.systemBar.destroy();
    if (this.toasts) this.toasts.destroy();
    if (this.windowManager) this.windowManager.destroy();
    this.registry.tabs.forEach(function (t) {
      t.destroy();
    }
    );
    this.registry.tabs.clear();
    this.registry.windows.clear();
    if (this.el) {
      this.el._ojsRoot = null;
      if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
      this.el.classList.remove(PREFIX + '-root');
    }
    Root._instances.delete(this);
  }
  ;
  function WindowManager(root) {
    this.root = root;
    this.z = Z_BASE;
    this.cascade = 0;
    this._drag = null;
    this._resize = null;
    this._unsubs = [];
    var self = this;
    this._mm = function (e) {
      self._onMove(e);
    }
    ;
    this._mu = function () {
      self._onUp();
    }
    ;
    this._ss = function (e) {
      if (self._drag || self._resize) e.preventDefault();
    }
    ;
    document.addEventListener('mousemove', this._mm);
    document.addEventListener('mouseup', this._mu);
    document.addEventListener('selectstart', this._ss);
    this._unsubs.push(root.bus.on('windows:closeAll', function () {
      self.closeAll();
    }
    ));
    this._unsubs.push(root.bus.on('windows:destroyAll', function () {
      self.destroyAll();
    }
    ));
    this._unsubs.push(root.bus.on('window:setDraggable', function (p) {
      self._applyFlag(p, 'draggable');
    }
    ));
    this._unsubs.push(root.bus.on('window:setZoomable', function (p) {
      self._applyFlag(p, 'zoomable');
    }
    ));
    this._unsubs.push(root.bus.on('window:setScalable', function (p) {
      self._applyFlag(p, 'scalable');
    }
    ));
    this._unsubs.push(root.bus.on('window:setResizable', function (p) {
      self._applyFlag(p, 'resizable');
    }
    ));
    this._unsubs.push(root.bus.on('window:setClosable', function (p) {
      self._applyFlag(p, 'closable');
    }
    ));
    this._unsubs.push(root.bus.on('window:close', function (p) {
      var w = self.root.registry.windows.get(p && p.id);
      if (w) w.close();
    }
    ));
    this._unsubs.push(root.bus.on('window:focus', function (p) {
      var w = self.root.registry.windows.get(p && p.id);
      if (w) self.bringToFront(w);
    }
    ));
    this._unsubs.push(root.bus.on('window:restart', function (p) {
      var w = self.root.registry.windows.get(p && p.id);
      if (w) w.restart();
    }
    ));
    this._unsubs.push(root.bus.on('windows:setAll', function (p) {
      var val = p && p.value !== false;
      root.registry.windows.forEach(function (w) {
        w.config.draggable = val;
        w.config.zoomable = val;
        w.config.resizable = val;
        w.config.closable = val;
        w.el.style.resize = val ? 'both' : 'none';
        if (w.resizeHandle) w.resizeHandle.style.display = val ? '' : 'none';
        w.refreshHeaderButtons();
      }
      );
    }
    ));
  }
  WindowManager.prototype._applyFlag = function (p, key) {
    p = p || {
    }
    ;
    var val = p.value !== false;
    var apply = function (w) {
      w.config[key] = val;
      if (key === 'resizable') {
        w.el.style.resize = val ? 'both' : 'none';
        if (w.resizeHandle) w.resizeHandle.style.display = val ? '' : 'none';
      }
      if (key === 'closable') w.refreshHeaderButtons();
    }
    ;
    if (p.id === '*') {
      this.root.registry.windows.forEach(apply);
      return;
    }
    var w = this.root.registry.windows.get(p.id);
    if (w) apply(w);
  }
  ;
  WindowManager.prototype._onMove = function (e) {
    if (this._resize) {
      var r = this._resize, w = r.win;
      var nw = Math.max(w.minWidth, r.w0 + (e.clientX - r.x0));
      var nh = Math.max(w.minHeight, r.h0 + (e.clientY - r.y0));
      w.resizeTo(Math.round(nw), Math.round(nh));
      return;
    }
    if (!this._drag) return;
    var d = this._drag, win = d.win, dx = e.clientX - d.x0, dy = e.clientY - d.y0;
    win.moveTo(Math.round(d.wx + dx), Math.round(d.wy + dy));
  }
  ;
  WindowManager.prototype._onUp = function () {
    if (this._resize) {
      this._resize = null;
      return;
    }
    if (!this._drag) return;
    var w = this._drag.win;
    this._drag = null;
    w.el.classList.remove(PREFIX + '-window--dragging');
    this.root.bus.emit('window:moved', {
      id: w.id, x: w.x, y: w.y
    }
    );
    if (w.config.onMove) try {
      w.config.onMove(w, {
        x: w.x, y: w.y
      }
      );
    }
    catch (e) {
    }
  }
  ;
  WindowManager.prototype.startDrag = function (win, e) {
    if (win.config.draggable === false) return;
    if (e.button !== undefined && e.button !== 0) return;
    this._drag = {
      win: win, x0: e.clientX, y0: e.clientY, wx: win.x, wy: win.y
    }
    ;
    win.el.classList.add(PREFIX + '-window--dragging');
    e.preventDefault();
  }
  ;
  WindowManager.prototype.startResize = function (win, e) {
    if (win.config.resizable === false) return;
    this._resize = {
      win: win, x0: e.clientX, y0: e.clientY, w0: win.width, h0: win.height
    }
    ;
    e.preventDefault();
    e.stopPropagation();
  }
  ;
  WindowManager.prototype.bringToFront = function (win) {
    win.el.style.zIndex = ++this.z;
    this.root.registry.windows.forEach(function (w) {
      if (w !== win) w.setActive(false);
    }
    );
    win.setActive(true);
    this.root.bus.emit('window:focused', {
      id: win.id
    }
    );
  }
  ;
  WindowManager.prototype._placement = function (w, h) {
    var mode = this.root.getSetting('manager', 'placement') || 'cascade';
    if (mode === 'random') return {
      x: Math.floor(Math.random() * Math.max(1, window.innerWidth - w - 40)) + 20, y: Math.floor(Math.random() * Math.max(1, window.innerHeight - h - 40)) + 40
    }
    ;
    if (mode === 'cascade') {
      var n = this.cascade++ % 10;
      return {
        x: 40 + n * CASCADE_STEP, y: 40 + n * CASCADE_STEP
      }
      ;
    }
    return {
      x: 40, y: 40
    }
    ;
  }
  ;
  WindowManager.prototype._enforce = function () {
    var max = parseInt(this.root.getSetting('manager', 'maxWindows'), 10) || 0;
    if (!max) return;
    var list = [];
    this.root.registry.windows.forEach(function (w) {
      list.push(w);
    }
    );
    while (list.length > max) {
      var oldest = list.shift();
      oldest.close();
    }
  }
  ;
  WindowManager.prototype.create = function (type, cfg) {
    cfg = cfg || {
    }
    ;
    var def = this.root.windowTypes[type] || this.root.windowTypes['window'];
    var merged = merge(def.defaults || {
    }
    , cfg);
    merged.draggable = merged.draggable != null ? merged.draggable : this.root.getSetting('window', 'draggable');
    merged.zoomable = merged.zoomable != null ? merged.zoomable : this.root.getSetting('window', 'zoomable');
    merged.scalable = merged.scalable != null ? merged.scalable : this.root.getSetting('window', 'scalable');
    merged.resizable = merged.resizable != null ? merged.resizable : this.root.getSetting('window', 'resizable');
    merged.closable = merged.closable != null ? merged.closable : this.root.getSetting('window', 'closable');
    var w = new Window(this.root, type, merged, def);
    this.root.registry.windows.set(w.id, w);
    this.root.el.appendChild(w.el);
    this.bringToFront(w);
    this.root.bus.emit('window:created', {
      id: w.id, type: type
    }
    );
    this._enforce();
    return w;
  }
  ;
  WindowManager.prototype.createVideo = function (cfg) {
    return this.create('video', cfg);
  }
  ;
  WindowManager.prototype.createVideoPlaylist = function (cfg) {
    return this.create('video', merge(cfg || {
    }
    , {
      playlist: true
    }
    ));
  }
  ;
  WindowManager.prototype.get = function (id) {
    return this.root.registry.windows.get(id);
  }
  ;
  WindowManager.prototype.getAll = function () {
    var a = [];
    this.root.registry.windows.forEach(function (w) {
      a.push(w);
    }
    );
    return a;
  }
  ;
  WindowManager.prototype.closeAll = function () {
    var a = this.getAll();
    for (var i = 0;
    i < a.length;
    i++) a[i].close();
  }
  ;
  WindowManager.prototype.destroyAll = function () {
    var a = this.getAll();
    for (var i = 0;
    i < a.length;
    i++) a[i].destroy();
  }
  ;
  WindowManager.prototype.destroy = function () {
    document.removeEventListener('mousemove', this._mm);
    document.removeEventListener('mouseup', this._mu);
    document.removeEventListener('selectstart', this._ss);
    for (var i = 0;
    i < this._unsubs.length;
    i++) this._unsubs[i]();
    this._unsubs = [];
  }
  ;
  function Window(root, type, config, def) {
    this.root = root;
    this.type = type;
    this.config = config;
    this.id = config.id || nextId('win');
    this.x = config.x != null ? config.x : 0;
    this.y = config.y != null ? config.y : 0;
    this.width = config.width || 480;
    this.height = config.height || 320;
    this.minWidth = config.minWidth || 160;
    this.minHeight = config.minHeight || 80;
    this._scale = 1;
    this._scaleBaseW = null;
    this._scaleBaseH = null;
    this._scaleHeaderH = null;
    this._scaleActive = false;
    this.active = false;
    this._build();
    if (config.x == null || config.y == null) {
      var p = root.windowManager._placement(this.width, this.height);
      if (config.x == null) this.x = p.x;
      if (config.y == null) this.y = p.y;
    }
    this.el.style.left = this.x + 'px';
    this.el.style.top = this.y + 'px';
    this.el.style.width = this.width + 'px';
    this.el.style.height = this.height + 'px';
    if (def && def.init) def.init(this, config);
  }
  Window.prototype._build = function () {
    var self = this, cfg = this.config;
    var cls = PREFIX + '-window';
    if (cfg.className) cls += ' ' + cfg.className;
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
    this.body.appendChild(this.contentEl);
    if (cfg.html != null) this.contentEl.innerHTML = cfg.html;
    if (cfg.element) this.contentEl.appendChild(cfg.element);
    this.el.appendChild(this.header);
    this.el.appendChild(this.body);
    this.resizeHandle = el('div', PREFIX + '-window__resize');
    this.resizeHandle.style.display = cfg.resizable === false ? 'none' : '';
    this.el.appendChild(this.resizeHandle);
    on(this.resizeHandle, 'mousedown', function (e) {
      self.root.windowManager.startResize(self, e);
    }
    );
    on(this.el, 'mousedown', function () {
      self.root.windowManager.bringToFront(self);
    }
    );
    on(this.header, 'mousedown', function (e) {
      self.root.windowManager.startDrag(self, e);
    }
    );
    if (cfg.zoomable !== false) on(this.el, 'wheel', function (e) {
      self._onWheel(e);
    }
    , {
      passive: false
    }
    );
    this._ro = new ResizeObserver(function () {
      var w = self.el.offsetWidth, h = self.el.offsetHeight;
      if (Math.abs(w - self.width) < 1 && Math.abs(h - self.height) < 1) return;
      self.width = w;
      self.height = h;
      if (self.config.scalable && self._scaleActive) self._rebaseScale(w, h);
      self.root.bus.emit('window:resized', {
        id: self.id, width: w, height: h
      }
      );
      if (self.config.onResize) try {
        self.config.onResize(self, {
          width: w, height: h
        }
        );
      }
      catch (e) {
      }
    }
    );
    this._ro.observe(this.el);
    this._headerSubs = this.root.bus.on('headerbtn:registered', function () {
      self.refreshHeaderButtons();
    }
    );
    this.refreshHeaderButtons();
    if (cfg.headerButtons) for (var i = 0;
    i < cfg.headerButtons.length;
    i++) this._addHeaderBtn(cfg.headerButtons[i]);
  }
  ;
  Window.prototype._rebaseScale = function (w, h) {
    this._scaleHeaderH = this.header.offsetHeight;
    var Hh = this._scaleHeaderH || this.header.offsetHeight;
    var areaW = w - BORDER;
    var areaH = h - Hh - BORDER;
    this._scaleBaseW = areaW / this._scale;
    this._scaleBaseH = areaH / this._scale;
  }
  ;
  Window.prototype.refreshHeaderButtons = function () {
    var self = this;
    this.controls.innerHTML = '';
    var btns = this.root.headerButtons.slice().sort(function (a, b) {
      return (a.order || 50) - (b.order || 50);
    }
    );
    btns.forEach(function (b) {
      if (b.visible && !b.visible(self)) return;
      self._addHeaderBtn(b);
    }
    );
  }
  ;
  Window.prototype._addHeaderBtn = function (b) {
    var self = this;
    var btn = el('button', PREFIX + '-window__btn' + (b.className ? ' ' + b.className : ''), b.label || '');
    if (b.title) btn.title = b.title;
    on(btn, 'mousedown', function (e) {
      e.stopPropagation();
    }
    );
    on(btn, 'click', function (e) {
      e.stopPropagation();
      if (b.onClick) b.onClick(self, e);
    }
    );
    this.controls.appendChild(btn);
  }
  ;
  Window.prototype._onWheel = function (e) {
    if (this.config.zoomable === false) return;
    var rect = this.el.getBoundingClientRect();
    var relX = e.clientX - rect.left;
    if (relX >= rect.width * (1 - ZOOM_DEAD_ZONE_RIGHT)) return;
    e.preventDefault();
    e.stopPropagation();
    var dir = e.deltaY < 0 ? 1 : -1;
    if (this.config.scalable) this._scaleBy(dir);
    else this._zoomBy(dir * ZOOM_STEP);
  }
  ;
  Window.prototype._zoomBy = function (delta) {
    var nw = Math.round(clamp(this.width + delta, this.minWidth, Math.max(this.width, window.innerWidth)));
    var nh = Math.round(clamp(this.height + delta, this.minHeight, Math.max(this.height, window.innerHeight)));
    if (nw === this.width && nh === this.height) return;
    var cx = this.x + this.width / 2, cy = this.y + this.height / 2;
    this.x = Math.round(cx - nw / 2);
    this.y = Math.round(cy - nh / 2);
    this.width = nw;
    this.height = nh;
    this.el.style.left = this.x + 'px';
    this.el.style.top = this.y + 'px';
    this.el.style.width = nw + 'px';
    this.el.style.height = nh + 'px';
    this.root.bus.emit('window:resized', {
      id: this.id, width: nw, height: nh
    }
    );
    if (this.config.onResize) try {
      this.config.onResize(this, {
        width: nw, height: nh
      }
      );
    }
    catch (e) {
    }
  }
  ;
  Window.prototype._scaleBy = function (dir) {
    var Hh = this.header.offsetHeight;
    if (!this._scaleActive) {
      this._scaleActive = true;
      this._scaleBaseW = Math.round(this.width - BORDER);
      this._scaleBaseH = Math.round(this.height - Hh - BORDER);
      this._scaleHeaderH = Hh;
      this._scale = 1;
      this.contentEl.style.zoom = 1;
    }
    var step = Math.round(Math.log(this._scale) / Math.log(SCALE_NUM / SCALE_DEN)) + (dir > 0 ? 1 : -1);
    var k = Math.pow(SCALE_NUM / SCALE_DEN, step);
    if (k < SCALE_MIN || k > SCALE_MAX || k === this._scale) return;
    this._scale = k;
    var nw = Math.round(this._scaleBaseW * k + 2 * BORDER);
    var nh = Math.round(this._scaleBaseH * k + this._scaleHeaderH + 2 * BORDER);
    var cx = this.x + this.width / 2, cy = this.y + this.height / 2;
    this.x = Math.round(cx - nw / 2);
    this.y = Math.round(cy - nh / 2);
    this.width = nw;
    this.height = nh;
    this.el.style.left = this.x + 'px';
    this.el.style.top = this.y + 'px';
    this.el.style.width = nw + 'px';
    this.el.style.height = nh + 'px';
    this.contentEl.style.zoom = k;
    this.root.bus.emit('window:scaled', {
      id: this.id, scale: k, x: this.x, y: this.y, width: nw, height: nh
    }
    );
    if (this.config.onResize) try {
      this.config.onResize(this, {
        width: nw, height: nh
      }
      );
    }
    catch (e) {
    }
  }
  ;
  Window.prototype.moveTo = function (x, y) {
    this.x = x;
    this.y = y;
    this.el.style.left = x + 'px';
    this.el.style.top = y + 'px';
  }
  ;
  Window.prototype.resizeTo = function (w, h) {
    this.width = w;
    this.height = h;
    this.el.style.width = w + 'px';
    this.el.style.height = h + 'px';
    if (this.config.scalable && this._scaleActive) this._rebaseScale(w, h);
    this.root.bus.emit('window:resized', {
      id: this.id, width: w, height: h
    }
    );
    if (this.config.onResize) try {
      this.config.onResize(this, {
        width: w, height: h
      }
      );
    }
    catch (e) {
    }
  }
  ;
  Window.prototype.setTitle = function (t) {
    this.titleEl.textContent = t;
  }
  ;
  Window.prototype.setHtml = function (h) {
    this.contentEl.innerHTML = h;
    this._resetScale();
  }
  ;
  Window.prototype._resetScale = function () {
    this._scale = 1;
    this._scaleActive = false;
    this._scaleBaseW = null;
    this._scaleBaseH = null;
    this._scaleHeaderH = null;
    this.contentEl.style.zoom = '';
  }
  ;
  Window.prototype.setActive = function (v) {
    this.active = !!v;
    this.el.classList.toggle(PREFIX + '-window--active', this.active);
    this.header.classList.toggle(PREFIX + '-window__header--active', this.active);
  }
  ;
  Window.prototype.restart = function () {
    if (this.config.onRestart) try {
      this.config.onRestart(this);
    }
    catch (e) {
    }
    this.root.bus.emit('window:restarted', {
      id: this.id
    }
    );
  }
  ;
  Window.prototype.openUrl = function (url, format) {
    if (this.config.onOpenUrl) try {
      this.config.onOpenUrl(this, url, format);
    }
    catch (e) {
    }
  }
  ;
  Window.prototype.close = function () {
    if (this.config.onClose) try {
      this.config.onClose(this);
    }
    catch (e) {
    }
    this.destroy();
  }
  ;
  Window.prototype.destroy = function () {
    if (this._destroyed) return;
    this._destroyed = true;
    var def = this.root.windowTypes[this.type];
    if (def && def.destroy) try {
      def.destroy(this);
    }
    catch (e) {
    }
    if (this._ro) {
      try {
        this._ro.disconnect();
      }
      catch (e) {
      }
      this._ro = null;
    }
    if (this._headerSubs) this._headerSubs();
    if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
    this.root.registry.windows.delete(this.id);
    this.root.bus.emit('window:closed', {
      id: this.id
    }
    );
    if (this.config.onDestroy) try {
      this.config.onDestroy(this);
    }
    catch (e) {
    }
  }
  ;
  function initVideo(win, cfg) {
    var root = win.root;
    var muted = cfg.muted != null ? cfg.muted : root.getSetting('video', 'muted');
    var video = el('video', PREFIX + '-window__video');
    video.controls = true;
    video.autoplay = true;
    video.muted = !!muted;
    win.contentEl.innerHTML = '';
    win.contentEl.appendChild(video);
    win._video = video;
    win._videoUrl = cfg.url || '';
    win._videoFormat = cfg.format || '';
    win._videoPlaylist = cfg.playlist ? (cfg.events || []) : null;
    var start = function () {
      if (cfg.playlist) startPlaylist(win, cfg);
      else if (win._videoUrl) startStream(win, cfg);
    }
    ;
    win.config.onRestart = function () {
      destroyVideo(win);
      win.contentEl.innerHTML = '';
      win.contentEl.appendChild(video);
      win._resetScale();
      start();
    }
    ;
    win.config.onOpenUrl = function (w, url, format) {
      destroyVideo(w);
      w._video = video;
      w.contentEl.innerHTML = '';
      w.contentEl.appendChild(video);
      w._resetScale();
      w._videoUrl = url;
      w._videoFormat = format || '';
      w._videoPlaylist = null;
      startStream(w, {
        url: url, format: format || ''
      }
      );
    }
    ;
    if (win._videoPlaylist) startPlaylist(win, cfg);
    else if (win._videoUrl) startStream(win, cfg);
  }
  function startStream(win, cfg) {
    var video = win._video, format = (cfg.format || '').toLowerCase(), url = cfg.url || win._videoUrl;
    if (!url) return;
    if (format === 'hls' || /\.m3u8($|\?)/i.test(url)) {
      loadScript(CDN.hls).then(function () {
        if (!window.Hls || !Hls.isSupported()) {
          video.src = url;
          video.play().catch(function () {
          }
          );
          return;
        }
        var hls = new Hls();
        hls.loadSource(url);
        hls.attachMedia(video);
        win._player = hls;
        win._ptype = 'hls';
        video.play().catch(function () {
        }
        );
      }
      );
    }
    else if (format === 'flv' || /\.flv($|\?)/i.test(url)) {
      loadScript(CDN.flv).then(function () {
        if (!window.flvjs || !flvjs.isSupported()) return;
        var p = flvjs.createPlayer({
          type: 'flv', url: url, cors: true, isLive: true
        }
        );
        p.attachMediaElement(video);
        p.load();
        p.play();
        win._player = p;
        win._ptype = 'flv';
      }
      );
    }
    else {
      video.src = url;
      video.play().catch(function () {
      }
      );
      win._ptype = 'native';
    }
  }
  function startPlaylist(win, cfg) {
    var video = win._video;
    loadScript(CDN.mpegts).then(function () {
      if (!window.mpegts || !mpegts.isSupported()) return;
      var events = cfg.events || [];
      var total = 0, segs = [];
      for (var i = 0;
      i < events.length;
      i++) {
        var d = (events[i].duration || 0) * 1000;
        total += d;
        segs.push({
          duration: d, url: events[i].url
        }
        );
      }
      var p = mpegts.createPlayer({
        type: 'flv', cors: true, duration: total, segments: segs
      }
      );
      p.attachMediaElement(video);
      p.load();
      p.play();
      win._player = p;
      win._ptype = 'mpegts';
    }
    );
  }
  function destroyVideo(win) {
    var v = win._video, p = win._player, t = win._ptype;
    try {
      if (p) {
        if (t === 'flv' || t === 'mpegts') {
          if (p.pause) p.pause();
          if (p.unload) p.unload();
          if (p.detachMediaElement) p.detachMediaElement();
        }
        if (p.destroy) p.destroy();
      }
    }
    catch (e) {
    }
    win._player = null;
    win._ptype = null;
    if (v) {
      try {
        v.pause();
        v.removeAttribute('src');
        v.load();
      }
      catch (e) {
      }
    }
  }
  function ToastSystem(root, opts) {
    opts = opts || {
    }
    ;
    this.root = root;
    this.pos = opts.position || 'top-right';
    this.max = opts.max || 5;
    this._items = [];
    this.el = el('div', PREFIX + '-toasts ' + PREFIX + '-toasts--' + this.pos);
    root.el.appendChild(this.el);
  }
  ToastSystem.prototype.show = function (o) {
    o = o || {
    }
    ;
    var self = this;
    var n = el('div', PREFIX + '-toast ' + PREFIX + '-toast--' + (o.type || 'info'), o.text || '');
    var maxW = this.root.getSetting('toast', 'width');
    var minH = this.root.getSetting('toast', 'height');
    if (maxW) n.style.maxWidth = maxW + 'px';
    if (minH) n.style.minHeight = minH + 'px';
    this.el.appendChild(n);
    this._items.push(n);
    while (this._items.length > this.max) {
      var old = this._items.shift();
      if (old.parentNode) old.parentNode.removeChild(old);
    }
    var dur = o.duration != null ? o.duration : (this.root.getSetting('toast', 'duration') || 3000);
    setTimeout(function () {
      n.classList.add(PREFIX + '-toast--out');
      setTimeout(function () {
        if (n.parentNode) n.parentNode.removeChild(n);
        var i = self._items.indexOf(n);
        if (i >= 0) self._items.splice(i, 1);
      }
      , 300);
    }
    , dur);
    if (!this.root._toastFromBus) this.root.bus.emit('toast:show', {
      text: o.text, type: o.type || 'info'
    }
    );
  }
  ;
  ToastSystem.prototype.destroy = function () {
    if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
  }
  ;
  function SettingsPanel(root, opts) {
    this.root = root;
    this.open = false;
    this.el = el('div', PREFIX + '-settings');
    this.el.style.display = 'none';
    this.inner = el('div', PREFIX + '-settings__inner');
    var head = el('div', PREFIX + '-settings__head');
    head.appendChild(el('span', PREFIX + '-settings__title', 'Settings'));
    var close = el('button', PREFIX + '-window__btn', '✕');
    var self = this;
    on(close, 'click', function () {
      self.close();
    }
    );
    head.appendChild(close);
    this.body = el('div', PREFIX + '-settings__body');
    this.inner.appendChild(head);
    this.inner.appendChild(this.body);
    this.el.appendChild(this.inner);
    root.el.appendChild(this.el);
    this._outside = function (e) {
      if (!self.open) return;
      if (self.el.contains(e.target)) return;
      self.close();
    }
    ;
    on(document, 'mousedown', this._outside, true);
    this.render();
  }
  SettingsPanel.prototype.render = function () {
    var self = this, groups = {
    }
    ;
    this.root.settingsRegistry.forEach(function (s) {
      (groups[s.scope] || (groups[s.scope] = [])).push(s);
    }
    );
    this.body.innerHTML = '';
    Object.keys(groups).forEach(function (scope) {
      var g = el('div', PREFIX + '-settings__group');
      g.appendChild(el('div', PREFIX + '-settings__gtitle', scope));
      groups[scope].forEach(function (s) {
        var row = el('label', PREFIX + '-settings__row');
        row.appendChild(el('span', PREFIX + '-settings__label', s.label || s.key));
        var input;
        if (s.type === 'boolean') {
          input = el('input');
          input.type = 'checkbox';
          input.checked = !!self.root.getSetting(scope, s.key);
          on(input, 'change', function () {
            self.root.setSetting(scope, s.key, input.checked);
            if (scope === 'window') {
              self.root.registry.windows.forEach(function (w) {
                w.config[s.key] = input.checked;
                if (s.key === 'resizable') {
                  w.el.style.resize = input.checked ? 'both' : 'none';
                  if (w.resizeHandle) w.resizeHandle.style.display = input.checked ? '' : 'none';
                }
                if (s.key === 'closable') w.refreshHeaderButtons();
              }
              );
            }
          }
          );
        }
        else if (s.type === 'select') {
          input = el('select');
          (s.options || []).forEach(function (o) {
            var opt = el('option');
            opt.value = o;
            opt.textContent = o;
            input.appendChild(opt);
          }
          );
          input.value = self.root.getSetting(scope, s.key);
          on(input, 'change', function () {
            self.root.setSetting(scope, s.key, input.value);
          }
          );
        }
        else if (s.type === 'number') {
          input = el('input');
          input.type = 'number';
          input.value = self.root.getSetting(scope, s.key);
          on(input, 'change', function () {
            self.root.setSetting(scope, s.key, parseFloat(input.value) || 0);
          }
          );
        }
        else {
          input = el('input');
          input.type = 'text';
          input.value = self.root.getSetting(scope, s.key);
          on(input, 'change', function () {
            self.root.setSetting(scope, s.key, input.value);
          }
          );
        }
        row.appendChild(input);
        g.appendChild(row);
      }
      );
      self.body.appendChild(g);
    }
    );
  }
  ;
  SettingsPanel.prototype.openPanel = function () {
    this.open = true;
    this.el.style.display = '';
    this.el.classList.add(PREFIX + '-settings--open');
    this.root.bus.emit('settings:opened', null);
  }
  ;
  SettingsPanel.prototype.close = function () {
    this.open = false;
    this.el.classList.remove(PREFIX + '-settings--open');
    this.root.bus.emit('settings:closed', null);
    var self = this;
    setTimeout(function () {
      if (!self.open) self.el.style.display = 'none';
    }
    , 200);
  }
  ;
  SettingsPanel.prototype.toggle = function () {
    this.open ? this.close() : this.openPanel();
  }
  ;
  SettingsPanel.prototype.destroy = function () {
    if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
  }
  ;
  function SystemBar(root, opts) {
    opts = opts || {
    }
    ;
    this.root = root;
    this.pos = opts.position || 'bottom-right';
    this.el = el('div', PREFIX + '-systembar ' + PREFIX + '-systembar--' + this.pos);
    root.el.appendChild(this.el);
    this.refresh();
  }
  SystemBar.prototype.refresh = function () {
    var self = this;
    this.el.innerHTML = '';
    var btns = this.root.systemButtons.slice().sort(function (a, b) {
      return (a.order || 50) - (b.order || 50);
    }
    );
    btns.forEach(function (b) {
      var btn = el('button', PREFIX + '-systembar__btn' + (b.className ? ' ' + b.className : ''), b.label || '');
      if (b.title) btn.title = b.title;
      on(btn, 'click', function (e) {
        e.stopPropagation();
        if (b.confirm && !window.confirm(b.title || 'Confirm?')) return;
        self.root.bus.emit('systembar:action', {
          id: b.id
        }
        );
        if (b.onClick) b.onClick(self.root, e);
      }
      );
      self.el.appendChild(btn);
    }
    );
  }
  ;
  SystemBar.prototype.destroy = function () {
    if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
  }
  ;
  function Tabs(root, container, cfg) {
    this.root = root;
    this.id = nextId('tabs');
    this.container = container;
    this.tabs = [];
    this.activeId = null;
    this._subs = [];
    cfg = cfg || {
    }
    ;
    this.el = el('div', PREFIX + '-tabs');
    this.tabsBar = el('div', PREFIX + '-tabs__bar');
    this.contents = el('div', PREFIX + '-tabs__contents');
    this.el.appendChild(this.tabsBar);
    this.el.appendChild(this.contents);
    container.appendChild(this.el);
    var self = this;
    (cfg.tabs || []).forEach(function (t) {
      self.addTab(t);
    }
    );
    if (cfg.active) this.activate(cfg.active);
    else if (this.tabs[0]) this.activate(this.tabs[0].id);
    if (cfg.onChange) this._subs.push(root.bus.on('tab:change:' + this.id, cfg.onChange));
    this._subs.push(root.bus.on('tabs:closeAll', function () {
      self.destroy();
    }
    ));
  }
  Tabs.prototype.addTab = function (t) {
    var self = this;
    var id = t.id || nextId('tab');
    var btn = el('button', PREFIX + '-tab', t.label || id);
    var pane = el('div', PREFIX + '-tab-content');
    if (t.content != null) {
      if (t.content instanceof HTMLElement) pane.appendChild(t.content);
      else pane.innerHTML = t.content;
    }
    this.tabsBar.appendChild(btn);
    this.contents.appendChild(pane);
    on(btn, 'click', function () {
      self.activate(id);
    }
    );
    this.tabs.push({
      id: id, btn: btn, pane: pane
    }
    );
    return id;
  }
  ;
  Tabs.prototype.removeTab = function (id) {
    for (var i = 0;
    i < this.tabs.length;
    i++) if (this.tabs[i].id === id) {
      this.tabs[i].btn.remove();
      this.tabs[i].pane.remove();
      this.tabs.splice(i, 1);
      this.root.bus.emit('tab:closed', {
        tabsId: this.id, id: id
      }
      );
      if (this.activeId === id && this.tabs[0]) this.activate(this.tabs[0].id);
      return;
    }
  }
  ;
  Tabs.prototype.activate = function (id) {
    this.activeId = id;
    this.tabs.forEach(function (t) {
      var isOn = t.id === id;
      t.btn.classList.toggle(PREFIX + '-tab--active', isOn);
      t.pane.classList.toggle(PREFIX + '-tab-content--active', isOn);
    }
    );
    this.root.bus.emit('tab:change:' + this.id, id);
    this.root.bus.emit('tab:changed', {
      tabsId: this.id, id: id
    }
    );
  }
  ;
  Tabs.prototype.getActive = function () {
    return this.activeId;
  }
  ;
  Tabs.prototype.destroy = function () {
    for (var i = 0;
    i < this._subs.length;
    i++) this._subs[i]();
    if (this.el.parentNode) this.el.parentNode.removeChild(this.el);
    this.root.registry.tabs.delete(this.id);
  }
  ;
  function BusInspector(root) {
    this.root = root;
    this._unsubLog = null;
    this._historyLoaded = false;
    this._inputs = {
    }
    ;
    this._rawMode = false;
    this.win = null;
    this._logLines = [];
  }
  BusInspector.prototype.ensureWindow = function () {
    if (this.win) return this.win;
    var self = this;
    var w = this.root.windowManager.create('bus', {
      x: Math.max(20, window.innerWidth - 560), y: 60
    }
    );
    this.win = w;
    this._build(w);
    w.close = function () {
      self.hide();
    }
    ;
    w.restart = function () {
    }
    ;
    this.hide();
    return w;
  }
  ;
  BusInspector.prototype._build = function (win) {
    var self = this;
    var body = win.contentEl;
    body.innerHTML = '';
    var send = el('div', PREFIX + '-bus__send');
    var sel = el('select', PREFIX + '-bus__select');
    BUS_EVENTS.forEach(function (e) {
      var o = el('option');
      o.value = e;
      o.textContent = e;
      sel.appendChild(o);
    }
    );
    var rawToggle = el('button', PREFIX + '-window__btn', '{} raw');
    var sendBtn = el('button', PREFIX + '-window__btn', 'Send');
    send.appendChild(sel);
    send.appendChild(rawToggle);
    send.appendChild(sendBtn);
    body.appendChild(send);
    var form = el('div', PREFIX + '-bus__form');
    body.appendChild(form);
    var rawWrap = el('div', PREFIX + '-bus__raw');
    rawWrap.style.display = 'none';
    var rawArea = el('textarea', PREFIX + '-bus__payload');
    rawArea.placeholder = '{"id":"*","value":true}';
    rawArea.value = '{}';
    rawWrap.appendChild(rawArea);
    body.appendChild(rawWrap);
    var logHead = el('div', PREFIX + '-settings__head');
    logHead.appendChild(el('span', PREFIX + '-settings__title', 'Command log'));
    var clearBtn = el('button', PREFIX + '-window__btn', 'Clear log');
    on(clearBtn, 'click', function () {
      if (self.logWrap) {
        self.logWrap.innerHTML = '';
        self._logLines = [];
      }
    }
    );
    logHead.appendChild(clearBtn);
    body.appendChild(logHead);
    this.logWrap = el('div', PREFIX + '-bus__log');
    body.appendChild(this.logWrap);
    this._sel = sel;
    this._form = form;
    this._rawToggle = rawToggle;
    this._rawWrap = rawWrap;
    this._rawArea = rawArea;
    on(sel, 'change', function () {
      self._renderForm();
    }
    );
    on(sendBtn, 'click', function () {
      self._sendCurrent();
    }
    );
    on(rawToggle, 'click', function () {
      self._rawMode = !self._rawMode;
      self._rawWrap.style.display = self._rawMode ? '' : 'none';
      self._form.style.display = self._rawMode ? 'none' : '';
    }
    );
    this._renderForm();
    if (this._historyLoaded) this._refillHistory();
  }
  ;
  BusInspector.prototype._renderForm = function () {
    var self = this;
    var ev = this._sel.value;
    var schema = resolveSchema(this.root, ev);
    this._form.innerHTML = '';
    this._inputs = {
    }
    ;
    if (schema.noParams) {
      this._form.appendChild(el('div', PREFIX + '-bus__pinfo', 'No params — sends empty payload'));
      return;
    }
    var fields = schema.fields || [];
    if (!fields.length) {
      this._form.appendChild(el('div', PREFIX + '-bus__pinfo', 'No schema — use raw JSON'));
      return;
    }
    fields.forEach(function (f) {
      var row = el('label', PREFIX + '-bus__prow');
      row.appendChild(el('span', PREFIX + '-bus__plabel', f.key));
      var input;
      if (f.type === 'boolean') {
        input = el('select', PREFIX + '-bus__pselect');
        [['true', 'true'], ['false', 'false']].forEach(function (pair) {
          var o = el('option');
          o.value = pair[0];
          o.textContent = pair[1];
          input.appendChild(o);
        }
        );
        input.value = f.value ? 'true' : 'false';
      }
      else if (f.type === 'select') {
        input = el('select', PREFIX + '-bus__pselect');
        (f.options || []).forEach(function (o) {
          var opt = el('option');
          opt.value = o;
          opt.textContent = o;
          input.appendChild(opt);
        }
        );
        input.value = f.value != null ? String(f.value) : (input.options[0] && input.options[0].value || '');
      }
      else if (f.type === 'number') {
        input = el('input', PREFIX + '-bus__pinput');
        input.type = 'number';
        input.value = f.value != null ? f.value : '';
      }
      else {
        input = el('input', PREFIX + '-bus__pinput');
        input.type = 'text';
        input.value = f.value != null ? String(f.value) : '';
      }
      if (f.currentFn) {
        on(input, 'change', function () {
          var cur = f.currentFn(input.value);
          var dep = self._inputs[f.currentFor];
          if (dep) dep.value = cur ? 'true' : 'false';
        }
        );
        var dep0 = self._inputs[f.currentFor];
        if (dep0) {
          var c0 = f.currentFn(dep0.value);
          input.value = c0 ? 'true' : 'false';
        }
      }
      self._inputs[f.key] = input;
      row.appendChild(input);
      self._form.appendChild(row);
    }
    );
  }
  ;
  BusInspector.prototype._collectPayload = function () {
    if (this._rawMode) {
      try {
        return JSON.parse(this._rawArea.value || 'null');
      }
      catch (e) {
        return {
          raw: this._rawArea.value
        }
        ;
      }
    }
    var out = {
    }
    , has = false, self = this;
    Object.keys(this._inputs).forEach(function (k) {
      var v = self._inputs[k].value;
      has = true;
      if (v === 'true') v = true;
      else if (v === 'false') v = false;
      else if (v !== '' && !isNaN(v) && String(parseFloat(v)) === v) v = parseFloat(v);
      out[k] = v;
    }
    );
    return has ? out : null;
  }
  ;
  BusInspector.prototype._sendCurrent = function () {
    var ev = this._sel.value;
    var payload = this._collectPayload();
    this.root.bus.emit(ev, payload);
  }
  ;
  BusInspector.prototype._push = function (entry) {
    if (!this.logWrap) return;
    var line = el('div', PREFIX + '-bus__entry');
    line.textContent = new Date(entry.ts).toLocaleTimeString() + '  ' + entry.ev + '  subs=' + entry.subs + '  ' + JSON.stringify(entry.payload);
    this.logWrap.appendChild(line);
    this._logLines.push(line);
    while (this._logLines.length > 2000) {
      var old = this._logLines.shift();
      if (old.parentNode) old.parentNode.removeChild(old);
    }
    this.logWrap.scrollTop = this.logWrap.scrollHeight;
  }
  ;
  BusInspector.prototype._refillHistory = function () {
    if (!this.logWrap) return;
    this.logWrap.innerHTML = '';
    this._logLines = [];
    var log = this.root.bus.getLog();
    for (var i = 0;
    i < log.length;
    i++) this._push(log[i]);
  }
  ;
  BusInspector.prototype.show = function () {
    this.ensureWindow();
    this.win.el.style.display = '';
    this.root.windowManager.bringToFront(this.win);
    if (!this._unsubLog) {
      var self = this;
      this._unsubLog = this.root.bus.onLog(function (e) {
        self._push(e);
      }
      );
    }
    if (!this._historyLoaded) {
      this._historyLoaded = true;
      this._refillHistory();
    }
    this._renderForm();
  }
  ;
  BusInspector.prototype.hide = function () {
    if (this.win) this.win.el.style.display = 'none';
    if (this._unsubLog) {
      this._unsubLog();
      this._unsubLog = null;
    }
  }
  ;
  BusInspector.prototype.toggle = function () {
    if (!this.win || this.win.el.style.display === 'none') this.show();
    else this.hide();
  }
  ;
  BusInspector.prototype.destroy = function () {
    if (this._unsubLog) {
      this._unsubLog = null;
    }
    if (this.win) {
      var w = this.win;
      this.win = null;
      w.destroy();
    }
  }
  ;
  function copyToClipboard(value, btn) {
    var text = typeof value === 'function' ? value() : value;
    var done = function () {
      if (!btn) return;
      var orig = btn.textContent;
      btn.classList.add(PREFIX + '-copy-btn--copied');
      btn.textContent = '✓';
      setTimeout(function () {
        btn.classList.remove(PREFIX + '-copy-btn--copied');
        btn.textContent = orig;
      }
      , 1000);
    }
    ;
    var fallback = function () {
      var ta = document.createElement('textarea');
      ta.value = String(text);
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        done();
      }
      catch (e) {
        window.prompt('Copy:', String(text));
      }
      document.body.removeChild(ta);
    }
    ;
    try {
      navigator.clipboard.writeText(String(text)).then(done, fallback);
    }
    catch (e) {
      fallback();
    }
  }
  function bindCopy(btn, getter) {
    on(btn, 'click', function (e) {
      e.preventDefault();
      copyToClipboard(getter, btn);
    }
    );
  }
  function init(container, opts) {
    if (!container) throw new Error('OverlayJS.init: container required');
    opts = opts || {
    }
    ;
    var root = new Root(container, opts);
    var expose = opts.expose !== undefined ? opts.expose : 'overlayjs';
    if (expose) window[expose] = root;
    return root;
  }
  function destroy(root) {
    if (root && root.destroy) root.destroy();
  }
  var OVERLAY_CSS = '@*CSS*@';
  return {
    version: VERSION,     init: init,     destroy: destroy,     copyToClipboard: copyToClipboard,     bindCopy: bindCopy,     fromElement: function (el) {
      return el && el._ojsRoot || null;
    }
    ,     getRoots: function () {
      return Array.from(Root._instances);
    }
    ,     getRoot: function () {
      return Root._instances.size ? Root._instances.values().next().value : null;
    }
    ,     Root: Root,     busEvents: BUS_EVENTS
  }
  ;
}
);