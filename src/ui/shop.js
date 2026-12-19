export function initShop({ flavors, snapshots, sound, showToast, lenis }) {
  const wallGrid = document.getElementById('wall-grid');
  const pickerGrid = document.getElementById('box-picker-grid');
  const trayEl = document.getElementById('box-tray');
  const traySlotsEl = document.getElementById('box-tray-slots');
  const checkoutBtn = document.getElementById('box-checkout-btn');
  const checkoutLabel = document.getElementById('checkout-label');
  const headerDots = document.getElementById('header-basket-dots');
  const basketPill = document.getElementById('basket-pill');

  // Pre-seed 0 slots (or empty) so user builds their 3-pack interactively
  const tray = [];

  basketPill?.addEventListener('click', () => {
    sound.playClick(540);
    lenis.scrollTo('#build-box', { duration: 1.0 });
  });

  function renderWall() {
    if (!wallGrid) return;
    wallGrid.innerHTML = flavors
      .map(
        (f) => `
      <article class="wall-card" data-id="${f.id}" style="background:${f.color}; color:${f.cardText}">
        <h3 class="wall-card__title">${f.name}</h3>
        <div class="wall-card__stage">
          <span class="wall-card__ing" aria-hidden="true">${f.ingredientEmoji}</span>
          <img class="wall-card__bag" src="${snapshots.get(f.id)}" alt="${f.shortName} 3D bag" loading="lazy" />
        </div>
        <button class="wall-card__add" type="button" data-add="${f.id}" aria-label="Add ${f.shortName} to 3-pack">+</button>
      </article>`,
      )
      .join('');

    // 3D tilt + press + poke interactions
    wallGrid.querySelectorAll('.wall-card').forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(700px) rotateY(${px * 12}deg) rotateX(${-py * 12}deg) translateY(-4px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });

      card.addEventListener('click', (e) => {
        const addBtn = e.target.closest('[data-add]');
        const id = addBtn ? addBtn.dataset.add : card.dataset.id;
        if (addBtn) {
          addToBox(id);
        } else {
          // Poke the bag animation
          const bagImg = card.querySelector('.wall-card__bag');
          bagImg?.animate(
            [
              { transform: 'scale(1)' },
              { transform: 'scale(0.92, 1.06) rotate(-4deg)' },
              { transform: 'scale(1.04, 0.97) rotate(2deg)' },
              { transform: 'scale(1)' },
            ],
            { duration: 360, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
          );
          sound.playClick(460);
        }
      });
    });
  }

  function renderPickerAndTray() {
    const counts = new Map();
    tray.forEach((id) => counts.set(id, (counts.get(id) || 0) + 1));

    if (pickerGrid) {
      pickerGrid.innerHTML = flavors
        .map((f) => {
          const count = counts.get(f.id) || 0;
          return `
          <button
            class="picker-tile ${count > 0 ? 'is-selected' : ''}"
            type="button"
            draggable="true"
            data-pick="${f.id}"
            style="background: linear-gradient(180deg, ${f.color}44 0%, rgba(255,255,255,0.04) 100%)"
          >
            <span class="picker-tile__name">${f.name}</span>
            <img class="picker-tile__img" src="${snapshots.get(f.id)}" alt="${f.shortName}" />
            <span class="picker-tile__badge">${count > 0 ? count : '+'}</span>
          </button>`;
        })
        .join('');

      pickerGrid.querySelectorAll('.picker-tile').forEach((tile) => {
        tile.addEventListener('click', () => addToBox(tile.dataset.pick));
        tile.addEventListener('dragstart', (e) => {
          e.dataTransfer?.setData('text/plain', tile.dataset.pick);
        });
      });
    }

    if (traySlotsEl) {
      const slots = [0, 1, 2];
      traySlotsEl.innerHTML = slots
        .map((idx) => {
          const id = tray[idx];
          if (!id) {
            return `<div class="tray-slot"><div class="tray-slot__empty">0${idx + 1}</div></div>`;
          }
          const flavor = flavors.find((f) => f.id === id);
          return `
          <div class="tray-slot">
            <button class="tray-slot__remove" type="button" data-remove="${idx}" aria-label="Remove ${flavor.shortName}">×</button>
            <img class="tray-slot__bag" src="${snapshots.get(id)}" alt="${flavor.shortName}" />
          </div>`;
        })
        .join('');

      traySlotsEl.querySelectorAll('[data-remove]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.remove);
          tray.splice(idx, 1);
          sound.playClick(380);
          renderPickerAndTray();
        });
      });
    }

    // Update header basket dots
    if (headerDots) {
      const dots = headerDots.querySelectorAll('i');
      dots.forEach((dot, i) => dot.classList.toggle('is-filled', i < tray.length));
    }

    // Update CTA
    const remaining = 3 - tray.length;
    if (checkoutBtn && checkoutLabel) {
      checkoutBtn.disabled = remaining > 0;
      checkoutLabel.textContent =
        remaining === 0 ? 'ADD TO BASKET' : remaining === 3 ? 'PICK 3 FLAVORS' : `PICK ${remaining} MORE`;
    }
  }

  function addToBox(flavorId) {
    if (tray.length >= 3) {
      sound.playClick(310);
      showToast('3-Pack is full! Remove a bag or click Add to Basket.');
      return;
    }
    tray.push(flavorId);
    sound.playCrunch();
    renderPickerAndTray();
    const flavor = flavors.find((f) => f.id === flavorId);
    if (flavor) showToast(`Added ${flavor.shortName} (${tray.length}/3)`);
  }

  // Drag & drop onto tray
  trayEl?.addEventListener('dragover', (e) => {
    e.preventDefault();
    trayEl.classList.add('is-drag-over');
  });
  trayEl?.addEventListener('dragleave', () => {
    trayEl.classList.remove('is-drag-over');
  });
  trayEl?.addEventListener('drop', (e) => {
    e.preventDefault();
    trayEl.classList.remove('is-drag-over');
    const id = e.dataTransfer?.getData('text/plain');
    if (id) addToBox(id);
  });

  checkoutBtn?.addEventListener('click', () => {
    if (tray.length < 3) return;
    sound.playCrunch();
    const names = tray.map((id) => flavors.find((f) => f.id === id)?.shortName).join(' + ');
    showToast(`Concept 3-Pack ready: ${names} — $5.98 (no charge!)`);
  });

  renderWall();
  renderPickerAndTray();

  return { addToBox };
}
