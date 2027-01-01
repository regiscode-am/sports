(() => {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  const T = {
    hy: { title: 'Տեղադրեք հավելվածը', text: 'sportgruops.am-ը միշտ ձեր հեռախոսում', btn: 'Տեղադրել', close: 'Փակել',
      ios: 'Սեղմեք «Կիսվել» (Share) կոճակը, հետո՝ «Ավելացնել հիմնական էկրանին» (Add to Home Screen)։ Եթե չկա, բացեք կայքը Safari-ով։',
      android: 'Բացեք բրաուզերի ⋮ ընտրացանկը և ընտրեք «Տեղադրել հավելվածը» կամ «Ավելացնել հիմնական էկրանին»։ Եթե չկա, բացեք կայքը Chrome-ով։' },
    en: { title: 'Install the app', text: 'Keep sportgruops.am on your phone', btn: 'Install', close: 'Close',
      ios: 'Tap the Share button, then "Add to Home Screen". If you don\'t see it, open the site in Safari.',
      android: 'Open the browser ⋮ menu and choose "Install app" or "Add to Home screen". If you don\'t see it, open the site in Chrome.' },
    ru: { title: 'Установите приложение', text: 'sportgruops.am всегда в вашем телефоне', btn: 'Установить', close: 'Закрыть',
      ios: 'Нажмите «Поделиться», затем «На экран „Домой“». Если такого пункта нет, откройте сайт в Safari.',
      android: 'Откройте меню браузера ⋮ и выберите «Установить приложение» или «Добавить на главный экран». Если такого пункта нет, откройте сайт в Chrome.' }
  };

  const ua = navigator.userAgent;
  const ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /android/i.test(ua);
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  let prompt = null, box = null;

  // «Փակել» սեղմելուց հետո 3 օր չի երևում
  const hidden = () => { try { return Date.now() < +localStorage.getItem('pwaHide'); } catch (e) { return false; } };
  const hide = () => { try { localStorage.setItem('pwaHide', Date.now() + 3 * 864e5); } catch (e) {} if (box) box.remove(); box = null; };

  function text() {
    if (!box) return;
    const d = T[document.documentElement.lang] || T.hy;
    box.querySelector('b').textContent = d.title;
    box.querySelector('p').textContent = prompt ? d.text : (ios ? d.ios : d.android);
    const go = box.querySelector('.go');
    go.textContent = d.btn;
    go.style.display = prompt ? '' : 'none';
    box.querySelector('.no').setAttribute('aria-label', d.close);
  }

  function show() {
    if (installed || hidden()) return;
    if (!box) {
      box = document.createElement('div');
      box.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));max-width:480px;margin:auto;z-index:100;display:flex;gap:12px;align-items:center;padding:12px;background:#fff;color:#1E3A8A;border:2px solid #F97316;border-radius:16px;box-shadow:0 10px 30px #0f172a40';
      box.innerHTML = '<img src="icon-192.png" alt="" style="width:48px;height:48px;flex:none">' +
        '<div style="flex:1;min-width:0"><b style="display:block;font-size:15px"></b><p style="margin:2px 0 0;font-size:13px;line-height:1.4;color:#475569"></p></div>' +
        '<button type="button" class="go" style="flex:none;border:0;border-radius:10px;padding:10px 12px;background:#F97316;color:#fff;font:700 13px inherit;cursor:pointer"></button>' +
        '<button type="button" class="no" style="flex:none;align-self:flex-start;border:0;background:none;font-size:22px;line-height:1;color:#64748b;cursor:pointer">×</button>';
      box.querySelector('.no').onclick = hide;
      box.querySelector('.go').onclick = async () => {
        if (!prompt) return;
        prompt.prompt();
        await prompt.userChoice;
        prompt = null;
        hide();
      };
      document.body.appendChild(box);
    }
    text();
  }

  addEventListener('beforeinstallprompt', e => { e.preventDefault(); prompt = e; show(); });
  addEventListener('appinstalled', hide);
  new MutationObserver(text).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  if (ios || android) setTimeout(show, 3000);
})();
