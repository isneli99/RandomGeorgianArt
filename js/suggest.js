  const form = document.getElementById('form'), send = document.getElementById('send'), status = document.getElementById('status');
  form.addEventListener('submit', async e => {
    e.preventDefault();
    send.disabled = true;
    status.textContent = RGAI18n.t('sending');
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      status.textContent = RGAI18n.t('sent');
    } catch (err) {
      status.textContent = RGAI18n.t('sendError');
    }
    send.disabled = false;
  });
