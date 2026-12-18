/* edgeseason.com: переключатель языка, форма почты и иконка на экран. Сам скрипт других внешних запросов не делает; почта из формы уходит только по адресу из js/signup-config.js (RU: наш сервер в Яндекс Облаке, он передаёт её в Unisender; EN: Brevo).
   Язык при первом заходе выбирает маленький скрипт в <head> каждой страницы (по ?lang=, по прошлому выбору, по языку браузера). */
(function () {
  var root = document.documentElement;

  /* Язык задаёт только ссылка: edgeseason.com: русский, edgeseason.com/en/ (то есть ?lang=en): английский.
     Переключателя нет. Чтобы английский гость не попадал на русские страницы, внутренние ссылки получают ?lang=en. */
  function keepLang() {
    if (root.getAttribute('data-l') !== 'en') return;
    var a = document.querySelectorAll('a[href]');
    for (var i = 0; i < a.length; i++) {
      var h = a[i].getAttribute('href');
      if (!/^(\.\/|\.\.\/|privacy\.html|support\.html|index\.html)/.test(h) || /[?&]lang=/.test(h)) continue;
      var p = h.split('#'); a[i].setAttribute('href', p[0] + (p[0].indexOf('?') < 0 ? '?' : '&') + 'lang=en' + (p[1] ? '#' + p[1] : ''));
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', keepLang); else keepLang();

  function setLang(l, remember) {
    root.lang = l;
    root.setAttribute('data-l', l);
    var t = root.getAttribute('data-title-' + l);
    if (t) document.title = t;
    var mf = document.getElementById('mf'), awt = document.getElementById('awt');
    if (mf) mf.href = 'manifest-' + l + '.webmanifest';
    if (awt) awt.content = l === 'en' ? 'Season' : 'Сезон';
    if (msgKey) say(msgKey, /--err/.test(msg.className));
    setLoop(l);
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

  /* Игра в движении: петля из живого матча, без звука, по кругу. Ролик берётся своего языка (media/igra-ru|en).
     Если человек просил меньше движения (prefers-reduced-motion) или включил экономию трафика, ролик не грузится: остаётся кадр-постер. */
  var loopEl = document.getElementById('loop'), loopL = '';
  function setLoop(l) {
    if (!loopEl || loopL === l || !loopEl.canPlayType) return;
    var fig = loopEl.closest ? loopEl.closest('.play') : null;
    if (fig && fig.hidden) return; /* предпоказ придержан: ролик не грузим */
    var calm = false;
    try { calm = matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData); } catch (e) {}
    if (calm) return;
    loopL = l;
    loopEl.classList.remove('on');
    loopEl.muted = true;
    loopEl.src = 'media/igra-' + l + (loopEl.canPlayType('video/mp4; codecs="avc1.64001E"') ? '.mp4' : '.webm');
    loopEl.load();
    var pr = loopEl.play();
    if (pr && pr.catch) pr.catch(function () {});
  }
  if (loopEl) loopEl.addEventListener('playing', function () { loopEl.classList.add('on'); });

  /* Форма «Подарок первому составу» (раньше «Узнай о выходе первым»). Адрес и имена полей в js/signup-config.js (window.ES_SIGNUP), блок по языку страницы.
     Пока адреса нет, ничего не отправляется. Почта уходит только в сервис рассылки, на этой странице не хранится. */
  var form = document.getElementById('signup'), msg = document.getElementById('suMsg'), msgKey = '';
  var TXT = {
    ru: {
      soon: 'Скоро здесь можно будет оставить почту. А пока подпишись на каналы ниже.',
      email: 'Впиши почту.',
      bad: 'Похоже, в почте опечатка. Проверь, пожалуйста.',
      consent: 'Поставь галочку согласия, иначе письмо не придёт.',
      sent: 'Ты в составе. Проверь почту и подтверди подписку. Письмо может попасть в «Спам».',
      ded: 'Ты в составе. Проверь почту: там письмо от Деда. Нажми в нём кнопку, чтобы подтвердить.',
      busy: 'Слишком много попыток. Попробуй через несколько минут.',
      fail: 'Не получилось отправить. Проверь интернет и попробуй ещё раз.',
      step: 'Остался один шаг. В окошке ниже нажми «Получать письма», потом проверь почту: там письмо от Деда. Оно может попасть в «Спам».'
    },
    en: {
      soon: "Soon you'll be able to leave your email here. Meanwhile, follow our channels below.",
      email: 'Please enter an email.',
      bad: 'Looks like there is a typo in the email. Please check it.',
      consent: "Please tick the consent box, otherwise we can't send the email.",
      sent: "You're in. One email is coming, a week before launch. See you on the ice.",
      ded: "You're in. Check your inbox and confirm your subscription.",
      busy: 'Too many attempts. Please try again in a few minutes.',
      fail: "Couldn't send. Check your connection and try again.",
      step: "One more step. Finish in the box below."
    }
  };
  function lang() { return root.getAttribute('data-l') === 'en' ? 'en' : 'ru'; }
  function say(key, isErr) {
    msgKey = key;
    if (!msg) return;
    msg.textContent = key ? TXT[lang()][key] : '';
    msg.className = 'signup__msg' + (!key ? '' : isErr ? ' signup__msg--err' : key === 'soon' ? ' signup__msg--info' : ' signup__msg--ok');
  }
  function mark(el, bad) { if (el) { if (bad) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); } }

  function sendTo(cfg, email) {
    var f = cfg.fields || {}, v = cfg.values || {}, out = document.createElement('form');
    out.method = 'post';
    out.action = cfg.action;
    out.acceptCharset = 'UTF-8';
    out.target = cfg.target === 'page' ? '_self' : 'signupFrame';
    /* target "show": сервис рассылки после отправки показывает свою страницу (проверка «я не робот» и кнопка),
       поэтому окошко с ответом сервиса надо показать, иначе подписка не дойдёт до конца. */
    var fr = document.querySelector('iframe[name="signupFrame"]');
    if (fr) {
      var show = cfg.target === 'show';
      fr.hidden = !show;
      fr.classList.toggle('signup__frame--on', show);
      if (show) { fr.removeAttribute('aria-hidden'); fr.removeAttribute('tabindex'); fr.title = lang() === 'en' ? 'Confirm subscription' : 'Подтверждение подписки'; }
      else { fr.setAttribute('aria-hidden', 'true'); fr.setAttribute('tabindex', '-1'); }
    }
    out.hidden = true;
    function add(name, value) {
      if (!name) return;
      var i = document.createElement('input');
      i.type = 'hidden'; i.name = name; i.value = value;
      out.appendChild(i);
    }
    add(f.email, email);
    add(f.consent, v.consent || 'yes');
    add(f.honeypot, '');
    var ex = cfg.extra || {};
    for (var k in ex) if (Object.prototype.hasOwnProperty.call(ex, k)) add(k, String(ex[k]));
    document.body.appendChild(out);
    out.submit();
    setTimeout(function () { if (out.parentNode) out.parentNode.removeChild(out); }, 1000);
  }

  /* target "fetch": почта уходит обычным запросом на наш сервер (без окошка и без проверки «я не робот»),
     сервер сам передаёт её в сервис рассылки, а тот шлёт письмо-подтверждение. Ответ сервера виден, поэтому ошибки показываем. */
  function sendFetch(cfg, email, hpValue, btn) {
    if (btn) btn.disabled = true;
    var f = cfg.fields || {}, body = encodeURIComponent(f.email || 'email') + '=' + encodeURIComponent(email);
    if (f.honeypot) body += '&' + encodeURIComponent(f.honeypot) + '=' + encodeURIComponent(hpValue || '');
    /* простой запрос (form-urlencoded) не требует предварительной проверки CORS */
    fetch(cfg.action, { method: 'POST', mode: 'cors', credentials: 'omit', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: 'service' }; }); })
      .then(function (j) {
        if (j && j.ok) { form.reset(); say('ded', false); return; }
        var e = j && j.error;
        if (e === 'bad_email') { mark(em, true); say('bad', true); em.focus(); return; }
        say(e === 'too_many' ? 'busy' : 'fail', true);
      })
      .catch(function () { say('fail', true); })
      .then(function () { if (btn) btn.disabled = false; });
  }

  if (form) {
    var em = form.querySelector('#suEmail'), ok = form.querySelector('input[name="consent"]'),
        hp = form.querySelector('#suHp');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var all = window.ES_SIGNUP || {}, cfg = all[lang()] || {};
      if (!cfg.action) { say('soon', false); return; }

      var email = (em.value || '').trim();
      mark(em, false); mark(ok, false);
      if (!email) { mark(em, true); say('email', true); em.focus(); return; }
      if (email.length > 254 || !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[^\s@.]{2,}$/.test(email)) { mark(em, true); say('bad', true); em.focus(); return; }
      if (!ok.checked) { mark(ok, true); say('consent', true); ok.focus(); return; }

      /* Бот заполнил невидимое поле: ничего не отправляем. */
      if (hp && hp.value) { form.reset(); say('sent', false); return; }

      if (cfg.target === 'fetch') { sendFetch(cfg, email, '', form.querySelector('.signup__go')); return; }
      sendTo(cfg, email);
      form.reset();
      say(cfg.target === 'show' ? 'step' : 'sent', false);
    });
  }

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
