// Behaviour for the pages in pages.mjs. Which barriers are on is written on <body data-bugs="...">.
const bug = (name) => document.body.dataset.bugs.split(' ').includes(name);
const $ = (selector) => document.querySelector(selector);
const say = (text) => { $('#toast').textContent = text; };

// ---- /products: add to cart, save, search with suggestions, sort menu
document.querySelectorAll('[data-add]').forEach((button) => button.addEventListener('click', () => {
  addToCart(Number(button.dataset.add));
  say(`${PLANTS[button.dataset.add][0]} added to cart`);
}));
document.querySelectorAll('.save').forEach((button) => button.addEventListener('click', () => {
  button.setAttribute('aria-pressed', String(button.getAttribute('aria-pressed') !== 'true'));
}));

const search = $('#search');
if (search) {
  const list = $('#suggestions');
  let active = -1;
  const options = () => [...list.children];
  const close = () => { list.hidden = true; active = -1; search.setAttribute('aria-expanded', 'false'); search.removeAttribute('aria-activedescendant'); };
  const mark = (i) => {
    active = i;
    options().forEach((option, n) => option.setAttribute('aria-selected', String(n === i)));
    if (!bug('search-silent')) search.setAttribute('aria-activedescendant', options()[i].id);
  };
  const choose = (option) => { search.value = option.textContent; close(); };
  search.addEventListener('input', () => {
    const text = search.value.trim().toLowerCase();
    const found = text ? Object.values(PLANTS).map(([name]) => name).filter((name) => name.toLowerCase().includes(text)) : [];
    list.innerHTML = found.map((name, i) => `<li role="option" id="option-${i}" aria-selected="false">${name}</li>`).join('');
    if (!found.length) close(); else { list.hidden = false; active = -1; search.setAttribute('aria-expanded', 'true'); }
    if (!bug('search-silent')) $('#search-status').textContent = text ? `${found.length} ${found.length === 1 ? 'suggestion' : 'suggestions'}` : '';
  });
  search.addEventListener('keydown', (event) => {
    const count = list.hidden ? 0 : options().length;
    if (event.key === 'Escape') close();
    if (event.key === 'ArrowDown' && count) { event.preventDefault(); mark((active + 1) % count); }
    if (event.key === 'ArrowUp' && count) { event.preventDefault(); mark((active + count - 1) % count); }
    if (event.key === 'Enter' && active >= 0) { event.preventDefault(); choose(options()[active]); }
  });
  list.addEventListener('mousedown', (event) => { event.preventDefault(); const option = event.target.closest('li'); if (option) choose(option); });
  search.addEventListener('blur', close);
}

const sort = $('#sort');
if (sort) {
  const menu = $('#sort-menu');
  const items = [...menu.children];
  const show = (i) => { menu.hidden = false; sort.setAttribute('aria-expanded', 'true'); if (!bug('menu-no-arrows')) items[i].focus(); };
  const hide = () => { menu.hidden = true; sort.setAttribute('aria-expanded', 'false'); sort.focus(); };
  const pick = (item) => {
    items.forEach((other) => other.setAttribute('aria-checked', String(other === item)));
    const cards = [...$('.grid').children];
    const by = { name: (a, b) => a.dataset.name.localeCompare(b.dataset.name), low: (a, b) => a.dataset.price - b.dataset.price, high: (a, b) => b.dataset.price - a.dataset.price }[item.dataset.sort];
    $('.grid').append(...cards.sort(by));
    hide();
    say(`Sorted by ${item.textContent.toLowerCase()}`);
  };
  sort.addEventListener('click', () => (menu.hidden ? show(0) : hide()));
  sort.addEventListener('keydown', (event) => { if (event.key === 'ArrowDown' && !bug('menu-no-arrows')) { event.preventDefault(); show(0); } });
  menu.addEventListener('click', (event) => { const item = event.target.closest('li'); if (item) pick(item); });
  if (!bug('menu-no-arrows')) menu.addEventListener('keydown', (event) => {
    const i = items.indexOf(document.activeElement);
    const go = { ArrowDown: (i + 1) % items.length, ArrowUp: (i + items.length - 1) % items.length, Home: 0, End: items.length - 1 }[event.key];
    if (go !== undefined) { event.preventDefault(); items[go].focus(); }
    if (event.key === 'Escape') hide();
    if (event.key === 'Tab') { menu.hidden = true; sort.setAttribute('aria-expanded', 'false'); }
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); pick(items[i]); }
  });
}

