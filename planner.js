(() => {
  'use strict';

  const form = document.querySelector('#planner');
  if (!form) return;

  const gold = form.querySelector('#gold');
  const target = form.querySelector('#target');
  const result = form.querySelector('#result');
  if (!gold || !target || !result) return;

  const coins = new Intl.NumberFormat('en-US');
  const baseHintId = gold.getAttribute('aria-describedby') || 'gold-hint';
  const errorId = gold.dataset.error || 'gold-error';
  const errorEl = document.getElementById(errorId);
  const supportsUserInvalid =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('selector(:user-invalid)');
  const interacted = new WeakMap();

  const GLOVES = [
    { name: 'Ember Grip', price: 200 },
    { name: 'Frost Weave', price: 500 },
    { name: 'Forest Guard', price: 1000 },
    { name: 'Neon Pulse', price: 2000 },
    { name: 'Tidebreaker', price: 3500 },
    { name: 'Solar Forge', price: 6000 },
    { name: 'Void Walker', price: 10000 },
    { name: 'Elemental Prime', price: 15000 }
  ];

  const WISH_REWARD = 30;
  const SHIFT_REWARD = 40;

  function pluralize(count, singular, plural) {
    return count === 1 ? singular : plural;
  }

  function isFieldUserInvalid(el) {
    if (supportsUserInvalid) {
      return el.matches(':user-invalid');
    }
    return Boolean(interacted.get(el) && !el.validity.valid);
  }

  function syncValidation(el) {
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

  function highestAffordable(amount, excludePrice) {
    let best = null;
    for (let i = 0; i < GLOVES.length; i++) {
      const g = GLOVES[i];
      if (g.price <= amount && g.price !== excludePrice) {
        best = g;
      }
    }
    return best;
  }

  function nextTierAbove(price) {
    for (let i = 0; i < GLOVES.length; i++) {
      if (GLOVES[i].price > price) {
        return GLOVES[i];
      }
    }
    return null;
  }

  function gloveByPrice(price) {
    for (let i = 0; i < GLOVES.length; i++) {
      if (GLOVES[i].price === price) {
        return GLOVES[i];
      }
    }
    return { name: 'selected glove', price };
  }

  function update() {
    syncValidation(gold);

    const raw = gold.value.trim();
    const balance = gold.valueAsNumber;
    const targetPrice = Number(target.value);
    const chosen = gloveByPrice(targetPrice);

    if (gold.validity.badInput || gold.validity.stepMismatch) {
      result.textContent = 'Enter a whole coin amount without decimals.';
      return;
    }
    if (raw === '' || gold.validity.valueMissing || !Number.isFinite(balance)) {
      result.textContent = 'Enter your gold balance to compare prices.';
      return;
    }
    if (gold.validity.rangeUnderflow || gold.validity.rangeOverflow) {
      result.textContent = 'Enter a whole coin amount between 0 and ' + coins.format(Number(gold.max)) + '.';
      return;
    }

    const delta = balance - targetPrice;

    if (delta < 0) {
      const need = -delta;
      const wishes = Math.ceil(need / WISH_REWARD);
      const shifts = Math.ceil(need / SHIFT_REWARD);
      let msg =
        coins.format(need) +
        ' more gold needed for ' +
        chosen.name +
        '. That is about ' +
        coins.format(wishes) +
        ' Daily Fountain ' +
        pluralize(wishes, 'Wish', 'Wishes') +
        ' (' +
        WISH_REWARD +
        ' gold) or ' +
        coins.format(shifts) +
        ' average Guild mini-game ' +
        pluralize(shifts, 'shift', 'shifts') +
        ' (' +
        SHIFT_REWARD +
        ' gold).';

      const fallback = highestAffordable(balance, targetPrice);
      if (fallback) {
        msg += ' Right now you can already buy ' + fallback.name + ' (' + coins.format(fallback.price) + ' gold).';
      }
      result.textContent = msg;
      return;
    }

    let msg =
      'You can afford ' +
      chosen.name +
      '. ' +
      coins.format(delta) +
      ' gold left after purchase.';

    const extra = highestAffordable(delta, targetPrice);
    if (extra) {
      msg +=
        ' With ' +
        coins.format(delta) +
        ' gold left, you could also afford ' +
        extra.name +
        ' (' +
        coins.format(extra.price) +
        ' gold).';
    } else {
      const next = nextTierAbove(targetPrice);
      if (next && next.price > balance) {
        msg +=
          ' Save ' +
          coins.format(next.price - balance) +
          ' more gold instead to jump to ' +
          next.name +
          ' (' +
          coins.format(next.price) +
          ' gold).';
      } else if (!next) {
        msg += ' That covers the top glove tier with room to spare.';
      }
    }

    result.textContent = msg;
  }

  gold.addEventListener('blur', () => {
    interacted.set(gold, true);
    syncValidation(gold);
  });

  form.addEventListener('input', () => {
    update();
  });

  form.addEventListener('change', event => {
    if (event.target === gold) {
      interacted.set(gold, true);
    }
    update();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    interacted.set(gold, true);
    update();
    if (!gold.validity.valid) {
      gold.focus();
    }
  });

  window.addEventListener('pageshow', update);
  update();
})();
