const boxingArt = (() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  function load(path) {
    const image = new Image();
    image.src = path;
    return image;
  }
  const ring = load('art/ring.webp');
  const stance = Array.from({ length: 6 }, (_, i) => load('art/stance-' + i + '.webp'));
  const punches = Array.from({ length: 6 }, (_, i) => load('art/punch-' + i + '.webp'));
  function ready(image) {
    return image.complete && image.naturalWidth > 0;
  }

  function project(f, w, h) {
    return {
      x: w * (.5 + (f.x - .5) * (.81 + .17 * f.y)),
      y: h * (.61 + .235 * f.y),
      size: Math.min(w * .37, h * .51) * (.69 + .31 * f.y)
    };
  }

  function portrait(canvas, data, index) {
    const image = stance[index];
    const ctx = canvas.getContext('2d');
    function draw() {
      if (!canvas.isConnected) return;
      const glow = ctx.createRadialGradient(150, 100, 8, 150, 100, 170);
      glow.addColorStop(0, data.glove + '90');
      glow.addColorStop(1, '#09111d');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 304, 192);
      if (ready(image)) ctx.drawImage(image, -14, -7, 332, 332);
    }
    draw();
    if (!image.complete) image.addEventListener('load', draw, { once: true });
  }

  function boxer(ctx, f, index, w, h, now) {
    const point = project(f, w, h);
    const { x, y, size } = point;
    const progress = f.actT / (f.act === 'jab' ? .28 : .42);
    const extension = f.actT > 0 ? Math.sin(Math.PI * progress) : 0;
    const striking = extension > .58 && ready(punches[index]);
    const image = striking ? punches[index] : stance[index];
    if (!ready(image)) return;
    const step = f.moving && !reduced.matches ? Math.sin(now / 48) : 0;
    const recoil = f.knock > 0 ? -.11 : 0;
    const dip = f.dodge > 0 ? .22 : f.guard ? .08 : 0;
    const lean = striking ? (f.act === 'upper' ? -.22 : f.act === 'hook' ? .13 : -.035) : 0;
    ctx.save();
    ctx.translate(x, y);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, size * .43);
    shadow.addColorStop(0, '#050a15bd');
    shadow.addColorStop(1, '#050a1500');
    ctx.save();
    ctx.scale(1, .21);
    ctx.fillStyle = shadow;
    ctx.fillRect(-size * .43, -size * .43, size * .86, size * .86);
    ctx.restore();
    ctx.scale(f.face, 1);
    ctx.transform(1, 0, lean + recoil + step * .034, 1, 0, 0);
    ctx.scale(striking && f.act === 'hook' ? .89 : 1, 1 - dip - Math.abs(step) * .025);
    const idle = reduced.matches ? 0 : Math.sin(now / 166 + index) * size * .007;
    ctx.drawImage(image, -size * (striking ? .54 : .5), -size + idle, size, size);
    if (f.knock > .11 && !reduced.matches) {
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = .22;
      ctx.drawImage(image, -size * .48, -size, size, size);
    }
    ctx.restore();
  }

  function frame(ctx, w, h, dpr, fighters, particles, shake, now) {
    ctx.save();
    ctx.fillStyle = '#091321';
    ctx.fillRect(0, 0, w, h);
    if (shake && !reduced.matches) ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    if (ready(ring)) {
      const sourceWidth = Math.min(ring.width, ring.height * w / h * 1.32);
      ctx.drawImage(ring, (ring.width - sourceWidth) / 2, 0, sourceWidth, ring.height,
        -6, -6, w + 12, h + 12);
    }
    fighters.slice().sort((a, b) => a[0].y - b[0].y).forEach(([f, , index]) => {
      boxer(ctx, f, index, w, h, now);
    });
    if (!reduced.matches) particles.forEach(p => {
      ctx.globalAlpha = p.life / .35;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - p.vx * .048, p.y - p.vy * .048);
      ctx.stroke();
    });
    ctx.restore();
  }

  function refresh(callback) {
    [ring, ...stance].forEach(image => image.addEventListener('load', callback, { once: true }));
  }
  return { frame, portrait, project, refresh };
})();