// ---- /checkout and /login: forms
const RULES = {
  email: [/^\S+@\S+\.\S+$/, 'Enter an email address like name@example.com'],
  name: [/\S/, 'Enter your full name'], street: [/\S/, 'Enter your street and house number'], city: [/\S/, 'Enter your city'], postcode: [/^[A-Za-z0-9 -]{3,10}$/, 'Enter a postcode like 10115'],
  'billing-street': [/\S/, 'Enter your billing street'], 'billing-city': [/\S/, 'Enter your billing city'], 'billing-postcode': [/^[A-Za-z0-9 -]{3,10}$/, 'Enter a billing postcode like 10115'],
  password: [/\S/, 'Enter your password'],
};
function check(form) {
  const bad = [...form.querySelectorAll('input[name]')].filter((input) => RULES[input.name] && !RULES[input.name][0].test(input.value));
  form.querySelectorAll('input').forEach((input) => { input.classList.remove('bad'); input.removeAttribute('aria-invalid'); });
  form.querySelectorAll('.error').forEach((error) => error.remove());
  $('#summary').innerHTML = '';
  if (bug('silent-errors')) { bad.forEach((input) => input.classList.add('bad')); return !bad.length; } // a red border and nothing else
  for (const input of bad) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', `${input.id}-error`);
    input.insertAdjacentHTML('afterend', `<p class="error" id="${input.id}-error">${RULES[input.name][1]}</p>`);
  }
  if (bad.length) {
    $('#summary').innerHTML = `<div class="summary"><h2 tabindex="-1">There ${bad.length === 1 ? 'is 1 problem' : `are ${bad.length} problems`} with your form</h2><ul>${bad.map((input) => `<li><a href="#${input.id}">${RULES[input.name][1]}</a></li>`).join('')}</ul></div>`;
    $('#summary h2').focus();
  }
  return !bad.length;
}
function done(heading, text) {
  $('main').innerHTML = `<h1 tabindex="-1">${heading}</h1><p>${text}</p><p><a href="/products">Back to all plants</a></p>`;
  document.title = `${heading} | Grow Shop`;
  $('h1').focus();
}
$('#checkout-form')?.addEventListener('submit', (event) => {
  event.preventDefault();
  if (check(event.target)) { saveCart([]); done('Order placed', 'Thank you. We sent the details to your email.'); }
});
$('#login-form')?.addEventListener('submit', (event) => { event.preventDefault(); if (check(event.target)) done('You are signed in', 'Welcome back.'); });
if (bug('no-paste')) $('#password')?.addEventListener('paste', (event) => event.preventDefault());
$('#show-password')?.addEventListener('click', (event) => {
  const hidden = $('#password').type === 'password';
  $('#password').type = hidden ? 'text' : 'password';
  event.target.setAttribute('aria-pressed', String(hidden));
});

// ---- /account: tabs, and a page change without a page load
const tabs = [...document.querySelectorAll('[role=tab]')];
function select(tab) {
  tabs.forEach((other) => {
    const on = other === tab;
    other.classList.toggle('on', on);
    if (!bug('tabs-no-state')) { other.setAttribute('aria-selected', String(on)); other.tabIndex = on ? 0 : -1; }
    $(`#${other.getAttribute('aria-controls')}`).hidden = !on;
  });
  tab.focus();
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => select(tab));
  if (!bug('tabs-no-state')) tab.addEventListener('keydown', (event) => {
    const go = { ArrowRight: (i + 1) % tabs.length, ArrowLeft: (i + tabs.length - 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key];
    if (go !== undefined) { event.preventDefault(); select(tabs[go]); }
  });
});
$('#start-return')?.addEventListener('click', (event) => {
  event.preventDefault();
  history.pushState({}, '', '/account/return');
  $('main').innerHTML = '<h1 tabindex="-1">Return an order</h1><p>Send the plant back within 30 days. Pack it upright, with the pot in a bag.</p>';
  if (bug('silent-page-change')) return; // the screen changed, but nothing tells a screen reader
  document.title = 'Return an order | Grow Shop';
  $('h1').focus();
});
