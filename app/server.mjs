// Grow Shop: the demo app for the Accessibility Testing class. Node only, no packages needed.
//
//   npm run app   ->  http://localhost:3600
//
// Every page is accessible by default. Switch a planted barrier on with ?bug=<name>[,<name>],
// or for the whole app with BUG=<name>[,<name>] npm run app. "all" means every barrier on that page.
// The other pages and their barriers are in pages.mjs. These ten are on the product page, /products/1:
//   no-alt          product picture has no alt text      low-contrast    delivery note is pale grey on white
//   no-label        email field has no label             no-name         cart icon button has no name
//   no-lang         the page has no language             div-button      "Add to cart" is a clickable div
//   bad-alt         alt text is just a file name         no-focus        the focus outline is removed
//   silent-toast    "Added to cart" is not announced     colour-only     the sale price is shown by colour alone
import http from 'node:http';
import { readFileSync } from 'node:fs';
import { cartDialog, pageFor, notFound } from './pages.mjs';

const PORT = Number(process.env.PORT || 3600);
export const BARRIERS = ['no-alt', 'low-contrast', 'no-label', 'no-name', 'no-lang', 'div-button', 'bad-alt', 'no-focus', 'silent-toast', 'colour-only'];

const css = `
*{box-sizing:border-box}body{font-family:'Liberation Sans',Arial,sans-serif;margin:0;color:#1c2a22;background:#fff;font-size:17px}
header{background:#14532d;color:#fff;padding:0 32px;height:64px;display:flex;gap:28px;align-items:center}
header a{color:#fff;text-decoration:none;font-size:17px} header strong{font-size:22px;margin-right:auto}
.icon{background:#fff;border:0;border-radius:8px;width:44px;height:40px;display:grid;place-items:center;cursor:pointer}
main{display:grid;grid-template-columns:400px 1fr;gap:40px;padding:30px 32px}
.pic{width:400px;height:400px;border-radius:14px;display:block}
h1{font-size:36px;margin:0 0 10px} .price{font-size:26px;margin:0 0 12px;font-weight:700} .was{font-size:19px;font-weight:400;margin-left:12px;color:#4b5a51} .now{color:#b3261e}
.note{margin:0 0 18px;color:#4b5a51}
.care{display:flex;gap:14px;align-items:center;margin:0 0 20px} .care img{width:58px;height:58px;border-radius:10px}
.add{display:inline-block;background:#14532d;color:#fff;border:0;border-radius:9px;padding:14px 26px;font:700 18px 'Liberation Sans',Arial,sans-serif;cursor:pointer}
form{margin-top:24px;display:flex;gap:10px;align-items:end} label{display:block;font-size:15px;margin-bottom:6px}
input{padding:11px 12px;border:1px solid #6b7a70;border-radius:8px;font-size:16px;width:250px}
.sub{background:#fff;border:1.5px solid #14532d;color:#14532d;border-radius:8px;padding:11px 18px;font-size:16px;cursor:pointer}
:focus-visible{outline:4px solid #1d4ed8;outline-offset:3px}
header :focus-visible{outline-color:#fff}
.toast{position:fixed;right:32px;bottom:24px;background:#1c2a22;color:#fff;border-radius:10px;padding:14px 22px} .toast:empty{display:none}
@media (max-width:860px){header{height:auto;flex-wrap:wrap;gap:10px 22px;padding:10px 16px}main{grid-template-columns:minmax(0,1fr);padding:20px 16px}.pic{width:100%;height:auto}form{flex-wrap:wrap}input{width:100%}}`;

function productPage(on) {
  const add = on('div-button') ? `<div class="add" id="add">Add to cart</div>` : `<button class="add" id="add" type="button">Add to cart</button>`;
  const price = on('colour-only')
    ? `<p class="price"><span class="now">$24.00</span><span class="was">$32.00</span></p>`
    : `<p class="price"><span class="now">Sale price $24.00</span><span class="was">Was <s>$32.00</s></span></p>`;
  return `<!doctype html><html${on('no-lang') ? '' : ' lang="en"'}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Monstera | Grow Shop</title>
<link rel="stylesheet" href="/cart.css"><style>${css}${on('low-contrast') ? '.note{color:#a9b4ad}' : ''}${on('no-focus') ? ':focus-visible,header :focus-visible{outline:none}' : ''}</style></head><body>
<header><strong>Grow Shop</strong><nav aria-label="Main"><a href="/products">Plants</a></nav><a href="/care">Care guides</a>
<button class="icon" id="cart" type="button"${on('no-name') ? '' : ' aria-label="Cart"'}><svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#14532d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4h2l2.4 11h10.2L20 7H6"/><circle cx="9" cy="19.5" r="1.4"/><circle cx="16" cy="19.5" r="1.4"/></svg></button></header>
<main><img class="pic" id="pic" src="/img/monstera.svg"${on('no-alt') ? '' : ' alt="Monstera plant with split leaves in a clay pot"'}>
<div><h1>Monstera</h1>${price}
<p class="note" id="note">Free delivery in 2 to 3 days.</p>
<div class="care" id="care"><img id="leaf" src="/img/leaf.svg" alt="${on('bad-alt') ? 'IMG_2041.jpg' : 'A healthy leaf: deep green with no brown edges'}"><span>What a healthy leaf looks like</span></div>
${add}
<form><div>${on('no-label') ? '' : '<label for="email">Email me when it is back in stock</label>'}<input id="email" type="email"></div><button class="sub" type="button">Notify me</button></form>
</div></main>
<div class="toast" id="toast"${on('silent-toast') ? '' : ' role="status"'}></div>
${cartDialog(on)}
<script src="/cart.js"></script>
<script>document.getElementById('add').addEventListener('click',()=>{addToCart(1);document.getElementById('toast').textContent='Added to cart'})</script>
</body></html>`;
}

const FILES = {
  '/img/monstera.svg': 'image/svg+xml', '/img/leaf.svg': 'image/svg+xml',
  '/public/style.css': 'text/css', '/public/shop.js': 'text/javascript', '/public/cart.css': 'text/css', '/public/cart.js': 'text/javascript',
  '/media/watering.webm': 'video/webm', '/media/watering.vtt': 'text/vtt',
};

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const send = (code, type, body) => { res.writeHead(code, { 'content-type': type }); res.end(body); };
  if (url.pathname === '/health') return send(200, 'application/json', '{"status":"ok"}');
  const file = [url.pathname, `/public${url.pathname}`].find((path) => FILES[path]);
  if (file) return send(200, FILES[file], readFileSync(new URL(`.${file}`, import.meta.url)));

  const asked = [url.searchParams.get('bug'), process.env.BUG].join(',').split(',');
  const switches = (barriers) => (name) => asked.includes(name) || (asked.includes('all') && barriers.includes(name));
  const html = 'text/html; charset=utf-8';
  if (url.pathname === '/products/1') return send(200, html, productPage(switches(BARRIERS)));
  const page = pageFor(url.pathname);
  if (page) return send(200, html, page.render(switches(page.barriers)));
  send(404, html, notFound());
}).listen(PORT, () => console.log(`Grow Shop on http://localhost:${PORT}`));
