import * as THREE from 'three';

const TEX_W = 1024;
const TEX_H = 1536;
const SEAL_H = 92;

function drawBlisteredChip(ctx, cx, cy, rx, ry, rot, baseHex, edgeHex, dustHex, ridges = false) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  // Soft cast shadow
  ctx.save();
  ctx.translate(8, 16);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 0, rx * 1.02, ry * 1.02, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Organic curled chip silhouette
  const grad = ctx.createRadialGradient(-rx * 0.22, -ry * 0.28, rx * 0.08, 0, 0, rx * 1.15);
  grad.addColorStop(0, '#FFF6BA');
  grad.addColorStop(0.38, baseHex);
  grad.addColorStop(0.88, edgeHex);
  grad.addColorStop(1, '#5A2A04');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-rx, ry * 0.08);
  ctx.bezierCurveTo(-rx * 0.96, -ry * 1.12, rx * 0.42, -ry * 1.04, rx, -ry * 0.14);
  ctx.bezierCurveTo(rx * 1.04, ry * 0.98, -rx * 0.48, ry * 1.12, -rx, ry * 0.08);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();

  // Golden blister pockets & curvature shading
  for (let i = 0; i < 16; i++) {
    const bx = Math.sin(i * 19.3) * rx * 0.72;
    const by = Math.cos(i * 31.7) * ry * 0.72;
    const br = 12 + (i % 5) * 6;
    const bGrad = ctx.createRadialGradient(bx - 2, by - 2, 1, bx, by, br);
    bGrad.addColorStop(0, 'rgba(255, 248, 200, 0.45)');
    bGrad.addColorStop(1, 'rgba(140, 62, 5, 0)');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
  }

  if (ridges) {
    ctx.strokeStyle = 'rgba(110, 42, 0, 0.22)';
    ctx.lineWidth = 6;
    for (let x = -rx; x <= rx; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, -ry);
      ctx.quadraticCurveTo(x + 10, 0, x, ry);
      ctx.stroke();
    }
  }

  // Fine seasoning dust & crispy flecks
  for (let i = 0; i < 75; i++) {
    const sx = Math.sin(i * 91.7) * rx * 0.88;
    const sy = Math.cos(i * 47.3) * ry * 0.88;
    ctx.fillStyle = i % 5 === 0 ? 'rgba(80, 22, 0, 0.45)' : dustHex;
    ctx.globalAlpha = 0.55 + (i % 4) * 0.1;
    ctx.beginPath();
    ctx.arc(sx, sy, 1.8 + (i % 3) * 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rim highlight
  ctx.globalAlpha = 0.35;
  ctx.strokeStyle = '#FFF5C4';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawSauceBowl(ctx, cx, cy, r, sauceColor, highlightColor) {
  ctx.save();
  ctx.translate(cx, cy);

  // Bowl shadow
  ctx.fillStyle = 'rgba(0,0,0,0.42)';
  ctx.beginPath();
  ctx.ellipse(6, 14, r * 1.08, r * 0.92, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ceramic rim
  const rim = ctx.createLinearGradient(-r, -r, r, r);
  rim.addColorStop(0, '#FFFFFF');
  rim.addColorStop(0.55, '#E2DDD5');
  rim.addColorStop(1, '#9E978D');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Sauce interior
  const sGrad = ctx.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.08, 0, 0, r * 0.82);
  sGrad.addColorStop(0, highlightColor);
  sGrad.addColorStop(0.65, sauceColor);
  sGrad.addColorStop(1, '#1A0805');
  ctx.fillStyle = sGrad;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.82, 0, Math.PI * 2);
  ctx.fill();

  // Glossy specular crescent
  ctx.strokeStyle = 'rgba(255,255,255,0.48)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(-r * 0.1, -r * 0.1, r * 0.52, Math.PI * 1.05, Math.PI * 1.55);
  ctx.stroke();

  ctx.restore();
}

function drawChiliPepper(ctx, cx, cy, scale, rot) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 8;

  const grad = ctx.createLinearGradient(-20, -70, 30, 80);
  grad.addColorStop(0, '#FF3B2E');
  grad.addColorStop(0.6, '#C40A18');
  grad.addColorStop(1, '#660008');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, -68);
  ctx.bezierCurveTo(32, -55, 34, 15, -16, 85);
  ctx.bezierCurveTo(-24, 92, -30, 82, -22, 65);
  ctx.bezierCurveTo(4, 10, 4, -42, -14, -60);
  ctx.closePath();
  ctx.fill();

  ctx.shadowBlur = 0;
  // Highlight streak
  ctx.strokeStyle = 'rgba(255, 220, 210, 0.55)';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(10, -44);
  ctx.quadraticCurveTo(18, -5, -4, 48);
  ctx.stroke();

  // Green stem
  ctx.fillStyle = '#2F8F36';
  ctx.beginPath();
  ctx.moveTo(-12, -62);
  ctx.quadraticCurveTo(-20, -86, -6, -94);
  ctx.lineTo(4, -88);
  ctx.quadraticCurveTo(-4, -74, 2, -64);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawPotato(ctx, cx, cy, rx, ry, rot) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.shadowColor = 'rgba(0,0,0,0.38)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 10;

  const grad = ctx.createRadialGradient(-rx * 0.25, -ry * 0.3, rx * 0.1, 0, 0, rx * 1.15);
  grad.addColorStop(0, '#E8C58E');
  grad.addColorStop(0.55, '#BA8648');
  grad.addColorStop(1, '#754D1E');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(70, 40, 12, 0.38)';
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    ctx.arc(Math.sin(i * 17) * rx * 0.65, Math.cos(i * 23) * ry * 0.6, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMachLogo(ctx, cx, cy, r) {
  ctx.save();
  ctx.translate(cx, cy);

  // Soft outer sunburst halo
  const halo = ctx.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 1.45);
  halo.addColorStop(0, 'rgba(255, 225, 110, 0.38)');
  halo.addColorStop(1, 'rgba(255, 225, 110, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
  ctx.fill();

  // Drop shadow under sun disc
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.arc(0, 14, r * 1.02, 0, Math.PI * 2);
  ctx.fill();

  // Golden sun disc
  const sun = ctx.createRadialGradient(-r * 0.2, -r * 0.28, r * 0.08, 0, 0, r);
  sun.addColorStop(0, '#FFF8A6');
  sun.addColorStop(0.45, '#FFD31A');
  sun.addColorStop(0.88, '#F2A300');
  sun.addColorStop(1, '#D18000');
  ctx.fillStyle = sun;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();

  // Concentric warm sun arcs
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.96, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 250, 190, 0.45)';
  ctx.lineWidth = 6;
  for (let k = 0.45; k <= 0.85; k += 0.18) {
    ctx.beginPath();
    ctx.arc(0, -r * 0.12, r * k, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // White crisp outer ring
  ctx.lineWidth = 7;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // Slightly angled iconic red ribbon banner
  ctx.save();
  ctx.rotate(-0.08);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.01, 0, Math.PI * 2);
  ctx.clip();

  const ribbonGrad = ctx.createLinearGradient(0, -r * 0.34, 0, r * 0.34);
  ribbonGrad.addColorStop(0, '#F0242A');
  ribbonGrad.addColorStop(0.5, '#CC1018');
  ribbonGrad.addColorStop(1, '#96080E');

  ctx.fillStyle = ribbonGrad;
  ctx.beginPath();
  ctx.moveTo(-r * 1.2, -r * 0.18);
  ctx.quadraticCurveTo(0, -r * 0.44, r * 1.2, -r * 0.18);
  ctx.lineTo(r * 1.2, r * 0.25);
  ctx.quadraticCurveTo(0, r * 0.02, -r * 1.2, r * 0.25);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 224, 102, 0.72)';
  ctx.lineWidth = 4;
  ctx.stroke();

  // "Mach" script wordmark
  ctx.fillStyle = '#FFFFFF';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 5;
  ctx.font = `italic 700 ${Math.round(r * 0.58)}px Pacifico, Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('Mach', -2, r * 0.02);
  ctx.restore();

  ctx.restore();
}

function drawCrimpedSeals(ctx, flavor) {
  const drawSeal = (yStart, height) => {
    const g = ctx.createLinearGradient(0, yStart, 0, yStart + height);
    g.addColorStop(0, flavor.bagTop);
    g.addColorStop(0.45, flavor.bagMid);
    g.addColorStop(1, flavor.bagBot);
    ctx.fillStyle = g;
    ctx.fillRect(0, yStart, TEX_W, height);

    // Fine metallic vertical crimps
    for (let x = 0; x < TEX_W; x += 10) {
      ctx.fillStyle = x % 20 === 0 ? 'rgba(255, 255, 255, 0.22)' : 'rgba(0, 0, 0, 0.25)';
      ctx.fillRect(x, yStart, 5, height);
    }

    // Heat-seal horizontal seam line
    const seamY = yStart === 0 ? height - 5 : yStart;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    ctx.fillRect(0, seamY, TEX_W, 5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.24)';
    ctx.fillRect(0, seamY + (yStart === 0 ? 5 : -3), TEX_W, 3);
  };

  drawSeal(0, SEAL_H);
  drawSeal(TEX_H - SEAL_H, SEAL_H);
}

function drawFlavorGarnishes(ctx, flavor) {
  const isFlamin = flavor.id === 'flamin-hot';
  const chipBase = isFlamin ? '#E83A1C' : '#F4C344';
  const chipEdge = isFlamin ? '#8C0909' : '#B86A08';
  const dustHex = isFlamin
    ? '#FF1E1E'
    : flavor.id === 'sour-cream-onion'
      ? '#2C9A42'
      : flavor.id === 'barbecue' || flavor.id === 'sweet-southern-heat'
        ? '#AD2A06'
        : flavor.id === 'cheddar-sour-cream' || flavor.id === 'bacon-grilled-cheese'
          ? '#FF7B00'
          : '#FFF8E0';

  if (flavor.id === 'flamin-hot') {
    // Fiery black charred bottom swoop + glowing ember streaks
    const fire = ctx.createLinearGradient(0, TEX_H * 0.56, 0, TEX_H - SEAL_H);
    fire.addColorStop(0, 'rgba(15, 2, 2, 0)');
    fire.addColorStop(0.58, 'rgba(18, 2, 2, 0.85)');
    fire.addColorStop(1, 'rgba(8, 1, 1, 0.98)');
    ctx.fillStyle = fire;
    ctx.fillRect(0, TEX_H * 0.56, TEX_W, TEX_H * 0.44);

    drawChiliPepper(ctx, TEX_W * 0.77, TEX_H * 0.42, 1.35, 0.55);
    drawChiliPepper(ctx, TEX_W * 0.27, TEX_H * 0.65, 1.4, -0.78);
    drawBlisteredChip(ctx, TEX_W * 0.72, TEX_H * 0.66, 152, 114, 0.25, chipBase, chipEdge, dustHex);
    drawBlisteredChip(ctx, TEX_W * 0.56, TEX_H * 0.74, 176, 128, -0.14, chipBase, chipEdge, dustHex);
    drawChiliPepper(ctx, TEX_W * 0.36, TEX_H * 0.69, 1.15, -1.05);
  } else if (flavor.id === 'sour-cream-onion') {
    // Fresh green onion stalks + creamy chive dip bowl + pale chips
    ctx.save();
    ctx.strokeStyle = '#6BD455';
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(TEX_W * 0.64, TEX_H * 0.66);
    ctx.quadraticCurveTo(TEX_W * 0.7, TEX_H * 0.48, TEX_W * 0.76, TEX_H * 0.38);
    ctx.stroke();
    ctx.restore();

    drawSauceBowl(ctx, TEX_W * 0.26, TEX_H * 0.74, 108, '#F6F4EA', '#FFFFFF');
    drawBlisteredChip(ctx, TEX_W * 0.68, TEX_H * 0.7, 150, 112, 0.22, '#F7D97E', '#C49A30', dustHex);
    drawBlisteredChip(ctx, TEX_W * 0.52, TEX_H * 0.77, 162, 116, -0.18, '#F7D97E', '#C49A30', dustHex);
  } else if (flavor.id === 'salt-vinegar') {
    // Top-left "DESCUBRE EL SABOR" ribbon + chips top-right + salt scoop + vinegar splash
    ctx.save();
    ctx.translate(150, SEAL_H + 85);
    ctx.rotate(-0.42);
    ctx.fillStyle = '#D81920';
    ctx.fillRect(-190, -34, 380, 68);
    ctx.fillStyle = '#FFE047';
    ctx.font = '900 22px "Archivo Variable", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DESCUBRE EL', 0, -4);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 32px "Archivo Variable", sans-serif';
    ctx.fillText('SABOR', 0, 24);
    ctx.restore();

    drawBlisteredChip(ctx, TEX_W * 0.78, SEAL_H + 100, 128, 92, 0.22, chipBase, chipEdge, dustHex);
    drawBlisteredChip(ctx, TEX_W * 0.22, SEAL_H + 170, 112, 82, -0.35, chipBase, chipEdge, dustHex);
    drawSauceBowl(ctx, TEX_W * 0.24, TEX_H * 0.72, 102, '#6A140E', '#B5382B');
    drawBlisteredChip(ctx, TEX_W * 0.74, TEX_H * 0.67, 140, 104, -0.25, chipBase, chipEdge, dustHex);

    // Wooden salt scoop + white sea salt mound
    ctx.save();
    ctx.translate(TEX_W * 0.48, TEX_H * 0.77);
    ctx.rotate(-0.28);
    ctx.fillStyle = '#B87B3B';
    ctx.beginPath();
    ctx.roundRect(-95, -30, 140, 60, 22);
    ctx.fill();
    ctx.fillStyle = '#8F5824';
    ctx.fillRect(42, -10, 72, 20);
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(-40, -6, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else if (flavor.id === 'barbecue' || flavor.id === 'sweet-southern-heat') {
    drawPotato(ctx, TEX_W * 0.78, TEX_H * 0.48, 120, 88, -0.2);
    drawSauceBowl(ctx, TEX_W * 0.27, TEX_H * 0.72, 108, '#7A1609', '#C93818');
    drawBlisteredChip(ctx, TEX_W * 0.72, TEX_H * 0.67, 148, 110, 0.28, '#EB8B38', '#963208', dustHex);
    drawBlisteredChip(ctx, TEX_W * 0.54, TEX_H * 0.76, 164, 118, -0.1, '#EB8B38', '#963208', dustHex);
  } else if (flavor.id === 'cheddar-sour-cream' || flavor.id === 'bacon-grilled-cheese') {
    drawPotato(ctx, TEX_W * 0.78, TEX_H * 0.48, 114, 86, 0.15);
    drawSauceBowl(ctx, TEX_W * 0.25, TEX_H * 0.72, 104, '#F5F3EC', '#FFFFFF');
    drawBlisteredChip(ctx, TEX_W * 0.73, TEX_H * 0.67, 152, 108, 0.2, '#F7A928', '#C45B08', dustHex, true);
    drawBlisteredChip(ctx, TEX_W * 0.54, TEX_H * 0.76, 166, 118, -0.14, '#F7A928', '#C45B08', dustHex, true);
  } else {
    // Classic / All Dressed
    drawPotato(ctx, TEX_W * 0.78, TEX_H * 0.52, 115, 84, -0.25);
    if (flavor.id === 'all-dressed') {
      drawSauceBowl(ctx, TEX_W * 0.26, TEX_H * 0.72, 104, '#A81818', '#E63B2E');
    }
    drawBlisteredChip(ctx, TEX_W * 0.36, TEX_H * 0.73, 142, 102, -0.32, chipBase, chipEdge, dustHex);
    drawBlisteredChip(ctx, TEX_W * 0.68, TEX_H * 0.72, 154, 110, 0.24, chipBase, chipEdge, dustHex);
    drawBlisteredChip(ctx, TEX_W * 0.52, TEX_H * 0.8, 160, 114, -0.06, chipBase, chipEdge, dustHex);
  }
}

function drawFlavorArt(ctx, flavor) {
  // Saturated foil gradient
  const bg = ctx.createLinearGradient(0, 0, 0, TEX_H);
  bg.addColorStop(0, flavor.bagTop);
  bg.addColorStop(0.52, flavor.bagMid);
  bg.addColorStop(1, flavor.bagBot);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, TEX_W, TEX_H);

  // Center vertical heritage ribbon behind logo (visible on Flamin' Hot, BBQ, Cheddar, All Dressed)
  if (flavor.id !== 'classic' && flavor.id !== 'salt-vinegar' && flavor.id !== 'sour-cream-onion') {
    const centerStrip = ctx.createLinearGradient(0, SEAL_H, 0, TEX_H * 0.72);
    centerStrip.addColorStop(0, 'rgba(20, 6, 4, 0.72)');
    centerStrip.addColorStop(0.55, 'rgba(20, 6, 4, 0.22)');
    centerStrip.addColorStop(1, 'rgba(20, 6, 4, 0)');
    ctx.fillStyle = centerStrip;
    ctx.fillRect(TEX_W * 0.39, SEAL_H, TEX_W * 0.22, TEX_H * 0.65);
  }

  // Sunburst foil rays
  ctx.save();
  ctx.translate(TEX_W * 0.5, TEX_H * 0.36);
  for (let i = 0; i < 18; i++) {
    ctx.rotate((Math.PI * 2) / 18);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.055)' : 'rgba(0, 0, 0, 0.05)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-75, -900);
    ctx.lineTo(75, -900);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Top claims row + SINCE 1932
  const textInk = flavor.id === 'classic' ? '#241800' : '#FFFFFF';
  ctx.fillStyle = textInk;
  ctx.globalAlpha = 0.86;
  ctx.font = '800 18px "Archivo Variable", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('NO COLORS', 92, SEAL_H + 46);
  ctx.fillText('ARTIFICIAL SOURCES', 92, SEAL_H + 68);

  ctx.textAlign = 'center';
  ctx.font = '800 17px "JetBrains Mono", monospace';
  ctx.fillText('MACH', TEX_W * 0.5, SEAL_H + 42);
  ctx.fillText('CRISP', TEX_W * 0.5, SEAL_H + 64);

  ctx.textAlign = 'right';
  ctx.font = '800 18px "Archivo Variable", sans-serif';
  ctx.fillText('NO', TEX_W - 92, SEAL_H + 46);
  ctx.fillText('ARTIFICIAL FLAVORS', TEX_W - 92, SEAL_H + 68);
  ctx.globalAlpha = 1;

  // Draw garnishes & chips underneath/around title
  drawFlavorGarnishes(ctx, flavor);

  // Iconic Mach Sun Logo
  drawMachLogo(ctx, TEX_W * 0.5, TEX_H * 0.35, 206);

  // Flavor banner text
  const isLightBag = flavor.id === 'classic';
  ctx.fillStyle = isLightBag ? '#1B1400' : '#FFFFFF';
  ctx.shadowColor = isLightBag ? 'rgba(255, 255, 255, 0.4)' : 'rgba(0, 0, 0, 0.52)';
  ctx.shadowBlur = 14;
  ctx.textAlign = 'center';

  if (flavor.id === 'flamin-hot') {
    ctx.fillStyle = '#FFE36E';
    ctx.font = `italic 700 84px Pacifico, Georgia, serif`;
    ctx.fillText("Flamin' Hot", TEX_W * 0.5, TEX_H * 0.56);
  } else {
    const words = flavor.name.split(' ');
    const lines = [];
    if (words.length <= 2) {
      lines.push(flavor.name);
    } else {
      const mid = Math.ceil(words.length / 2);
      lines.push(words.slice(0, mid).join(' '));
      lines.push(words.slice(mid).join(' '));
    }
    const fontSize = lines.length > 1 ? 56 : 74;
    ctx.font = `900 ${fontSize}px "Archivo Variable", Impact, sans-serif`;
    lines.forEach((line, idx) => {
      ctx.fillText(line, TEX_W * 0.5, TEX_H * 0.55 + idx * (fontSize * 0.94));
    });
  }
  ctx.shadowBlur = 0;

  ctx.font = '700 21px "JetBrains Mono", monospace';
  ctx.fillStyle = isLightBag ? 'rgba(27,20,0,0.75)' : 'rgba(255,255,255,0.88)';
  ctx.fillText('REAL POTATOES', TEX_W * 0.5, TEX_H * 0.64);

  // Bottom net weight
  ctx.fillStyle = isLightBag ? 'rgba(20,16,0,0.75)' : 'rgba(255,255,255,0.78)';
  ctx.font = '600 20px "JetBrains Mono", monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`NET WT. ${flavor.weight}`, 68, TEX_H - SEAL_H - 34);
  ctx.textAlign = 'right';
  ctx.fillText('CRUNCH LAB EDITION', TEX_W - 68, TEX_H - SEAL_H - 34);

  drawCrimpedSeals(ctx, flavor);
}

function drawBackTexture(flavor) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 768);
  g.addColorStop(0, flavor.bagMid);
  g.addColorStop(1, flavor.bagBot);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 768);

  // Back center fin seal strip
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(242, 0, 28, 768);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.fillRect(252, 0, 8, 768);

  // Nutrition Facts box
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.fillRect(42, 150, 174, 290);
  ctx.fillStyle = '#141210';
  ctx.font = '900 18px "Archivo Variable", sans-serif';
  ctx.fillText('Nutrition Facts', 54, 178);
  ctx.fillRect(54, 188, 150, 5);
  ctx.font = '700 13px "Inter", sans-serif';
  ctx.fillText('Calories  160', 54, 212);
  for (let y = 232; y < 410; y += 22) {
    ctx.fillStyle = 'rgba(20, 18, 16, 0.28)';
    ctx.fillRect(54, y, 150, 2);
  }

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.font = '800 18px "Archivo Variable", sans-serif';
  ctx.fillText(flavor.name, 292, 180, 180);
  ctx.font = '500 12px "Inter", sans-serif';
  ctx.fillText('1.3MM PRECISION CUT', 292, 210);
  ctx.fillText('360°F SUNFLOWER OIL', 292, 232);
  ctx.fillText('AIR-CUSHIONED PACK', 292, 254);

  // Barcode
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(292, 560, 160, 74);
  ctx.fillStyle = '#141210';
  for (let x = 302; x < 442; x += 5) {
    ctx.fillRect(x, 570, (x % 3) + 1.5, 48);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createFoilSurfaceMaps() {
  const W = 512;
  const H = 768;
  const heightBuf = new Float32Array(W * H);

  const sealFrac = SEAL_H / TEX_H; // ~0.06
  for (let y = 0; y < H; y++) {
    const ny = y / H;
    const inSeal = ny < sealFrac || ny > 1 - sealFrac;
    const nearSeam = Math.abs(ny - sealFrac) < 0.008 || Math.abs(ny - (1 - sealFrac)) < 0.008;

    for (let x = 0; x < W; x++) {
      const nx = x / W;
      let h = 0.5;

      if (inSeal) {
        // Sharp vertical heat-crimp ribs
        h += Math.sin(nx * 140 * Math.PI) * 0.35;
      } else {
        // Subtle organic foil crinkles & diagonal corner tension creases
        const cx = nx - 0.5;
        const cy = ny - 0.5;
        const cornerFold =
          Math.exp(-Math.pow((Math.abs(cx) - 0.36) * 6, 2)) *
          Math.exp(-Math.pow((Math.abs(cy) - 0.38) * 7, 2)) *
          Math.sin((Math.abs(cx) + Math.abs(cy)) * 42) *
          0.16;
        const softWave =
          Math.sin(nx * 19 + ny * 11) * 0.025 + Math.cos(nx * 31 - ny * 23) * 0.015;
        h += cornerFold + softWave;
      }

      if (nearSeam) h -= 0.22;
      heightBuf[y * W + x] = h;
    }
  }

  // Convert heightfield to tangent-space normal map + roughness map
  const normCanvas = document.createElement('canvas');
  normCanvas.width = W;
  normCanvas.height = H;
  const normCtx = normCanvas.getContext('2d');
  const normImg = normCtx.createImageData(W, H);

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W;
  roughCanvas.height = H;
  const roughCtx = roughCanvas.getContext('2d');
  const roughImg = roughCtx.createImageData(W, H);

  const strength = 2.6;
  for (let y = 0; y < H; y++) {
    const ym = Math.max(0, y - 1);
    const yp = Math.min(H - 1, y + 1);
    const ny = y / H;
    const inSeal = ny < sealFrac || ny > 1 - sealFrac;

    for (let x = 0; x < W; x++) {
      const xm = Math.max(0, x - 1);
      const xp = Math.min(W - 1, x + 1);

      const dx = (heightBuf[y * W + xp] - heightBuf[y * W + xm]) * strength;
      const dy = (heightBuf[yp * W + x] - heightBuf[ym * W + x]) * strength;
      const len = Math.hypot(-dx, -dy, 1);

      const idx = (y * W + x) * 4;
      normImg.data[idx] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      normImg.data[idx + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      normImg.data[idx + 2] = Math.round(((1 / len) * 0.5 + 0.5) * 255);
      normImg.data[idx + 3] = 255;

      // Glossy body (~0.24), slightly satin crimped seals (~0.42)
      const rVal = inSeal ? 112 : 62 + Math.round(Math.sin(x * 0.1 + y * 0.08) * 10);
      roughImg.data[idx] = rVal;
      roughImg.data[idx + 1] = rVal;
      roughImg.data[idx + 2] = rVal;
      roughImg.data[idx + 3] = 255;
    }
  }

  normCtx.putImageData(normImg, 0, 0);
  roughCtx.putImageData(roughImg, 0, 0);

  const normalMap = new THREE.CanvasTexture(normCanvas);
  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  return { normalMap, roughnessMap };
}

const sharedFoilMaps = createFoilSurfaceMaps();

async function tryLoadRealPack(flavorId) {
  const exts = ['jpg', 'png', 'webp'];
  for (const ext of exts) {
    const url = `./packs/${flavorId}.${ext}`;
    try {
      const res = await fetch(url, { method: 'HEAD' });
      if (!res.ok) continue;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.startsWith('image/')) continue;

      const loader = new THREE.TextureLoader();
      const loaded = await loader.loadAsync(url);
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = 8;
      return loaded;
    } catch {
      // Fall back silently to procedural canvas artwork
    }
  }
  return null;
}

export async function loadAllPackTextures(flavors, onProgress) {
  const results = new Map();
  let completed = 0;

  for (const flavor of flavors) {
    const canvas = document.createElement('canvas');
    canvas.width = TEX_W;
    canvas.height = TEX_H;
    const ctx = canvas.getContext('2d');
    drawFlavorArt(ctx, flavor);

    const frontTex = new THREE.CanvasTexture(canvas);
    frontTex.colorSpace = THREE.SRGBColorSpace;
    frontTex.anisotropy = 8;

    const backTex = drawBackTexture(flavor);

    results.set(flavor.id, {
      front: frontTex,
      back: backTex,
      normalMap: sharedFoilMaps.normalMap,
      roughnessMap: sharedFoilMaps.roughnessMap,
    });

    completed += 1;
    if (onProgress) onProgress(completed / flavors.length);

    await new Promise((r) => setTimeout(r, 10));
  }

  Promise.all(
    flavors.map(async (flavor) => {
      const realTex = await tryLoadRealPack(flavor.id);
      if (realTex) {
        const entry = results.get(flavor.id);
        if (entry) {
          entry.front.dispose();
          entry.front = realTex;
          entry.onUpgrade?.(realTex);
        }
      }
    }),
  );

  return results;
}
