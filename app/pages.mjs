// The pages of Grow Shop, apart from the product page (that one is in server.mjs).
// Each page lists the barriers you can switch on with ?bug=<name>. Without ?bug= every page is accessible.

const PLANTS = [[1, 'Monstera', 24], [2, 'Snake plant', 18], [3, 'Peace lily', 21], [4, 'Pothos', 12], [5, 'Fiddle leaf fig', 45], [6, 'Aloe vera', 15]];
const CART_BARRIERS = ['cart-trap', 'cart-focus', 'cart-no-name'];
const cartIcon = '<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#14532d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h10.2L20 7H6"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="16" cy="19.5" r="1.4"/></svg>';

/** The cart. cart-trap: no way out with a keyboard. cart-focus: focus stays behind. cart-no-name: icon buttons have no name. */
export function cartDialog(on) {
  const bugs = CART_BARRIERS.filter(on).join(' ');
  const inside = `<h2 id="cart-title" tabindex="-1">Your cart</h2><div class="items"></div>`;
  return on('cart-trap')
    ? `<div class="cart" id="cart-dialog" role="dialog" aria-modal="true" aria-labelledby="cart-title" data-bugs="${bugs}" hidden>${inside}<div class="row"><a href="/checkout">Go to checkout</a><div class="close">Close</div></div></div>`
    : `<dialog class="cart" id="cart-dialog" aria-labelledby="cart-title" data-bugs="${bugs}">${inside}<div class="row"><a href="/checkout">Go to checkout</a><button type="button" class="close">Close</button></div></dialog>`;
}

