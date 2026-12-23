// Header menu on small screens
const menuBtn = document.querySelector('.top__menu'), menu = document.querySelector('#menu');
if (menuBtn && menu) {
  const toggle = (open) => { menu.classList.toggle('open', open); menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? 'Close' : 'Menu'; };
  menuBtn.addEventListener('click', () => toggle(menuBtn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { toggle(false); menuBtn.focus(); } });
}

// Example tabs. Without this script every example stays visible.
document.querySelectorAll('[data-tabs]').forEach((box) => {
  const tabs = [...box.querySelectorAll('[role=tab]')], panels = [...box.querySelectorAll('[role=tabpanel]')];
  const show = (n, focus) => {
    tabs.forEach((t, i) => { t.setAttribute('aria-selected', i === n); t.tabIndex = i === n ? 0 : -1; });
    panels.forEach((p, i) => { p.hidden = i !== n; });
    if (focus) tabs[n].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (step) { e.preventDefault(); show((i + step + tabs.length) % tabs.length, true); }
    });
  });
  show(0);
});

// Contact form, delivered by a Google Apps Script in the owner's account.
document.querySelectorAll('form[data-mail]').forEach((form) => {
  const status = form.querySelector('.status'), btn = form.querySelector('button');
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    btn.disabled = true;
    status.className = 'status wide';
    status.textContent = 'Sending your message.';
    try {
      const r = await fetch(form.action, { method: 'POST', body: new URLSearchParams(new FormData(form)), signal: AbortSignal.timeout(20000) });
      const j = await r.json();
      if (!r.ok || String(j.success) !== 'true') throw new Error(j.message);
      status.classList.add('ok');
      status.textContent = 'Thank you. Your message is sent. You will get a reply by email.';
      form.reset();
    } catch {
      // Never lose a message: offer the same text as a ready-made email.
      const d = new FormData(form);
      const link = document.createElement('a');
      link.href = 'mailto:' + form.dataset.mail + '?subject=' + encodeURIComponent(d.get('service')) + '&body=' + encodeURIComponent(d.get('message') + '\n\n' + d.get('name') + '\n' + d.get('email'));
      link.textContent = 'Send it by email instead';
      status.classList.add('bad');
      status.replaceChildren('The form could not confirm your message. ', link, ' or write to ' + form.dataset.mail + '.');
    }
    btn.disabled = false;
  });
});
