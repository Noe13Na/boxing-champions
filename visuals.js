const boxingArt = (() => {
  const TAU = Math.PI * 2;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const cache = document.createElement('canvas');
  let width, height, resolution;

  function gradient(ctx, x, y, x2, y2, colors) {
    const g = ctx.createLinearGradient(x, y, x2, y2);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }

  function ellipse(ctx, x, y, rx, ry, color, angle = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function shape(ctx, color, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function line(ctx, color, weight, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.stroke();
  }

  function arena(w, h, dpr) {
    if (w === width && h === height && dpr === resolution) return cache;
    [width, height, resolution] = [w, h, dpr];
    cache.width = Math.ceil(w * dpr);
    cache.height = Math.ceil(h * dpr);
    const ctx = cache.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = gradient(ctx, 0, 0, 0, h, ['#080e1c', '#182842', '#050913']);
    ctx.fillRect(0, 0, w, h);
    let seed = 107;
    function random() {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    }
    for (let row = 0; row < 8; row++) {
      const y = h * (.17 + row * .036);
      for (let x = -10; x < w; x += 9 + row * 1.4) {
        const dx = x + random() * 11;
        const dy = y + random() * 10;
        const size = 2 + row * .47;
        ellipse(ctx, dx, dy + size, size * 1.6, size * 1.5,
          ['#19273b', '#314160', '#35263b', '#1d374b'][Math.floor(random() * 4)]);
        ellipse(ctx, dx, dy - size, size * .7, size, random() > .5 ? '#716473' : '#424a60');
        if (random() > .985) ellipse(ctx, dx + 4, dy, 2, 1, '#cddcf1');
      }
    }
    for (let i = 0; i < 6; i++) {
      const x = w * (.08 + i * .168);
      const target = w * .5 + (x - w * .5) * .44;
      const light = i < 3 ? '#56a7ff36' : '#ff87652b';
      shape(ctx, gradient(ctx, x, 0, target, h * .64, [light, '#ffffff00']),
        [[x - 8, h * .075], [x + 8, h * .075], [target + w * .16, h * .66], [target - w * .16, h * .66]]);
      for (let bulb = -1; bulb <= 1; bulb++) {
        ellipse(ctx, x + bulb * 9, h * .075, 3, 2, '#e7f4ff');
      }
    }
    shape(ctx, gradient(ctx, 0, h * .8, 0, h * .9, ['#263b5e', '#0c1527']),
      [[0, h * .79], [w, h * .79], [w, h * .87], [0, h * .87]]);
    shape(ctx, gradient(ctx, w * .16, h * .44, w * .75, h * .85, ['#476181', '#7097b7', '#3e5e82']),
      [[w * .15, h * .44], [w * .85, h * .44], [w, h * .79], [0, h * .79]]);
    for (let i = 0; i < 420; i++) {
      const y = h * (.45 + random() * .33);
      const inset = w * .15 * (h * .79 - y) / (h * .35);
      ellipse(ctx, inset + random() * (w - 2 * inset), y, .6 + random() * 1.3, .42, '#eef6ff16');
    }
    line(ctx, '#d9e8fc70', 2,
      [[w * .03, h * .765], [w * .17, h * .46], [w * .83, h * .46], [w * .97, h * .765], [w * .03, h * .765]]);
    ctx.save();
    ctx.translate(w / 2, h * .635);
    ctx.scale(1, .4);
    const logoSize = Math.min(w * .095, h * .13);
    ellipse(ctx, 0, 0, logoSize * 2.35, logoSize, '#142a4a40');
    ctx.fillStyle = '#e7f0fc44';
    ctx.font = '900 italic ' + logoSize + 'px Arial';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BC', 0, 0);
    ctx.restore();
    ropes(ctx, w, h, false);
    return cache;
  }

  function ropes(ctx, w, h, front) {
    const inset = w * (front ? .018 : .147);
    const base = h * (front ? .789 : .467);
    const spacing = Math.min(h * .041, 30);
    const post = Math.max(5, Math.min(13, w * .016));
    [inset, w - inset].forEach((x, i) => {
      const color = i === 0 ? '#cb424a' : '#4286cc';
      line(ctx, '#101c32', post + 3, [[x, base], [x, base - spacing * 3.5]]);
      line(ctx, gradient(ctx, x - post / 2, 0, x + post / 2, 0, ['#202d46', color, '#273650']),
        post, [[x, base], [x, base - spacing * 3.5]]);
    });
    ctx.save();
    if (front) ctx.globalAlpha = .48;
    for (let i = 1; i <= 3; i++) {
      const y = base - spacing * i;
      const points = [[inset, y], [w * .5, y + spacing * .13], [w - inset, y]];
      line(ctx, '#101c35', front ? 5 : 6, points);
      line(ctx, i === 2 ? '#ed6466' : '#e1edff', front ? 2 : 3, points);
    }
    ctx.restore();
  }

  function boxer(ctx, f, data, index, x, y, scale, now) {
    const bodyWidth = [1.06, .87, 1.13, .92, 1, 1.21][index];
    const hair = ['#201420', '#22171d', '#181820', '#3b2227', '#1e1a22', '#674338'][index];
    const duration = f.act === 'jab' ? .28 : .42;
    const punch = f.actT > 0 ? Math.sin(Math.PI * f.actT / duration) : 0;
    const gait = f.moving && !reduced.matches ? Math.sin(now / 55) * 7 : 0;
    const recoil = f.knock > 0 ? 8 : 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ellipse(ctx, 0, 5, 52, 12, '#13223c50');
    ellipse(ctx, 0, 5, 36, 7, '#0c192e70');
    ctx.scale(f.face * bodyWidth, 1);
    ctx.translate(-recoil, reduced.matches ? 0 : 2 * Math.sin(now / 175 + index) - Math.abs(gait) * .3);
    const skin = gradient(ctx, -30, -95, 28, -49, [data.skin, '#442836', data.skin]);
    const torso = gradient(ctx, -28, -95, 26, -47, ['#fff0c37d', '#ffffff00', '#21172c85']);
    const shorts = gradient(ctx, -28, -60, 30, -35, ['#131d32', data.short, '#111a30']);
    const boots = gradient(ctx, 0, -19, 0, 5, ['#334461', '#101929', '#30445e']);

    for (const side of [-1, 1]) {
      const hip = 16 * side;
      const knee = hip + 6 * side + gait * side * .5;
      const foot = hip + 12 * side + gait * side;
      line(ctx, '#1a1727', 22, [[hip, -42], [knee, -23], [foot, -6]]);
      line(ctx, skin, 17, [[hip, -42], [knee, -23], [foot, -6]]);
      ellipse(ctx, foot + 4, -3, 15, 8, boots);
      line(ctx, '#bac4ce', 2, [[foot - 9, 3], [foot + 16, 3]]);
      line(ctx, data.glove, 2, [[foot - 2, -9], [foot + 7, -6]]);
    }
    const trunk = [[-28,-91],[-19,-98],[15,-99],[29,-90],[20,-70],[19,-53],[-23,-53],[-21,-71]];
    shape(ctx, data.skin, trunk);
    shape(ctx, torso, trunk);
    line(ctx, '#301f3055', 2, [[-15,-81],[-2,-77],[10,-81],[19,-81]]);
    line(ctx, '#ffe5c03b', 2, [[-7,-70],[6,-71],[12,-66]]);
    shape(ctx, shorts, [[-25,-60],[22,-60],[28,-32],[4,-33],[0,-43],[-6,-31],[-30,-34]]);
    shape(ctx, '#e5dcc7', [[-25,-61],[22,-61],[23,-55],[-26,-55]]);
    line(ctx, data.glove, 3, [[-22,-53],[-25,-36]]);
    line(ctx, '#edddac91', 2, [[9,-50],[18,-49]]);

    line(ctx, data.skin, 15, [[-2,-100],[0,-114]]);
    ellipse(ctx, 0, -113, 16, 20, data.skin);
    ellipse(ctx, -9, -112, 8, 15, '#30182d48');
    ellipse(ctx, 12, -110, 5, 9, data.skin, -.23);
    ellipse(ctx, -2, -126, 16, [8, 5, 3, 9, 7, 5][index], hair, -.12);
    line(ctx, '#211a27', 2.5, [[5,-117],[12,-117]]);
    line(ctx, '#4e2d35', 2, [[9,-103],[15,-104]]);
    if ([2, 4, 5].includes(index)) line(ctx, hair, 3, [[2,-102],[7,-97],[13,-100]]);

    function arm(shoulder, elbow, glove) {
      line(ctx, '#1d1828', 22, [shoulder, elbow, glove]);
      line(ctx, data.skin, 17, [shoulder, elbow, glove]);
      ellipse(ctx, elbow[0] - 2, elbow[1] - 1, 5, 7, '#fff3ce35');
      const [gx, gy] = glove;
      const leather = gradient(ctx, gx - 9, gy - 11, gx + 5, gy + 14,
        ['#ffe8cf', data.glove, '#281b35']);
      ellipse(ctx, gx, gy, 15, 14, '#1a1424', -.2);
      ellipse(ctx, gx, gy - 1, 13, 12, leather, -.2);
      ellipse(ctx, gx - 6, gy + 7, 7, 5, data.glove, .35);
      line(ctx, '#fff5dc99', 1, [[gx - 8, gy + 7], [gx - 1, gy + 11]]);
    }

    const hook = f.act === 'hook' ? punch : 0;
    const upper = f.act === 'upper' ? punch : 0;
    const jab = f.act === 'jab' ? punch : 0;
    const lead = f.guard ? [24,-111] : [34 + jab * 48 + hook * 29 + upper * 19, -92 - hook * 17 - upper * 34];
    arm([-20,-86], [-31,-69], f.guard ? [7,-108] : [-21,-88]);
    arm([20,-87], [25 + jab * 20 + hook * 13, -70 - jab * 16 + upper * 5], lead);
    ctx.restore();
  }

  function portrait(canvas, data, index) {
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    const glow = ctx.createRadialGradient(76, 70, 8, 76, 70, 82);
    glow.addColorStop(0, data.glove + '65');
    glow.addColorStop(1, '#090f1d');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 152, 96);
    for (let x = -60; x < 160; x += 16) {
      line(ctx, '#cbdfff18', 1, [[x, 95], [x + 62, 0]]);
    }
    boxer(ctx, {face: 1, guard: false, actT: 0}, data, index, 70, 167, 1.16, 0);
  }

  function frame(ctx, w, h, dpr, fighters, particles, shake, now) {
    ctx.save();
    if (shake && !reduced.matches) ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
    ctx.drawImage(arena(w, h, dpr), 0, 0, w, h);
    const scale = Math.min(1.67, w / 410, h / 465);
    fighters.slice().sort((a, b) => a[0].x - b[0].x).forEach(([f, data, index]) => {
      boxer(ctx, f, data, index, f.x, h * .684, scale, now);
    });
    if (!reduced.matches) particles.forEach(p => {
      ctx.globalAlpha = p.life / .35;
      line(ctx, p.color, 2, [[p.x, p.y], [p.x - p.vx * .043, p.y - p.vy * .043]]);
      ellipse(ctx, p.x, p.y, 2.2, 2.2, '#fff3ce');
    });
    ctx.globalAlpha = 1;
    ropes(ctx, w, h, true);
    ctx.restore();
  }

  return { frame, portrait };
})();
