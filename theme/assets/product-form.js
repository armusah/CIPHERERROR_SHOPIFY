(function () {
  'use strict';

  // ── Helpers ───────────────────────────────────────────────────
  function formatMoney(cents) {
    return '$' + (cents / 100).toFixed(2);
  }

  function updateBagCount(count) {
    document.querySelectorAll('.bag-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  // ── Elements ──────────────────────────────────────────────────
  const sizeButtons    = document.querySelectorAll('.pdp-size-btn:not(.soldout)');
  const atcBtn         = document.getElementById('pdp-atc-btn');
  const atcText        = document.getElementById('pdp-atc-text');
  const priceEl        = document.getElementById('pdp-price');
  const sizesEl        = document.getElementById('pdp-sizes');
  let selectedVariantId = null;

  // ── Size Selection ────────────────────────────────────────────
  sizeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      sizeButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      selectedVariantId = btn.dataset.variantId;

      // Update price
      if (priceEl && btn.dataset.price) {
        priceEl.textContent = formatMoney(parseInt(btn.dataset.price, 10));
      }

      // Update ATC text
      if (atcText) atcText.textContent = 'ADD TO CART';
    });
  });

  // ── Add to Cart ───────────────────────────────────────────────
  if (atcBtn) {
    atcBtn.addEventListener('click', async () => {
      if (!selectedVariantId) {
        // Flash size row
        if (sizesEl) {
          sizesEl.style.outline = '1px solid #E8000D';
          sizesEl.style.outlineOffset = '4px';
          setTimeout(() => { sizesEl.style.outline = ''; sizesEl.style.outlineOffset = ''; }, 700);
          sizesEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        if (atcText) {
          const orig = atcText.textContent;
          atcText.textContent = '← SELECT A SIZE FIRST';
          setTimeout(() => { atcText.textContent = orig; }, 1500);
        }
        return;
      }

      atcBtn.disabled = true;
      atcBtn.classList.add('adding');
      if (atcText) atcText.textContent = 'ADDING...';

      try {
        const addRes = await fetch('/cart/add.js', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify({ id: parseInt(selectedVariantId, 10), quantity: 1 })
        });

        if (!addRes.ok) throw new Error('Add failed');

        // Fetch updated cart
        const cartRes = await fetch('/cart.js');
        const cart = await cartRes.json();
        updateBagCount(cart.item_count);

        // Success state
        atcBtn.classList.remove('adding');
        atcBtn.classList.add('added');
        if (atcText) atcText.textContent = 'ADDED TO BAG ✓';

        // Open cart drawer after short delay
        setTimeout(() => {
          const drawer = document.getElementById('cart-drawer');
          if (drawer) {
            drawer.classList.add('open');
            document.body.style.overflow = 'hidden';
          }
        }, 500);

        setTimeout(() => {
          atcBtn.classList.remove('added');
          atcBtn.disabled = false;
          if (atcText) atcText.textContent = 'ADD TO CART';
        }, 2800);

      } catch (err) {
        atcBtn.classList.remove('adding');
        atcBtn.disabled = false;
        if (atcText) {
          atcText.textContent = 'ERROR — TRY AGAIN';
          setTimeout(() => { atcText.textContent = 'ADD TO CART'; }, 2000);
        }
      }
    });
  }

  // ── Color Swatch Selection ────────────────────────────────────
  const colorSwatches   = document.querySelectorAll('.pdp-color-swatch');
  const colorLabelEl    = document.getElementById('selected-color-label');

  colorSwatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      colorSwatches.forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      if (colorLabelEl) colorLabelEl.textContent = swatch.dataset.color;
    });
  });

  // ── Accordion ─────────────────────────────────────────────────
  const accordionItems = document.querySelectorAll('#pdp-accordion .accordion-item');

  accordionItems.forEach(item => {
    const header = item.querySelector('.accordion-header');
    const body   = item.querySelector('.accordion-body');
    const icon   = item.querySelector('.accordion-icon');
    if (!header || !body) return;

    header.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all
      accordionItems.forEach(i => {
        i.classList.remove('open');
        const b = i.querySelector('.accordion-body');
        if (b) b.style.maxHeight = null;
        const ic = i.querySelector('.accordion-icon');
        if (ic) ic.textContent = '+';
        const h = i.querySelector('.accordion-header');
        if (h) h.setAttribute('aria-expanded', 'false');
      });

      // Open this one if it was closed
      if (!isOpen) {
        item.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
        if (icon) icon.textContent = '−';
        header.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ── Sizing Guide Modal ────────────────────────────────────────
  const sizeGuideBtn    = document.getElementById('size-guide-btn');
  const sizingModal     = document.getElementById('sizing-modal');
  const sizingOverlay   = document.getElementById('sizing-overlay');
  const sizingCloseBtn  = document.getElementById('sizing-close-btn');
  const sizingTabs      = document.querySelectorAll('.sizing-tab');

  function openSizingModal() {
    if (!sizingModal) return;
    sizingModal.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => sizingCloseBtn?.focus(), 50);
  }

  function closeSizingModal() {
    if (!sizingModal) return;
    sizingModal.classList.remove('open');
    document.body.style.overflow = '';
    sizeGuideBtn?.focus();
  }

  sizeGuideBtn?.addEventListener('click', openSizingModal);
  sizingOverlay?.addEventListener('click', closeSizingModal);
  sizingCloseBtn?.addEventListener('click', closeSizingModal);

  // Tab switching
  sizingTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      sizingTabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');

      document.querySelectorAll('.sizing-tab-content').forEach(c => c.classList.remove('active'));
      const target = document.getElementById('tab-' + tab.dataset.tab);
      if (target) target.classList.add('active');
    });
  });

  // Focus trap
  if (sizingModal) {
    sizingModal.addEventListener('keydown', e => {
      if (e.key === 'Escape') { closeSizingModal(); return; }
      if (e.key !== 'Tab') return;
      const focusable = Array.from(
        sizingModal.querySelectorAll('button, [href], input, select, [tabindex]:not([tabindex="-1"])')
      ).filter(el => !el.disabled);
      const first = focusable[0];
      const last  = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    });
  }

})();
