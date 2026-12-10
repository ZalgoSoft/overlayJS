// 1. host
var host = document.querySelector('.ojs-root');
if (!host) {
  host = document.createElement('div');
  host.id = 'ojs-host';
  document.body.appendChild(host);
}
if (host._ojsRoot) {
  try {
    host._ojsRoot.destroy();
  }
  catch(e){
  }
}
// 2. init — scalable по умолчанию true
var app = OverlayJS.init(host, {
  systemBar: {
    position: 'bottom-right'
  }
  ,  settings: {
    enabled: true
  }
  ,  toasts: {
    position: 'top-right'
  }
}
);
// 3. демо-окно с произвольным контентом
app.windowManager.create('window', {
  title: 'Hello overlayjs',  html: '<div style="padding:16px;font-family:var(--ojs-font)"><h3 style="margin:0 0 8px;color:#4ec9b0">Произвольное содержимое</h3><p>Drag за заголовок, wheel для zoom (правая 15% — скролл), уголок для resize.</p></div>',  width: 420, height: 220
}
);
// 4. кастомная кнопка заголовка
app.registerHeaderButton({
  id: 'hello', label: '👋', title: 'Say hi', order: 5,  visible: function () {
    return true;
  }
  ,  onClick: function (w) {
    app.toasts.show({
      text: 'Hi from ' + w.id, type: 'success'
    }
    );
  }
}
);
// 5. кастомная кнопка систембара
app.registerSystemButton({
  id: 'hello', label: '🎉', title: 'Demo', order: 60,  onClick: function () {
    app.toasts.show({
      text: 'Custom system button!', type: 'success'
    }
    );
  }
}
);
// 6. табы
var tabHost = document.createElement('div');
tabHost.style.cssText = 'position:fixed;top:120px;left:80px;width:360px;z-index:99990';
document.body.appendChild(tabHost);
app.createTabs(tabHost, {
  tabs: [    {
    id: 'a', label: 'Tab A', content: '<p style="padding:8px">Content A</p>'
  }
  ,    {
    id: 'b', label: 'Tab B', content: '<p style="padding:8px">Content B</p>'
  }
  ],  active: 'a',  onChange: function (id) {
    app.toasts.show({
      text: 'Tab: ' + id, type: 'info'
    }
    );
  }
}
);
// 7. новая настройка (пример)
app.registerSetting({
  scope: 'demo', key: 'flag', type: 'boolean', default: true, label: 'Demo flag'
}
);
// 8. bus inspector: toast:show тоже пройдёт через bus → покажет тост
// (в инспекторе выбрать toast:show, payload {"text":"...","type":"info"}, Send)