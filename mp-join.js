(() => {
  'use strict';

  const form = document.querySelector('#mp-join-form');
  const roomInput = document.querySelector('#room-code');
  const checkBtn = document.querySelector('#mp-check-btn');
  const statusOut = document.querySelector('#mp-status-out');
  const formLive = document.querySelector('#mp-form-live');

  const HEALTH_URL = 'https://elemental-run-mp.onrender.com/healthz';
  const TIMEOUT_MS = 10000;
  const PLAY_URL = '/elemental-run-browser-v1.3/play.html?room=';
  const ROOM_PATTERN = /^[A-Z0-9]{4,8}$/;

  const supportsUserInvalid =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('selector(:user-invalid)');
  const interacted = new WeakMap();

  function announce(message) {
    if (!formLive) return;
    formLive.textContent = '';
    requestAnimationFrame(() => {
      formLive.textContent = message;
    });
  }

  function isFieldUserInvalid(el) {
    if (supportsUserInvalid) {
      return el.matches(':user-invalid');
    }
    return Boolean(interacted.get(el) && !el.validity.valid);
  }

  function syncValidation(el) {
    const baseHintId = el.dataset.hint || 'room-hint';
    const errorId = el.dataset.error || 'room-error';
    const errorEl = document.getElementById(errorId);
    const showError = isFieldUserInvalid(el);

    el.setAttribute('aria-invalid', showError ? 'true' : 'false');
    if (showError && errorEl) {
      el.setAttribute('aria-describedby', baseHintId + ' ' + errorId);
    } else {
      el.setAttribute('aria-describedby', baseHintId);
    }
    if (!supportsUserInvalid) {
      el.classList.toggle('user-invalid-fallback', showError);
    }
  }

  function normalizeRoomInput(el) {
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const upper = el.value.toUpperCase();
    if (upper !== el.value) {
      el.value = upper;
      if (typeof start === 'number' && typeof end === 'number') {
        try {
          el.setSelectionRange(start, end);
        } catch {
          // Ignore selection errors on unsupported input states
        }
      }
    }
  }

  if (form && roomInput) {
    roomInput.dataset.hint = roomInput.getAttribute('aria-describedby') || 'room-hint';

    roomInput.addEventListener('input', () => {
      normalizeRoomInput(roomInput);
      syncValidation(roomInput);
    });

    roomInput.addEventListener('blur', () => {
      normalizeRoomInput(roomInput);
      interacted.set(roomInput, true);
      syncValidation(roomInput);
    });

    form.addEventListener('submit', event => {
      event.preventDefault();
      roomInput.value = roomInput.value.trim().toUpperCase();
      interacted.set(roomInput, true);

      const code = roomInput.value;
      const valid = ROOM_PATTERN.test(code) && roomInput.validity.valid;
      syncValidation(roomInput);

      if (!valid) {
        roomInput.setAttribute('aria-invalid', 'true');
        roomInput.setAttribute('aria-describedby', (roomInput.dataset.hint || 'room-hint') + ' ' + (roomInput.dataset.error || 'room-error'));
        if (!supportsUserInvalid) {
          roomInput.classList.add('user-invalid-fallback');
        }
        announce('Error: Enter a 4 to 8 character room code using only letters and numbers.');
        roomInput.focus();
        return;
      }

      window.location.assign(PLAY_URL + encodeURIComponent(code));
    });

    window.addEventListener('pageshow', () => {
      roomInput.setAttribute('aria-invalid', 'false');
      roomInput.setAttribute('aria-describedby', roomInput.dataset.hint || 'room-hint');
    });
  }

  if (checkBtn && statusOut) {
    let activeController = null;

    checkBtn.addEventListener('click', async () => {
      if (activeController) {
        activeController.abort();
      }

      const ctrl = new AbortController();
      activeController = ctrl;
      let timedOut = false;

      const timer = setTimeout(() => {
        timedOut = true;
        ctrl.abort();
      }, TIMEOUT_MS);

      checkBtn.disabled = true;
      checkBtn.setAttribute('aria-busy', 'true');
      statusOut.dataset.state = 'checking';
      statusOut.textContent = 'Status: Checking server...';

      try {
        const res = await fetch(HEALTH_URL, {
          mode: 'cors',
          cache: 'no-store',
          signal: ctrl.signal
        });

        if (activeController !== ctrl) return;

        if (res.ok) {
          statusOut.dataset.state = 'online';
          statusOut.textContent = 'Status: Online';
        } else if (res.status === 502 || res.status === 503 || res.status === 504) {
          statusOut.dataset.state = 'waking';
          statusOut.textContent = 'Status: Waking up — try again in 20s';
        } else {
          statusOut.dataset.state = 'offline';
          statusOut.textContent = 'Status: Unavailable';
        }
      } catch (err) {
        if (activeController !== ctrl) return;

        if (timedOut || (err && err.name === 'AbortError')) {
          statusOut.dataset.state = 'waking';
          statusOut.textContent = 'Status: Waking up — try again in 20s';
        } else {
          statusOut.dataset.state = 'offline';
          statusOut.textContent = 'Status: Unavailable';
        }
      } finally {
        clearTimeout(timer);
        if (activeController === ctrl) {
          activeController = null;
          checkBtn.disabled = false;
          checkBtn.removeAttribute('aria-busy');
        }
      }
    });
  }
})();
