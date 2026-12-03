const inks = [
  ['#4d465e','#d07768','#723f45'], ['#374c57','#458c80','#324c67'],
  ['#5b3b56','#aa526a','#5d3959'], ['#334452','#6786ab','#3e466d'],
  ['#594841','#ab754f','#644637'], ['#50383d','#c09a61','#603744']
];

function pixelTools(canvas) {
  const ctx = canvas.getContext('2d');
  const rect = (color, x, y, w, h) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };
  const poly = (color, points) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x,y], i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.closePath();
    ctx.fill();
  };
  return {rect, poly};
}

export function skyline(canvas, level) {
  const {rect, poly} = pixelTools(canvas);
  const [night, light, mid] = inks[level];
  let seed = 432 + level * 57;
  const rand = n => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed % n;
  };
  for (let y = 0; y < 145; y += 5) {
    rect(y < 30 ? '#252237' : y < 55 ? night : y < 74 ? mid : '#302938', 0, y, 416, 5);
  }
  for (let i = 0; i < 95; i++) rect(i % 6 ? '#8a6e76' : '#e4bf9d', rand(416), rand(87), 1 + rand(2), 1);
  poly(light, [[291,18],[303,18],[303,20],[309,20],[309,24],[313,24],[313,36],[309,36],[309,41],[303,41],[303,43],[291,43],[291,41],[285,41],[285,36],[282,36],[282,25],[285,25],[285,20],[291,20]]);
  for (let y = 25; y < 45; y += 5) rect(night, 281, y, 34, 1);
  for (let layer = 0; layer < 3; layer++) {
    for (let x = -8; x < 416;) {
      const width = 9 + rand(24);
      const top = 54 + rand(48) + layer * 12;
      const shade = ['#3b3044','#292735','#1b202a'][layer];
      rect(shade, x, top, width, 145 - top);
      rect(shade, x + 3, top - 3, width - 6, 4);
      if (rand(3) === 0) rect(shade, x + 5, top - 15, 2, 14);
      for (let yy = top + 4; yy < 139; yy += 6) {
        for (let xx = x + 3; xx < x + width - 2; xx += 5) {
          if (rand(5) < 2) rect(rand(3) ? '#806577' : light, xx, yy, layer + 1, 2);
        }
      }
      x += width + 2 + rand(7);
    }
  }
  rect('#171c27', 0, 134, 416, 11);
  for (let x = 0; x < 416; x += 12) rect('#3e3947', x, 135, 7, 1);
}

const costumes = [
  ['#d9a773','#996854','#25202e','#587d73','#b4c18b','cap'],
  ['#db9d7a','#915755','#422735','#733e52','#e5b66b','swept'],
  ['#a76c4d','#754633','#201e2a','#594b77','#c9bddc','braid'],
  ['#cf905f','#86533b','#291f24','#3b7772','#acd3a4','hat'],
  ['#ebba92','#b37666','#804e42','#835a3e','#edcb89','cap'],
  ['#b87461','#793f45','#362332','#914961','#e6a580','bob'],
  ['#815641','#593b38','#272537','#485c86','#91b6d1','braid'],
  ['#dfab95','#906374','#a4a1b0','#514763','#b5c0df','glasses'],
  ['#be7857','#854638','#4f2826','#895343','#e1a073','swept'],
  ['#d9b17f','#967459','#594035','#59654e','#ded399','hat'],
  ['#ae7772','#754453','#252034','#625780','#cbabd6','bob'],
  ['#e8c0a4','#a57575','#4b4760','#563a56','#f1cc7b','crown']
];

export function portrait(canvas, index) {
  const {rect:r, poly:p} = pixelTools(canvas);
  const [skin, shadow, hair, coat, accent, style] = costumes[index];
  const dark = '#1b1925';
  r('#292735',0,0,64,64);
  for (let y=5;y<64;y+=5) r('#333141',0,y,64,1);
  p('#414052',[[8,47],[8,24],[14,12],[25,6],[42,6],[55,16],[59,28],[59,49],[48,60],[22,60]]);
  p(dark,[[4,64],[7,55],[15,49],[25,45],[40,44],[51,48],[60,55],[62,64]]);
  p(coat,[[7,64],[10,56],[17,51],[28,47],[40,47],[52,51],[57,55],[60,64]]);
  p('#352d43',[[10,64],[14,57],[24,53],[30,64]]);
  p(accent,[[22,49],[31,54],[34,64],[28,60]]);
  p(accent,[[41,48],[36,54],[34,64],[41,59],[45,52]]);
  r(shadow,27,40,13,10);
  r(skin,30,43,7,7);
  p(dark,[[14,19],[19,12],[27,8],[43,8],[50,13],[54,23],[51,38],[44,44],[21,44],[15,36]]);
  p(hair,[[16,20],[20,14],[28,10],[43,10],[49,15],[52,23],[49,39],[43,41],[20,41],[17,33]]);
  r(shadow,18,28,30,9);
  p(shadow,[[21,20],[44,20],[47,26],[47,36],[44,42],[39,46],[29,46],[24,43],[21,38]]);
  p(skin,[[24,21],[40,20],[44,25],[44,35],[41,41],[38,43],[30,43],[25,39],[23,32]]);
  r(hair,25,27,7,2);
  r(hair,36,27,7,2);
  r('#f3dfbc',26,30,5,2);
  r('#f3dfbc',37,30,5,2);
  r(dark,28,30,2,3);
  r(dark,38,30,2,3);
  r(shadow,33,32,2,5);
  r('#6b414b',31,39,7,1);
  if (style === 'swept' || style === 'bob') {
    p(hair,[[17,23],[19,15],[26,11],[44,10],[49,15],[50,23],[46,28],[43,20],[34,20],[23,26]]);
    r(coat,24,14,13,2);
    if (style === 'bob') {r(hair,17,25,5,19);r(hair,46,24,5,20);r(accent,21,37,2,4);}
  }
  if (style === 'braid') {
    r(hair,19,16,29,7);r(hair,17,24,5,11);r(hair,46,24,6,25);
    r(accent,47,38,5,2);r(accent,48,45,4,2);
    r(coat,26,15,16,2);
  }
  if (style === 'cap' || style === 'hat') {
    p(coat,[[16,22],[18,13],[23,9],[43,9],[49,13],[51,22]]);
    r(accent,18,19,31,2);
    r(dark,13,22,style === 'hat' ? 44 : 38,4);
    r(coat,14,22,style === 'hat' ? 42 : 36,2);
  }
  if (style === 'glasses') {
    r(hair,22,13,25,6);r(hair,18,18,7,9);r(hair,44,18,6,8);
    r(dark,23,28,21,2);r(dark,24,29,8,5);r(dark,36,29,8,5);
    r(accent,25,30,5,1);r(accent,37,30,5,1);
  }
  if (style === 'crown') {
    p(accent,[[16,9],[23,13],[27,5],[34,12],[41,5],[45,13],[52,9],[48,22],[20,22]]);
    r('#936348',21,18,27,3);r('#a94e61',32,14,4,4);
  }
  r(accent,50,55,3,3);
}