function layout(on, { title, path, main, css = '' }) {
  const link = (href, text) => `<li><a href="${href}"${href === path ? ' aria-current="page"' : ''}>${text}</a></li>`;
  const styles = [
    css,
    on('sticky-header') && 'html{scroll-padding-top:0} header{min-height:150px}',
    on('shadow-focus') && ':focus-visible,header :focus-visible{outline:none;box-shadow:0 0 0 4px #1d4ed8} header :focus-visible{box-shadow:0 0 0 4px #fff}',
  ].filter(Boolean).join('\n');
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Grow Shop</title>
<link rel="stylesheet" href="/style.css"><link rel="stylesheet" href="/cart.css">${styles ? `<style>${styles}</style>` : ''}</head>
<body data-bugs="${ALL.filter(on).join(' ')}">
${on('no-skip-link') ? '' : '<a class="skip" href="#main">Skip to main content</a>'}
<header><strong>Grow Shop</strong><nav aria-label="Main"><ul>${link('/products', 'Plants')}${link('/care', 'Care guides')}${link('/account', 'Account')}${link('/login', 'Sign in')}</ul></nav>
<button class="icon" id="cart" type="button" aria-label="Cart">${cartIcon}</button></header>
<main id="main" tabindex="-1">${main}</main>
<footer><p>Questions? Email <a href="mailto:help@growshop.example">help@growshop.example</a></p></footer>
${cartDialog(on)}
<div class="toast" id="toast" role="status"></div>
<script src="/cart.js"></script><script src="/shop.js"></script>
</body></html>`;
}

const home = (on) => layout(on, {
  title: 'House plants, delivered', path: '/',
  css: on('ignores-motion') ? '@media (prefers-reduced-motion:reduce){.sway{animation:sway 3s ease-in-out infinite}}' : '',
  main: `<div class="hero"><div><h1>House plants, delivered</h1><p>Healthy plants for homes with little light and less time.</p><a class="btn" href="/products">See all plants</a></div>
<img class="sway" src="/img/monstera.svg" alt=""></div>
<h2>Why Grow Shop</h2><ul><li>Free delivery in 2 to 3 days</li><li>30 days to send a plant back</li><li>A care guide with every order</li></ul>`,
});

function products(on) {
  const heart = '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 20s-7-4.4-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.6 12 20 12 20z"/></svg>';
  const card = ([id, name, price], i) => `<li class="card" data-name="${name}" data-price="${price}"><img src="/img/monstera.svg" alt="">
<${on('dropped-heading') ? 'div class="name"' : 'h2'}><a href="/products/${id}">${name}</a></${on('dropped-heading') ? 'div' : 'h2'}><p>$${price}.00</p>
<button type="button" class="btn" data-add="${id}" aria-label="${on('wrong-label') ? `Item ${i + 1}` : `Add to cart: ${name}`}">Add to cart</button>
<button type="button" class="save" aria-pressed="false" aria-label="Save ${name}">${heart}</button></li>`;
  return layout(on, {
    title: 'Plants', path: '/products',
    css: [
      on('no-reflow') && 'main{width:980px;max-width:none}',
      on('clipped-text') && '.card p,.card h2{height:24px;overflow:hidden;line-height:24px}',
      on('tiny-targets') && '.save{width:18px;height:18px;border-radius:4px;right:6px;top:6px} .save svg{width:12px;height:12px} .card .save+.save{top:26px}',
    ].filter(Boolean).join('\n'),
    main: `<h1>Plants</h1>
<div class="tools"><div class="search"><label for="search">Search plants</label>
<input type="search" id="search" role="combobox" autocomplete="off" aria-expanded="false" aria-controls="suggestions" aria-autocomplete="list">
<ul class="options" id="suggestions" role="listbox" aria-label="Plants" hidden></ul><div class="hint" id="search-status" role="status"></div></div>
<div class="menu"><button type="button" class="btn light" id="sort" aria-haspopup="menu" aria-expanded="false" aria-controls="sort-menu">Sort</button>
<ul id="sort-menu" role="menu" aria-label="Sort" hidden><li role="menuitemradio" tabindex="-1" aria-checked="true" data-sort="name">Name</li><li role="menuitemradio" tabindex="-1" aria-checked="false" data-sort="low">Lowest price</li><li role="menuitemradio" tabindex="-1" aria-checked="false" data-sort="high">Highest price</li></ul></div></div>
<ul class="grid">${PLANTS.map((plant, i) => {
      const html = card(plant, i);
      return on('tiny-targets') ? html.replace('</li>', `<button type="button" class="save" aria-pressed="false" aria-label="Compare ${plant[1]}">${heart}</button></li>`) : html;
    }).join('\n')}</ul>`,
  });
}

const plant = ([id, name, price]) => (on) => layout(on, {
  title: name, path: `/products/${id}`,
  main: `<h1>${name}</h1><p>$${price}.00. Free delivery in 2 to 3 days.</p><button type="button" class="btn" data-add="${id}">Add to cart</button>`,
});

function field(on, { id, label, type = 'text', autocomplete, hint }) {
  const auto = on('no-autocomplete') ? '' : ` autocomplete="${autocomplete}"`;
  return on('placeholder-label')
    ? `<div class="field"><input type="${type}" id="${id}" name="${id}" placeholder="${label}"${auto}></div>`
    : `<div class="field"><label for="${id}">${label}${hint ? ` <span class="hint">${hint}</span>` : ''}</label><input type="${type}" id="${id}" name="${id}"${auto}></div>`;
}

const checkout = (on) => layout(on, {
  title: 'Checkout', path: '/checkout',
  main: `<h1>Checkout</h1><p>All fields are required.</p><div id="summary"></div>
<form id="checkout-form" novalidate><fieldset><legend>Contact</legend>
${field(on, { id: 'name', label: 'Full name', autocomplete: 'name' })}
${field(on, { id: 'email', label: 'Email', type: 'email', autocomplete: 'email', hint: 'We send the receipt here' })}</fieldset>
<fieldset><legend>Delivery address</legend>
${field(on, { id: 'street', label: 'Street and house number', autocomplete: 'shipping street-address' })}
${field(on, { id: 'city', label: 'City', autocomplete: 'shipping address-level2' })}
${field(on, { id: 'postcode', label: 'Postcode', autocomplete: 'shipping postal-code' })}</fieldset>
<fieldset><legend>Billing address</legend>${on('ask-twice')
    ? ['street', 'city', 'postcode'].map((id) => field(on, { id: `billing-${id}`, label: { street: 'Billing street', city: 'Billing city', postcode: 'Billing postcode' }[id], autocomplete: { street: 'billing street-address', city: 'billing address-level2', postcode: 'billing postal-code' }[id] })).join('\n')
    : '<p><label><input type="checkbox" checked name="same"> Same as the delivery address</label></p>'}</fieldset>
<button class="btn">Place order</button></form>`,
});

const login = (on) => layout(on, {
  title: 'Sign in', path: '/login',
  main: `<h1>Sign in</h1><div id="summary"></div><form id="login-form" novalidate>
${field(on, { id: 'email', label: 'Email', type: 'email', autocomplete: 'username' })}
${field(on, { id: 'password', label: 'Password', type: 'password', autocomplete: 'current-password' })}
<p><button type="button" class="btn light" id="show-password" aria-pressed="false">Show password</button></p>
${on('puzzle') ? '<div class="field"><label for="puzzle">To show you are human, type the answer: 7 times 8, minus 15</label><input type="text" id="puzzle"></div>' : ''}
<button class="btn">Sign in</button></form>`,
});

function care(on) {
  const guide = (topic) => (on('read-more') ? `<a href="/care#${topic}">Read more</a>` : `<a href="/care#${topic}">Read the ${topic} guide</a>`);
  const h2 = on('skipped-heading') ? 'h4' : 'h2';
  const rows = [['Monstera', 'Every 7 days', 'Every 14 days'], ['Snake plant', 'Every 14 days', 'Every 30 days'], ['Pothos', 'Every 7 days', 'Every 10 days']];
  const table = on('table-no-headers')
    ? `<table><tr class="head"><td>Plant</td><td>Summer</td><td>Winter</td></tr>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</table>`
    : `<table><caption>How often to water</caption><thead><tr><th scope="col">Plant</th><th scope="col">Summer</th><th scope="col">Winter</th></tr></thead><tbody>${rows.map(([first, ...rest]) => `<tr><th scope="row">${first}</th>${rest.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  return layout(on, {
    title: 'Care guides', path: '/care',
    main: `<h1>Care guides</h1><p>Short guides for the plants we sell.</p>
<ul>${['watering', 'light', 'soil', 'pots', 'pests'].map((topic) => `<li>Everything about ${topic}. ${guide(topic)}</li>`).join('')}</ul>
<${h2} id="watering">Watering</${h2}>${table}
<video controls preload="metadata" aria-label="How to water a Monstera"><source src="/media/watering.webm" type="video/webm">${on('no-captions') ? '' : '<track kind="captions" src="/media/watering.vtt" srclang="en" label="English" default>'}</video>
<${h2} id="light">Light</${h2}><p>Most of our plants like a bright room without direct sun.</p>
<${h2} id="soil">Soil</${h2}><p>Use loose soil that dries between waterings. Growers in Valencia say: <q${on('no-part-lang') ? '' : ' lang="es"'}>menos agua, más raíces</q> (less water, more roots).</p>
<${h2} id="pots">Pots</${h2}><p>Pick a pot with a hole in the bottom.</p>
<${h2} id="pests">Pests</${h2}><p>Look under the leaves once a week.</p>`,
  });
}

const account = (on) => layout(on, {
  title: 'Your account', path: '/account',
  main: `<h1>Your account</h1><div role="tablist" aria-label="Account">${[['orders', 'Orders'], ['details', 'Details'], ['offers', 'Offers']].map(([id, text], i) =>
    `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" class="${i ? '' : 'on'}"${on('tabs-no-state') ? '' : ` aria-selected="${!i}" tabindex="${i ? -1 : 0}"`}>${text}</button>`).join('')}</div>
<div role="tabpanel" id="panel-orders" aria-labelledby="tab-orders" tabindex="0"><p>Order 1001: Monstera, delivered.</p><p><a id="start-return" href="/account/return">Return this order</a></p></div>
<div role="tabpanel" id="panel-details" aria-labelledby="tab-details" tabindex="0" hidden><p>Email: robin@example.com</p></div>
<div role="tabpanel" id="panel-offers" aria-labelledby="tab-offers" tabindex="0" hidden><p>10% off your next plant with the code LEAF10.</p></div>`,
});

/** Every page here, with the barriers you can switch on. The shared ones (cart, header) work on all of them. */
export const SHARED = ['no-skip-link', 'sticky-header', 'shadow-focus', ...CART_BARRIERS];
export const PAGES = {
  '/': { render: home, own: ['ignores-motion'] },
  '/products': { render: products, own: ['wrong-label', 'dropped-heading', 'search-silent', 'menu-no-arrows', 'tiny-targets', 'no-reflow', 'clipped-text'] },
  '/checkout': { render: checkout, own: ['silent-errors', 'placeholder-label', 'ask-twice', 'no-autocomplete'] },
  '/login': { render: login, own: ['no-paste', 'puzzle'] },
  '/care': { render: care, own: ['read-more', 'skipped-heading', 'table-no-headers', 'no-part-lang', 'no-captions'] },
  '/account': { render: account, own: ['tabs-no-state', 'silent-page-change'] },
  ...Object.fromEntries(PLANTS.slice(1).map((item) => [`/products/${item[0]}`, { render: plant(item), own: [] }])),
};
const ALL = [...SHARED, ...Object.values(PAGES).flatMap((page) => page.own)];

export function pageFor(path) {
  const page = PAGES[path];
  return page && { render: page.render, barriers: [...page.own, ...SHARED] };
}
export const notFound = () => layout(() => false, { title: 'Page not found', path: '', main: '<h1>Page not found</h1><p><a href="/products">See all plants</a></p>' });
