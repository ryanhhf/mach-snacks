export function initRack({ flavors, snapshots, sound, onTasteIt }) {
  const viewport = document.getElementById('rack-viewport');
  const track = document.getElementById('rack-track');
  const scrubber = document.getElementById('rack-scrubber');
  const ticksEl = document.getElementById('rack-ticks');
  const needleEl = document.getElementById('rack-needle');
  const counterEl = document.getElementById('rack-counter');

  if (!track || !viewport) return;

  const ITEM_W = 220;
  let currentOffset = 2; // Start centered on 03 BARBECUE like Screenshot 3
  let targetOffset = 2;

  // Render hanging bags
  track.innerHTML = flavors
    .map(
      (f, i) => `
    <div class="rack-item" data-idx="${i}">
      <div class="rack-item__hook" aria-hidden="true"></div>
      <span class="rack-item__tag">${f.index}</span>
      <div class="rack-item__swing">
        <img class="rack-item__bag" src="${snapshots.get(f.id)}" alt="${f.shortName} hanging bag" draggable="false" />
      </div>
      <div class="rack-item__meta">
        <span class="rack-item__idx">${f.index} / ${String(flavors.length).padStart(2, '0')}</span>
        <strong class="rack-item__name">${f.name}</strong>
        <button class="rack-item__taste" type="button" data-taste="${f.id}">TASTE IT</button>
      </div>
    </div>`,
    )
    .join('');

  // Render ruler ticks
  if (ticksEl) {
    const totalTicks = (flavors.length - 1) * 4 + 1;
    let html = '';
    for (let i = 0; i < totalTicks; i++) {
      const isMajor = i % 4 === 0;
      const num = isMajor ? String(Math.floor(i / 4) + 1).padStart(2, '0') : '';
      html += `<span class="rack-tick ${isMajor ? 'is-major' : ''}" ${isMajor ? `data-num="${num}"` : ''}></span>`;
    }
    ticksEl.innerHTML = html;
  }

  const items = Array.from(track.querySelectorAll('.rack-item'));

  // Swing & spin physics per bag
  items.forEach((item) => {
    const swing = item.querySelector('.rack-item__swing');
    const bag = item.querySelector('.rack-item__bag');
    let spinDeg = 0;

    item.addEventListener('pointerenter', (e) => {
      const rect = item.getBoundingClientRect();
      const dir = e.clientX < rect.left + rect.width * 0.5 ? 1 : -1;
      if (swing) {
        swing.style.transform = `rotate(${dir * 7}deg)`;
        setTimeout(() => {
          swing.style.transform = `rotate(${-dir * 3.5}deg)`;
          setTimeout(() => {
            swing.style.transform = 'rotate(0deg)';
          }, 220);
        }, 190);
      }
      sound.playClick(400 + Number(item.dataset.idx) * 28);
    });

    bag?.addEventListener('click', () => {
      spinDeg += 360;
      bag.style.transform = `rotateY(${spinDeg}deg)`;
      targetOffset = Number(item.dataset.idx);
      sound.playWhoosh();
    });
  });

  track.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-taste]');
    if (!btn) return;
    sound.playClick(640);
    onTasteIt(btn.dataset.taste);
  });

  // Dragging the rail directly
  let railDragging = false;
  let railStartX = 0;
  let railStartOffset = 0;

  viewport.addEventListener('pointerdown', (e) => {
    if (e.target.closest('[data-taste]')) return;
    railDragging = true;
    railStartX = e.clientX;
    railStartOffset = targetOffset;
    viewport.setPointerCapture(e.pointerId);
  });

  viewport.addEventListener('pointermove', (e) => {
    if (!railDragging) return;
    const dx = e.clientX - railStartX;
    targetOffset = Math.max(0, Math.min(flavors.length - 1, railStartOffset - dx / ITEM_W));
  });

  viewport.addEventListener('pointerup', () => {
    if (!railDragging) return;
    railDragging = false;
    targetOffset = Math.round(targetOffset);
  });

  // Scrubber wheel drag
  let scrubDragging = false;
  function updateScrubFromPointer(clientX) {
    if (!scrubber) return;
    const rect = scrubber.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    targetOffset = ratio * (flavors.length - 1);
  }

  scrubber?.addEventListener('pointerdown', (e) => {
    scrubDragging = true;
    scrubber.setPointerCapture(e.pointerId);
    updateScrubFromPointer(e.clientX);
  });
  scrubber?.addEventListener('pointermove', (e) => {
    if (scrubDragging) updateScrubFromPointer(e.clientX);
  });
  scrubber?.addEventListener('pointerup', () => {
    if (!scrubDragging) return;
    scrubDragging = false;
    targetOffset = Math.round(targetOffset);
  });

  scrubber?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') targetOffset = Math.min(flavors.length - 1, Math.round(targetOffset) + 1);
    if (e.key === 'ArrowLeft') targetOffset = Math.max(0, Math.round(targetOffset) - 1);
  });

  function update() {
    requestAnimationFrame(update);
    currentOffset += (targetOffset - currentOffset) * 0.14;
    const shiftX = -(currentOffset + 0.5) * ITEM_W;
    track.style.transform = `translate3d(${shiftX}px, 0, 0)`;

    const ratio = currentOffset / Math.max(1, flavors.length - 1);
    if (needleEl) needleEl.style.left = `${ratio * 100}%`;

    const activeIdx = Math.round(currentOffset);
    if (counterEl) {
      counterEl.textContent = `${String(activeIdx + 1).padStart(2, '0')} / ${String(flavors.length).padStart(2, '0')}`;
    }
    scrubber?.setAttribute('aria-valuenow', String(activeIdx + 1));

    items.forEach((item, idx) => {
      item.classList.toggle('is-center', idx === activeIdx);
    });
  }

  update();
}
