const form = document.querySelector('#planner');
const gold = form.querySelector('#gold');
const target = form.querySelector('#target');
const result = form.querySelector('#result');
const coins = new Intl.NumberFormat('en-US');

function update() {
  const balance = gold.valueAsNumber;
  const delta = balance - Number(target.value);
  if (gold.validity.badInput || gold.validity.stepMismatch) {
    result.textContent = 'Use whole coins, without decimals.';
  } else if (!Number.isFinite(balance)) {
    result.textContent = 'Enter your gold balance to compare prices.';
  } else if (gold.validity.rangeUnderflow || gold.validity.rangeOverflow) {
    result.textContent = 'Enter a balance from 0 to ' + coins.format(gold.max) + ' gold.';
  } else if (delta < 0) {
    result.textContent = coins.format(-delta) + ' more gold needed.';
  } else {
    result.textContent = 'You can afford it! ' + coins.format(delta) + ' gold left after purchase.';
  }
}
form.addEventListener('input', update);
form.addEventListener('change', update);
form.addEventListener('submit', event => {
  event.preventDefault();
  update();
});
window.addEventListener('pageshow', update);
update();
