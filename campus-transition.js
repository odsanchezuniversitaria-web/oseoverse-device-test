// This small classic script runs before the campus modules or the entry form load.
(() => {
  const dialog = document.getElementById('scene-transition');
  const title = document.getElementById('transition-title');
  const detail = document.getElementById('transition-detail');
  const retry = dialog.querySelector('.transition-retry');
  const light = dialog.querySelector('.transition-light');
  const SLOW_MS = 6000;
  const TIMEOUT_MS = 22000;
  const labels = new Map([
    ['lobby', 'Entrando al lobby'],
    ['equinos', 'Entrando a Campus Equino'],
    ['odontologia', 'Entrando a Odontología veterinaria'],
    ['farmacologia', 'Entrando a Farmacología veterinaria'],
  ]);
  let slowTimer, timeoutTimer, description = '';

  const visible = () => dialog.hasAttribute('open');

  function clearTimers() {
    clearTimeout(slowTimer);
    clearTimeout(timeoutTimer);
  }

  function updateLinks() {
    const url = new URL(location.href);
    retry.href = url.href;
    light.hidden = url.searchParams.get('graphics') === 'light';
    url.searchParams.set('graphics', 'light');
    light.href = url.href;
  }

  function open() {
    document.documentElement.classList.add('scene-loading');
    if (visible()) return;
    try {
      if (typeof dialog.showModal === 'function') dialog.showModal();
    } catch {
      // Keep the same full-page cover in browsers that reject a modal dialog.
    }
    if (!visible()) dialog.setAttribute('open', '');
    title.focus({ preventScroll: true });
  }

  function paintDetail() {
    const hint = dialog.dataset.slow ? 'Esto está tardando más de lo habitual. Puedes esperar o volver a intentar.' : '';
    detail.textContent = [description, hint].filter(Boolean).join(' ');
  }

  function show(scene) {
    clearTimers();
    delete dialog.dataset.error;
    delete dialog.dataset.slow;
    title.textContent = labels.get(scene) || 'Cargando el campus';
    description = 'Preparando el campus.';
    paintDetail();
    updateLinks();
    open();
    slowTimer = setTimeout(() => {
      dialog.dataset.slow = 'true';
      paintDetail();
    }, SLOW_MS);
    timeoutTimer = setTimeout(() => {
      fail(light.hidden
        ? 'La sala está tardando demasiado. Vuelve a cargarla para intentarlo de nuevo.'
        : 'La sala está tardando demasiado. Puedes volver a cargarla o probar el modo ligero.');
    }, TIMEOUT_MS);
  }

  function phase(message) {
    if (!visible() || dialog.dataset.error) return;
    description = message || '';
    paintDetail();
  }

  function hide() {
    clearTimers();
    if (visible()) {
      try { if (typeof dialog.close === 'function') dialog.close(); } catch {}
      dialog.removeAttribute('open');
    }
    document.documentElement.classList.remove('scene-loading');
  }

  function fail(message, heading = 'No se pudo abrir la sala') {
    clearTimers();
    updateLinks();
    dialog.dataset.error = 'true';
    title.textContent = heading;
    detail.textContent = message || 'Vuelve a cargar para intentarlo de nuevo.';
    open();
  }

  dialog.addEventListener('cancel', event => event.preventDefault());
  for (const type of ['keydown', 'keyup']) {
    dialog.addEventListener(type, event => event.stopPropagation());
  }
  retry.addEventListener('click', event => {
    event.preventDefault();
    location.reload();
  });
  window.veticTransition = { show, phase, hide, fail, visible };
  // Promote the parser's non-modal, first-paint cover to the browser's top layer.
  dialog.removeAttribute('open');
  show(new URLSearchParams(location.search).get('scene') || 'lobby');
})();
