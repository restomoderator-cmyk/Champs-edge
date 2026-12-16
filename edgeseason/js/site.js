/* edgeseason.com: переключатель языка, обратный отсчёт и иконка на экран. Внешних запросов нет, о посетителе ничего не собирается.
   Язык при первом заходе выбирает маленький скрипт в <head> каждой страницы (по ?lang=, по прошлому выбору, по языку браузера). */
(function () {
  var root = document.documentElement;

  function setLang(l, remember) {
    root.lang = l;
    root.setAttribute('data-l', l);
    var t = root.getAttribute('data-title-' + l);
    if (t) document.title = t;
    var mf = document.getElementById('mf'), awt = document.getElementById('awt');
    if (mf) mf.href = 'manifest-' + l + '.webmanifest';
    if (awt) awt.content = l === 'en' ? 'Season' : 'Сезон';
    showLocal(l);
    var btns = document.querySelectorAll('.lang button');
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-set') === l ? 'true' : 'false');
    if (!remember) return;
    try { localStorage.setItem('es_lang', l); } catch (e) {}
    try {
      var u = new URL(location.href);
      u.searchParams.set('lang', l);
      history.replaceState(null, '', u);
    } catch (e) {}
  }

  /* Обратный отсчёт. Момент выхода (UTC) стоит в <html data-launch>. Считается по часам устройства. */
  var launch = Date.parse(root.getAttribute('data-launch') || '');
  var cd = document.getElementById('cd'), go = document.getElementById('cdgo'), timer = null;

  function two(n) { return (n < 10 ? '0' : '') + n; }
  function put(k, v) { var el = cd.querySelector('[data-cd="' + k + '"]'); if (el && el.textContent !== v) el.textContent = v; }

  function tick() {
    var left = Math.floor((launch - Date.now()) / 1000);
    if (left <= 0) {
      cd.hidden = true; go.hidden = false;
      var cta = document.getElementById('cta'); if (cta) cta.hidden = true;
      var soon = document.querySelector('.hero .tag'); if (soon) soon.hidden = true;
      if (timer) clearInterval(timer);
      return;
    }
    put('d', String(Math.floor(left / 86400)));
    put('h', two(Math.floor(left % 86400 / 3600)));
    put('m', two(Math.floor(left % 3600 / 60)));
    put('s', two(left % 60));
  }

  /* Подпись «у тебя это будет...»: то же мгновение по часам устройства. Не показывается, если часы и так московские. */
  function showLocal(l) {
    var el = document.getElementById('whenMy');
    if (!el || isNaN(launch)) return;
    try {
      var d = new Date(launch), loc = l === 'en' ? 'en-US' : 'ru-RU';
      var msk = d.toLocaleString(loc, { timeZone: 'Europe/Moscow', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      var mine = d.toLocaleString(loc, { day: 'numeric', hour: '2-digit', minute: '2-digit' });
      if (msk === mine) { el.hidden = true; return; }
      var day = d.toLocaleDateString(loc, { day: 'numeric', month: 'long' });
      var time = d.toLocaleTimeString(loc, { hour: 'numeric', minute: '2-digit' });
      el.textContent = l === 'en' ? 'Your time: ' + day + ', ' + time + '.' : 'По твоим часам: ' + day + ', ' + time + '.';
      el.hidden = false;
    } catch (e) { el.hidden = true; }
  }

  if (cd && go && !isNaN(launch)) { tick(); timer = setInterval(tick, 1000); }

  var askInstall = null;
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    askInstall = e;
    if (root.getAttribute('data-inst') !== 'done') root.setAttribute('data-inst', 'ask');
  });
  window.addEventListener('appinstalled', function () { askInstall = null; root.setAttribute('data-inst', 'done'); });

  setLang(root.getAttribute('data-l') === 'en' ? 'en' : 'ru', false);

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.lang button') : null;
    if (b) { setLang(b.getAttribute('data-set'), true); return; }

    /* Иконка на экран: если браузер сам предложил установку, кнопка показывает его окно. */
    var inst = e.target.closest ? e.target.closest('[data-install]') : null;
    if (inst && askInstall) {
      askInstall.prompt();
      askInstall = null;
      root.removeAttribute('data-inst');
    }
  });
})();
