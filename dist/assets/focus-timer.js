function setupFocusTimer(timer) {
  const controls = timer.querySelector('[data-controls]');
  const gauge = timer.querySelector('[data-gauge]');
  const readout = timer.querySelector('[data-readout]');
  const status = timer.querySelector('[data-status]');
  const toggle = timer.querySelector('[data-toggle]');
  const reset = timer.querySelector('[data-reset]');
  const presets = Array.from(timer.querySelectorAll('input[name="duration"]'));
  const labels = timer.dataset;
  const millisecondsPerMinute = 60_000;

  let duration = Number(presets.find(preset => preset.checked).value) * millisecondsPerMinute;
  let remaining = duration;
  let mode = 'ready';
  let deadline = 0;
  let tickId;

  function renderTime() {
    const totalSeconds = Math.ceil(remaining / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const time = [minutes, seconds].map(value => String(value).padStart(2, '0')).join(':');

    if (readout.textContent !== time) {
      readout.textContent = time;
      readout.setAttribute('aria-label', `${minutes} ${minutes === 1 ? labels.minute : labels.minutes}, ${seconds} ${seconds === 1 ? labels.second : labels.seconds}`);
    }

    gauge.style.setProperty('--progress', `${100 * (1 - remaining / duration)}%`);
  }

  function renderControls() {
    status.textContent = labels[mode];
    const action = { ready: 'start', running: 'pause', paused: 'resume', complete: 'start' }[mode];
    toggle.textContent = labels[action];
    reset.disabled = mode === 'ready';
    presets.forEach(preset => { preset.disabled = mode === 'running'; });
  }

  function clearTick() {
    window.clearInterval(tickId);
    tickId = undefined;
  }

  function tick() {
    remaining = Math.max(0, deadline - performance.now());
    renderTime();
    if (remaining === 0) {
      clearTick();
      mode = 'complete';
      renderControls();
    }
  }

  function resetSession() {
    clearTick();
    remaining = duration;
    mode = 'ready';
    renderTime();
    renderControls();
  }

  presets.forEach(preset => preset.addEventListener('change', () => {
    duration = Number(preset.value) * millisecondsPerMinute;
    resetSession();
  }));

  reset.addEventListener('click', () => {
    resetSession();
    toggle.focus();
  });

  toggle.addEventListener('click', () => {
    if (mode === 'running') {
      tick();
      if (mode === 'complete') return;
      clearTick();
      mode = 'paused';
    } else {
      if (mode === 'complete') remaining = duration;
      deadline = performance.now() + remaining;
      mode = 'running';
      renderTime();
      tickId = window.setInterval(tick, 160);
    }
    renderControls();
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && mode === 'running') tick();
  });

  renderTime();
  renderControls();
  controls.hidden = false;
}

document.querySelectorAll('[data-timer]').forEach(setupFocusTimer);
