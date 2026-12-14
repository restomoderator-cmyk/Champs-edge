/* edgeseason.com: переключатель языка и окно «Напомнить». Внешних запросов нет, о посетителе ничего не собирается.
   Язык при первом заходе выбирает маленький скрипт в <head> каждой страницы (по ?lang=, по прошлому выбору, по языку браузера). */
(function () {
  var root = document.documentElement;

  function setLang(l, remember) {
    root.lang = l;
    root.setAttribute('data-l', l);
    var t = root.getAttribute('data-title-' + l);
    if (t) document.title = t;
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

  setLang(root.getAttribute('data-l') === 'en' ? 'en' : 'ru', false);

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('.lang button') : null;
    if (b) { setLang(b.getAttribute('data-set'), true); return; }

    /* ЗАГЛУШКА: способ напоминания владелец ещё не выбрал. Кнопка открывает окно со ссылками на каналы
       и ничего не отправляет. Когда способ выбран, заменить содержимое окна #remind в index.html. */
    var open = e.target.closest ? e.target.closest('[data-remind]') : null;
    var dlg = document.getElementById('remind');
    if (open && dlg) {
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      return;
    }
    if (dlg && (e.target === dlg || (e.target.closest && e.target.closest('[data-close]')))) {
      if (dlg.close) dlg.close(); else dlg.removeAttribute('open');
    }
  });
})();
