/* ============================================================
   CIPHERERROR — global.js
   Vanilla JS: nav scroll, mobile menu, cart drawer,
   fade-up observer, quick-add, ESC handler
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Scroll: sticky nav ──────────────────────────────────────
  const header = document.getElementById('site-header');
  const announceBar = document.querySelector('.announce-bar');

  function handleScroll() {
    const scrollY = window.scrollY;
    if (scrollY > 10) {
      header.classList.add('scrolled');
      if (announceBar) announceBar.style.display = 'none';
    } else {
      header.classList.remove('scrolled');
      if (announceBar) announceBar.style.display = '';
    }
  }

  if (header) {
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
  }

  // ── Mobile menu ─────────────────────────────────────────────
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileMenu   = document.getElementById('mobile-menu');
  const menuCloseBtn = document.getElementById('menu-close-btn');

  if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener('click', () => {
      mobileMenu.classList.add('open');
      document.body.style.overflow = 'hidden';
    });

    menuCloseBtn?.addEventListener('click', () => {
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    });
  }

  // ── Cart drawer ─────────────────────────────────────────────
  const cartDrawer   = document.getElementById('cart-drawer');
  const cartOverlay  = document.getElementById('cart-overlay');
  const cartCloseBtn = document.getElementById('cart-close-btn');
  const cartBtns     = document.querySelectorAll('[data-cart-open]');
  const mobileCartBtn = document.getElementById('mobile-cart-btn');

  function openCart() {
    if (cartDrawer) {
      cartDrawer.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeCart() {
    if (cartDrawer) {
      cartDrawer.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  cartBtns.forEach(btn => btn.addEventListener('click', openCart));
  mobileCartBtn?.addEventListener('click', openCart);
  cartOverlay?.addEventListener('click', closeCart);
  cartCloseBtn?.addEventListener('click', closeCart);

  // ── Qty buttons in cart ─────────────────────────────────────
  document.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const key    = btn.dataset.key;
      const action = btn.dataset.action;
      const qtyEl  = btn.parentElement.querySelector('span');
      let qty      = parseInt(qtyEl?.textContent || '1');

      qty = action === 'increase' ? qty + 1 : Math.max(0, qty - 1);

      try {
        await fetch('/cart/change.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: key, quantity: qty })
        });
        window.location.reload();
      } catch (err) {
        console.error('Cart update failed:', err);
      }
    });
  });

  // ── Scroll fade-up (IntersectionObserver) ───────────────────
  const fadeEls = document.querySelectorAll('.fade-up');

  if (fadeEls.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });

    fadeEls.forEach(el => observer.observe(el));
  } else {
    // Fallback for browsers without IntersectionObserver
    fadeEls.forEach(el => el.classList.add('visible'));
  }

  // ── Quick-add size buttons ───────────────────────────────────
  document.querySelectorAll('.size-selector').forEach(selector => {
    selector.querySelectorAll('.size-btn:not(.soldout)').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        selector.querySelectorAll('.size-btn').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
      });
    });

    const addBtn = selector.querySelector('.add-btn');
    if (addBtn) {
      addBtn.addEventListener('click', async e => {
        e.stopPropagation();

        const selected = selector.querySelector('.size-btn.selected');
        if (!selected) {
          const row = selector.querySelector('.size-row');
          if (row) {
            row.style.outline = '1px solid #E8000D';
            setTimeout(() => { row.style.outline = ''; }, 600);
          }
          return;
        }

        const variantId = selected.dataset.variantId;
        if (variantId) {
          try {
            await fetch('/cart/add.js', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ id: variantId, quantity: 1 })
            });
          } catch (err) {
            console.error('Add to cart failed:', err);
            return;
          }
        }

        // Update UI
        const originalText = addBtn.textContent;
        addBtn.textContent = 'Added ✓';
        addBtn.style.background = '#fff';
        addBtn.style.color = '#000';

        document.querySelectorAll('.bag-count').forEach(el => {
          el.textContent = parseInt(el.textContent || '0') + 1;
        });

        setTimeout(() => {
          addBtn.textContent = originalText || 'Quick Add';
          addBtn.style.background = '';
          addBtn.style.color = '';
        }, 1800);
      });
    }
  });

  // ── ESC key handler ─────────────────────────────────────────
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;

    if (mobileMenu?.classList.contains('open')) {
      mobileMenu.classList.remove('open');
      document.body.style.overflow = '';
    }

    if (cartDrawer?.classList.contains('open')) {
      closeCart();
    }

    const modal = document.getElementById('sizing-modal');
    if (modal?.classList.contains('open')) {
      modal.classList.remove('open');
    }
  });

});
