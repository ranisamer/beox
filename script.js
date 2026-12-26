const SINGLE_PRICE = 449;
const TRIO_PRICE = 1197;
const DELIVERY = 50;
const MAX_QTY = 99;

function normalizeQuantity(value) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.min(MAX_QTY, Math.max(0, Math.floor(n))) : 0;
}

function calculateCart(value) {
  const quantity = normalizeQuantity(value);
  const bundles = Math.floor(quantity / 3);
  const singles = quantity % 3;
  const subtotal = quantity * SINGLE_PRICE;
  const discountedSubtotal = bundles * TRIO_PRICE + singles * SINGLE_PRICE;
  const savings = subtotal - discountedSubtotal;
  const shipping = quantity > 0 && quantity < 3 ? DELIVERY : 0;
  return {quantity, bundles, singles, subtotal, discountedSubtotal, savings, shipping, total: discountedSubtotal + shipping};
}

if (typeof module !== 'undefined' && module.exports) module.exports = {calculateCart};

if (typeof document !== 'undefined') (() => {
  const storageKey = 'beox-cart-quantity-v1';
  const money = amount => 'AED ' + new Intl.NumberFormat('en-AE', {maximumFractionDigits:0}).format(amount);
  const byId = id => document.getElementById(id);
  const setText = (id, value) => { byId(id).textContent = value; };
  const cart = byId('cart-dialog');
  let quantity = 0;
  try { quantity = normalizeQuantity(localStorage.getItem(storageKey)); } catch {}

  function render(message = '') {
    const q = calculateCart(quantity);
    document.querySelectorAll('[data-cart-count]').forEach(el => { el.textContent = q.quantity; });
    byId('cart-empty').hidden = q.quantity > 0;
    byId('cart-content').hidden = q.quantity === 0;
    setText('cart-qty', q.quantity);
    setText('cart-line-total', money(q.discountedSubtotal));
    setText('cart-subtotal', money(q.subtotal));
    byId('cart-savings-row').hidden = q.savings === 0;
    setText('cart-savings', '−' + money(q.savings));
    setText('cart-shipping', q.quantity >= 3 ? 'FREE' : money(q.shipping));
    setText('cart-total', money(q.total));
    byId('shipping-fill').style.width = (Math.min(q.quantity, 3) / 3 * 100) + '%';
    const remaining = 3 - q.quantity;
    setText('shipping-message', remaining > 0
      ? 'Add ' + remaining + ' more ' + (remaining === 1 ? 'bottle' : 'bottles') + ' for free UAE delivery.'
      : '✓ You unlocked free UAE delivery!');
    byId('bundle-upgrade').hidden = q.quantity >= 3;
    document.querySelector('[data-qty-change="1"]').disabled = q.quantity >= MAX_QTY;
    document.querySelectorAll('[data-add-qty]').forEach(button => {
      button.disabled = q.quantity + Number(button.dataset.addQty) > MAX_QTY;
    });
    setText('cart-feedback', message);
    byId('mobile-cart').textContent = q.quantity ? 'View cart · ' + money(q.total) : 'Shop offers  ↗';
  }

  function setQuantity(next, message) {
    quantity = normalizeQuantity(next);
    try {
      if (quantity) localStorage.setItem(storageKey, String(quantity));
      else localStorage.removeItem(storageKey);
    } catch {}
    render(message);
  }

  function showDialog(dialog) {
    if (!dialog.open) dialog.showModal();
  }

  document.querySelectorAll('[data-dialog]').forEach(button =>
    button.addEventListener('click', () => showDialog(byId(button.dataset.dialog))));
  document.querySelectorAll('[data-close]').forEach(button =>
    button.addEventListener('click', () => button.closest('dialog').close()));
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
  });

  document.querySelectorAll('[data-add-qty]').forEach(button => button.addEventListener('click', () => {
    const amount = Number(button.dataset.addQty);
    if (quantity + amount > MAX_QTY) return;
    setQuantity(quantity + amount, amount === 3 ? 'Three bottles added to your cart.' : 'One bottle added to your cart.');
    showDialog(cart);
  }));
  document.querySelectorAll('[data-qty-change]').forEach(button => button.addEventListener('click', () => {
    setQuantity(quantity + Number(button.dataset.qtyChange));
    if (!quantity) byId('cart-empty').querySelector('button').focus();
  }));
  byId('cart-remove').addEventListener('click', () => {
    setQuantity(0, 'Cart cleared.');
    byId('cart-empty').querySelector('button').focus();
  });
  byId('bundle-upgrade').addEventListener('click', () => {
    if (quantity > 0 && quantity < 3) setQuantity(3, 'Bundle savings and free delivery applied.');
  });
  document.querySelectorAll('[data-shop-close]').forEach(button => button.addEventListener('click', () => {
    cart.close();
    byId('shop').scrollIntoView({block:'start'});
  }));
  byId('mobile-cart').addEventListener('click', () => {
    if (quantity) showDialog(cart);
    else byId('shop').scrollIntoView({block:'start'});
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) {
      quantity = normalizeQuantity(event.key === null ? 0 : event.newValue);
      render();
    }
  });
  render();

  // Both full-height image crops stay fixed; only the foreground mask moves.
  const comparison = byId('hair-comparison');
  const range = byId('comparison-range');
  const updateComparison = () => {
    const value = Math.max(0, Math.min(100, Number(range.value)));
    comparison.style.setProperty('--split', value + '%');
    range.setAttribute('aria-valuetext', value + ' percent before, ' + (100 - value) + ' percent after');
    comparison.querySelector('.label-before').style.opacity = value < 28 ? '0' : '1';
    comparison.querySelector('.label-after').style.opacity = value > 72 ? '0' : '1';
  };
  range.addEventListener('input', updateComparison);
  byId('comparison-reset').addEventListener('click', () => {
    range.value = '50';
    updateComparison();
  });
  updateComparison();
})();
