/* ============================================
   Alaa Store - Interactive Script
   ============================================ */
(function () {
  'use strict';

  const WHATSAPP_NUMBER = '201000000000';

  // Elements
  const cartBtn = document.getElementById('cartBtn');
  const cartCount = document.getElementById('cartCount');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose = document.getElementById('cartClose');
  const cartList = document.getElementById('cartList');
  const cartEmpty = document.getElementById('cartEmpty');
  const cartFooter = document.getElementById('cartFooter');
  const cartTotal = document.getElementById('cartTotal');
  const checkoutBtn = document.getElementById('checkoutBtn');
  const toastContainer = document.getElementById('toastContainer');
  const header = document.getElementById('header');
  const menuToggle = document.getElementById('menuToggle');
  const mobileNav = document.getElementById('mobileNav');
  const backToTop = document.getElementById('backToTop');

  // Cart state: { name: { name, price, qty } }
  let cart = {};
  try {
    const saved = localStorage.getItem('alaaStoreCart');
    if (saved) cart = JSON.parse(saved) || {};
  } catch (e) {
    cart = {};
  }

  // ---------- Helpers ----------
  function saveCart() {
    try {
      localStorage.setItem('alaaStoreCart', JSON.stringify(cart));
    } catch (e) { /* ignore storage errors */ }
  }

  function getCartStats() {
    let count = 0;
    let total = 0;
    Object.values(cart).forEach(function (item) {
      count += item.qty;
      total += item.price * item.qty;
    });
    return { count: count, total: total };
  }

  function formatPrice(num) {
    return Number(num).toLocaleString('ar-EG');
  }

  function showToast(title, message) {
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.setAttribute('role', 'status');

    const icon = document.createElement('span');
    icon.className = 'toast-icon';
    icon.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>';

    const content = document.createElement('div');
    content.className = 'toast-content';

    const titleEl = document.createElement('p');
    titleEl.className = 'toast-title';
    titleEl.textContent = title;

    const msgEl = document.createElement('p');
    msgEl.className = 'toast-msg';
    msgEl.textContent = message;

    content.appendChild(titleEl);
    content.appendChild(msgEl);
    toast.appendChild(icon);
    toast.appendChild(content);
    toastContainer.appendChild(toast);

    setTimeout(function () {
      toast.remove();
    }, 3000);
  }

  // ---------- Cart Rendering ----------
  function renderCart() {
    const stats = getCartStats();
    cartCount.textContent = stats.count;
    cartTotal.textContent = formatPrice(stats.total);

    const hasItems = stats.count > 0;
    cartEmpty.style.display = hasItems ? 'none' : 'block';
    cartFooter.classList.toggle('hidden', !hasItems);
    cartList.innerHTML = '';

    Object.values(cart).forEach(function (item) {
      const li = document.createElement('li');
      li.className = 'cart-item';
      li.dataset.name = item.name;

      const info = document.createElement('div');
      info.className = 'cart-item-info';

      const name = document.createElement('p');
      name.className = 'cart-item-name';
      name.textContent = item.name;

      const meta = document.createElement('p');
      meta.className = 'cart-item-meta';
      meta.textContent = formatPrice(item.price) + ' جنيه × ' + item.qty;

      const price = document.createElement('p');
      price.className = 'cart-item-price';
      price.textContent = formatPrice(item.price * item.qty) + ' جنيه';

      info.appendChild(name);
      info.appendChild(meta);
      info.appendChild(price);

      const controls = document.createElement('div');
      controls.className = 'cart-item-controls';
      controls.innerHTML =
        '<button type="button" class="qty-btn" data-action="increase" aria-label="زيادة الكمية">+</button>' +
        '<span class="qty-value">' + item.qty + '</span>' +
        '<button type="button" class="qty-btn" data-action="decrease" aria-label="تقليل الكمية">−</button>';

      li.appendChild(info);
      li.appendChild(controls);
      cartList.appendChild(li);
    });

    // Update WhatsApp checkout message
    if (hasItems) {
      const lines = Object.values(cart).map(function (item) {
        return '• ' + item.name + ' × ' + item.qty + ' (' + formatPrice(item.price * item.qty) + ' جنيه)';
      });
      const text = 'مرحباً، أريد إتمام الطلب من علاء ستور:\n' + lines.join('\n') +
        '\n\nالإجمالي: ' + formatPrice(stats.total) + ' جنيه';
      checkoutBtn.href = 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(text);
    } else {
      checkoutBtn.href = 'https://wa.me/' + WHATSAPP_NUMBER;
    }
  }

  function bumpCartCount() {
    cartCount.classList.remove('bump');
    void cartCount.offsetWidth;
    cartCount.classList.add('bump');
  }

  // ---------- Add to Cart ----------
  function addToCart(name, price, button) {
    const productName = name || 'منتج';
    const productPrice = Number(price) || 0;

    if (cart[productName]) {
      cart[productName].qty += 1;
    } else {
      cart[productName] = { name: productName, price: productPrice, qty: 1 };
    }

    saveCart();
    renderCart();
    bumpCartCount();
    showToast('تمت الإضافة للسلة', 'تمت إضافة «' + productName + '» بنجاح');

    if (button) {
      const label = button.querySelector('span');
      button.classList.add('added');
      if (label) label.textContent = 'تمت الإضافة ✓';
      clearTimeout(button._resetTimer);
      button._resetTimer = setTimeout(function () {
        button.classList.remove('added');
        if (label) label.textContent = 'أضف للسلة';
      }, 1200);
    }
  }

  document.querySelectorAll('.btn-add').forEach(function (button) {
    button.addEventListener('click', function () {
      addToCart(button.dataset.name, button.dataset.price, button);
    });
  });

  document.querySelectorAll('.quick-view').forEach(function (button) {
    button.addEventListener('click', function () {
      showToast('تفاصيل المنتج', '«' + button.dataset.name + '» متوفر الآن في علاء ستور');
    });
  });

  // ---------- Quantity Controls ----------
  cartList.addEventListener('click', function (e) {
    const btn = e.target.closest('.qty-btn');
    if (!btn) return;
    const itemEl = btn.closest('.cart-item');
    if (!itemEl) return;
    const name = itemEl.dataset.name;
    if (!cart[name]) return;

    if (btn.dataset.action === 'increase') {
      cart[name].qty += 1;
    } else if (btn.dataset.action === 'decrease') {
      cart[name].qty -= 1;
      if (cart[name].qty <= 0) {
        delete cart[name];
        showToast('تم الحذف', 'تمت إزالة «' + name + '» من السلة');
      }
    }
    saveCart();
    renderCart();
  });

  // ---------- Cart Drawer ----------
  function openCart() {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
    cartDrawer.setAttribute('aria-hidden', 'false');
    cartOverlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCart() {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
    cartDrawer.setAttribute('aria-hidden', 'true');
    cartOverlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  cartBtn.addEventListener('click', openCart);
  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);
  document.getElementById('emptyCartShop').addEventListener('click', closeCart);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeCart();
      closeMenu();
    }
  });

  // ---------- Mobile Menu ----------
  function closeMenu() {
    mobileNav.classList.remove('open');
    menuToggle.classList.remove('active');
    menuToggle.setAttribute('aria-expanded', 'false');
  }

  menuToggle.addEventListener('click', function () {
    const isOpen = mobileNav.classList.toggle('open');
    menuToggle.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
  });

  mobileNav.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  // ---------- Scroll Effects ----------
  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    header.classList.toggle('scrolled', y > 20);
    backToTop.classList.toggle('visible', y > 500);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  backToTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ---------- Init ----------
  renderCart();
  onScroll();
})();
