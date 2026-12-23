// The cart: what is in it, and the dialog that shows it. Loaded by every page.
const PLANTS = { 1: ['Monstera', 24], 2: ['Snake plant', 18], 3: ['Peace lily', 21], 4: ['Pothos', 12], 5: ['Fiddle leaf fig', 45], 6: ['Aloe vera', 15] };
const readCart = () => JSON.parse(sessionStorage.getItem('cart') || '[]');
const saveCart = (ids) => sessionStorage.setItem('cart', JSON.stringify(ids));
const addToCart = (id) => saveCart([...readCart(), id]);

(() => {
  const cart = document.getElementById('cart-dialog');
  const opener = document.getElementById('cart');
  const bugs = cart.dataset.bugs.split(' ');
  const trap = bugs.includes('cart-trap');
  const loseFocus = bugs.includes('cart-focus');

  function draw() {
    const ids = readCart();
    const total = ids.reduce((sum, id) => sum + PLANTS[id][1], 0);
    const label = (name) => (bugs.includes('cart-no-name') ? '' : ` aria-label="Remove ${name}"`);
    const cross = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" stroke="currentColor" stroke-width="2.4"><path d="M3 3l12 12M15 3L3 15"/></svg>';
    cart.querySelector('.items').innerHTML = ids.length
      ? `<ul>${ids.map((id, i) => `<li><span>${PLANTS[id][0]}</span>$${PLANTS[id][1]}.00<button type="button" class="remove" data-i="${i}"${label(PLANTS[id][0])}>${cross}</button></li>`).join('')}</ul><p>Total <strong>$${total}.00</strong></p>`
      : '<p>Your cart is empty.</p>';
    cart.querySelector('a').hidden = !ids.length;
  }

  function open() {
    draw();
    if (cart.showModal && !loseFocus) return cart.showModal(); // a native dialog moves focus in, keeps it in, closes on Escape and gives focus back
    if (cart.showModal) return cart.show();
    cart.hidden = false;
    cart.querySelector('button, a').focus();
  }
  function close() {
    if (cart.close) cart.close(); else cart.hidden = true;
    if (loseFocus) document.activeElement?.blur();
  }

  opener.addEventListener('click', open);
  cart.addEventListener('click', (event) => {
    if (event.target.closest('.close')) return close();
    const remove = event.target.closest('.remove');
    if (!remove) return;
    const ids = readCart();
    ids.splice(Number(remove.dataset.i), 1);
    saveCart(ids);
    draw();
    cart.querySelector('h2').focus(); // the button that had focus is gone, so put focus somewhere sensible
  });
  if (loseFocus) {
    const show = cart.show.bind(cart);
    cart.show = () => { show(); opener.focus(); }; // focus stays behind on the page
  }
  if (trap) {
    // Tab goes round and round inside, Escape does nothing, and the way out is a div only a mouse can use.
    cart.addEventListener('keydown', (event) => {
      if (event.key !== 'Tab') return;
      const stops = [...cart.querySelectorAll('button, a')].filter((el) => !el.hidden);
      const i = stops.indexOf(document.activeElement);
      event.preventDefault();
      stops[(i + (event.shiftKey ? stops.length - 1 : 1)) % stops.length].focus();
    });
  }
})();
