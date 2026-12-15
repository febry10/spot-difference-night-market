// differences.js — every difference in the game, one entry per difference.
// One job: say WHAT differs between panel A and panel B, and draw it in each form.
// draw(ctx, 'A') draws the element as it appears on the left panel; draw(ctx, 'B')
// as it appears on the right. The base scene (scenes.js) never draws these elements.
// x, y, r are panel coordinates; r is the click tolerance radius.

import { circle, drawBowl, drawCat, drawLantern, rr, star } from './scenes.js';

/** Draw a row of sate skewers on the grill. */
function drawSkewers(ctx, count) {
  for (let i = 0; i < count; i++) {
    const x = 132 + i * 16;
    ctx.strokeStyle = '#d9c7a7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 238);
    ctx.lineTo(x, 258);
    ctx.stroke();
    ctx.fillStyle = '#a0522d';
    for (let j = 0; j < 3; j++) {
      ctx.fillRect(x - 4, 240 + j * 6, 8, 5);
    }
  }
}

function drawSteam(ctx, count) {
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < count; i++) {
    const x = 196 + i * 22;
    ctx.beginPath();
    ctx.moveTo(x, 202);
    ctx.quadraticCurveTo(x + 8, 188, x, 176);
    ctx.stroke();
  }
}

function drawSpoons(ctx, count) {
  for (let i = 0; i < count; i++) {
    const x = 304 + i * 5;
    ctx.strokeStyle = '#c0c0c0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 226);
    ctx.lineTo(x + 2, 214);
    ctx.stroke();
    ctx.fillStyle = '#dfe3e6';
    ctx.beginPath();
    ctx.ellipse(x + 2, 212, 3.5, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLimes(ctx, count) {
  const spots = [
    [374, 330],
    [388, 326],
    [396, 334],
  ];
  ctx.fillStyle = '#80b918';
  for (let i = 0; i < count; i++) {
    circle(ctx, spots[i][0], spots[i][1], 8);
    ctx.fill();
    ctx.fillStyle = '#a7c957';
    circle(ctx, spots[i][0] - 2, spots[i][1] - 2, 2.5);
    ctx.fill();
    ctx.fillStyle = '#80b918';
  }
}

function drawUmbrella(ctx, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(150, 132);
  ctx.quadraticCurveTo(279, 62, 408, 132);
  ctx.quadraticCurveTo(279, 108, 150, 132);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e9c46a';
  ctx.beginPath();
  ctx.moveTo(279, 66);
  ctx.lineTo(292, 92);
  ctx.lineTo(266, 92);
  ctx.closePath();
  ctx.fill();
}

function drawAwningStripe(ctx, x, w, colour) {
  ctx.fillStyle = colour;
  ctx.fillRect(x, 158, w, 34);
  circle(ctx, x + w / 2, 192, w / 2);
  ctx.fill();
}

export const DIFFS = [
  // ---- Level 1: Warung Sate Senja (7) ----
  [
    {
      id: 'sun-moon', x: 470, y: 70, r: 30, label: 'Matahari jadi bulan sabit',
      draw(ctx, v) {
        if (v === 'A') {
          ctx.fillStyle = '#ffb703';
          circle(ctx, 470, 70, 26);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,183,3,0.3)';
          circle(ctx, 470, 70, 34);
          ctx.fill();
        } else {
          ctx.fillStyle = '#f1faee';
          circle(ctx, 470, 70, 22);
          ctx.fill();
          ctx.fillStyle = '#6b2d5c'; // bite taken out of the moon
          circle(ctx, 480, 64, 19);
          ctx.fill();
        }
      },
    },
    {
      id: 'lantern', x: 210, y: 212, r: 17, label: 'Lampion tengah hilang',
      draw(ctx, v) {
        if (v === 'A') {
          ctx.strokeStyle = '#2d1b3d';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(210, 192);
          ctx.lineTo(210, 200);
          ctx.stroke();
          drawLantern(ctx, 210, 214, 13);
        }
      },
    },
    {
      id: 'awning-stripe', x: 193, y: 175, r: 18, label: 'Warna garis tenda berubah',
      draw(ctx, v) {
        // stripe 3 of the awning: red on the left, teal on the right
        drawAwningStripe(ctx, 175.5, 36.5, v === 'A' ? '#e63946' : '#2a9d8f');
      },
    },
    {
      id: 'cat', x: 452, y: 330, r: 24, label: 'Kucing oren hilang',
      draw(ctx, v) {
        if (v === 'A') drawCat(ctx, 452, 336, 1, '#e07a3f');
      },
    },
    {
      id: 'skewers', x: 166, y: 246, r: 22, label: 'Satu tusuk sate hilang',
      draw(ctx, v) {
        drawSkewers(ctx, v === 'A' ? 5 : 4);
      },
    },
    {
      id: 'sign-star', x: 398, y: 208, r: 13, label: 'Bintang di papan nama hilang',
      draw(ctx, v) {
        if (v === 'A') {
          ctx.fillStyle = '#e63946';
          star(ctx, 398, 208, 9);
          ctx.fill();
        }
      },
    },
    {
      id: 'limes', x: 384, y: 330, r: 18, label: 'Satu jeruk nipis hilang',
      draw(ctx, v) {
        drawLimes(ctx, v === 'A' ? 3 : 2);
      },
    },
  ],
  // ---- Level 2: Gerobak Bakso Pakde (10) ----
  [
    {
      id: 'umbrella', x: 279, y: 100, r: 24, label: 'Warna payung berubah',
      draw(ctx, v) {
        drawUmbrella(ctx, v === 'A' ? '#2a9d8f' : '#e63946');
      },
    },
    {
      id: 'steam', x: 218, y: 190, r: 20, label: 'Satu kepul uap hilang',
      draw(ctx, v) {
        drawSteam(ctx, v === 'A' ? 3 : 2);
      },
    },
    {
      id: 'bowl-stack', x: 388, y: 216, r: 16, label: 'Satu mangkuk di tumpukan hilang',
      draw(ctx, v) {
        if (v === 'A') drawBowl(ctx, 388, 217, 13, '#2a9d8f', '#f4d35e');
      },
    },
    {
      id: 'price', x: 498, y: 224, r: 14, label: 'Harga bakso naik',
      draw(ctx, v) {
        ctx.fillStyle = '#ffd166';
        ctx.font = 'bold 14px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(v === 'A' ? '10K' : '15K', 498, 224);
      },
    },
    {
      id: 'kecap', x: 144, y: 232, r: 14, label: 'Botol kecap hilang',
      draw(ctx, v) {
        if (v === 'A') {
          ctx.fillStyle = '#e76f51';
          rr(ctx, 138, 218, 12, 28, 3);
          ctx.fill();
          ctx.fillStyle = '#7f1d1d';
          ctx.fillRect(141, 212, 6, 6);
        }
      },
    },
    {
      id: 'lamp', x: 470, y: 140, r: 18, label: 'Lampu gantung padam',
      draw(ctx, v) {
        if (v === 'A') drawLantern(ctx, 470, 140, 12, '#ffd166', true);
      },
    },
    {
      id: 'hubcap', x: 168, y: 360, r: 13, label: 'Tutup roda hilang',
      draw(ctx, v) {
        ctx.fillStyle = v === 'A' ? '#adb5bd' : '#2d2d2d';
        circle(ctx, 168, 360, 7);
        ctx.fill();
      },
    },
    {
      id: 'spoons', x: 309, y: 220, r: 14, label: 'Satu sendok hilang',
      draw(ctx, v) {
        drawSpoons(ctx, v === 'A' ? 3 : 2);
      },
    },
    {
      id: 'chili-bowl', x: 420, y: 236, r: 15, label: 'Mangkuk sambal hilang',
      draw(ctx, v) {
        if (v === 'A') drawBowl(ctx, 420, 238, 12, '#e63946', '#d90429');
      },
    },
    {
      id: 'tissue', x: 345, y: 240, r: 14, label: 'Warna kotak tisu berubah',
      draw(ctx, v) {
        ctx.fillStyle = v === 'A' ? '#2a9d8f' : '#ff8fa3';
        rr(ctx, 332, 232, 26, 16, 3);
        ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.fillRect(338, 228, 14, 5);
      },
    },
  ],
  // ---- Level 3: Pasar Malam Ramai (12) ----
  [
    {
      id: 'cabin', x: 522, y: 132, r: 15, label: 'Warna kabin bianglala berubah',
      draw(ctx, v) {
        ctx.fillStyle = v === 'A' ? '#e63946' : '#ffd166';
        circle(ctx, 522, 132, 10);
        ctx.fill();
        ctx.strokeStyle = '#1d1533';
        ctx.lineWidth = 2;
        circle(ctx, 522, 132, 10);
        ctx.stroke();
      },
    },
    {
      id: 'balloon', x: 332, y: 94, r: 16, label: 'Satu balon hilang',
      draw(ctx, v) {
        if (v === 'A') {
          ctx.fillStyle = '#ff8fa3';
          ctx.beginPath();
          ctx.ellipse(332, 94, 11, 14, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.6)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(332, 108);
          ctx.quadraticCurveTo(336, 134, 332, 158);
          ctx.stroke();
        }
      },
    },
    {
      id: 'awning-stripe-3', x: 115, y: 183, r: 15, label: 'Warna garis tenda sate berubah',
      draw(ctx, v) {
        ctx.fillStyle = v === 'A' ? '#e63946' : '#2a9d8f';
        ctx.fillRect(104.5, 168, 21.5, 30);
        circle(ctx, 115, 198, 10.75);
        ctx.fill();
      },
    },
    {
      id: 'sign-letter', x: 104, y: 221, r: 14, label: 'Satu huruf di papan berubah',
      draw(ctx, v) {
        ctx.fillStyle = '#ffb703';
        rr(ctx, 66, 206, 76, 30, 5);
        ctx.fill();
        ctx.fillStyle = '#7f1d1d';
        ctx.font = 'bold 15px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(v === 'A' ? 'SATE' : 'SATI', 104, 221);
      },
    },
    {
      id: 'lantern-3', x: 330, y: 216, r: 15, label: 'Lampion di warung es teh hilang',
      draw(ctx, v) {
        if (v === 'A') {
          ctx.strokeStyle = '#2d1b3d';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(330, 204);
          ctx.lineTo(330, 206);
          ctx.stroke();
          drawLantern(ctx, 330, 218, 12);
        }
      },
    },
    {
      id: 'es-campur', x: 475, y: 295, r: 14, label: 'Warna tulisan es campur berubah',
      draw(ctx, v) {
        ctx.fillStyle = '#e9c46a';
        rr(ctx, 430, 282, 90, 20, 5);
        ctx.fill();
        ctx.fillStyle = v === 'A' ? '#7f1d1d' : '#2a9d8f';
        ctx.font = 'bold 12px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('ES CAMPUR', 475, 292);
      },
    },
    {
      id: 'sky-star', x: 90, y: 50, r: 13, label: 'Satu bintang di langit hilang',
      draw(ctx, v) {
        if (v === 'A') {
          ctx.fillStyle = '#fff8d6';
          star(ctx, 90, 50, 8, 4);
          ctx.fill();
        }
      },
    },
    {
      id: 'flag', x: 259, y: 112, r: 13, label: 'Warna bendera berubah',
      draw(ctx, v) {
        ctx.fillStyle = v === 'A' ? '#e63946' : '#8ecae6';
        ctx.beginPath();
        ctx.moveTo(250, 106);
        ctx.lineTo(268, 106);
        ctx.lineTo(259, 122);
        ctx.closePath();
        ctx.fill();
      },
    },
    {
      id: 'third-cup', x: 328, y: 248, r: 13, label: 'Satu gelas es teh hilang',
      draw(ctx, v) {
        if (v === 'A') {
          ctx.fillStyle = '#f4a261';
          rr(ctx, 328, 240, 16, 20, 3);
          ctx.fill();
          ctx.fillStyle = '#fff';
          ctx.fillRect(334, 234, 4, 10);
        }
      },
    },
    {
      id: 'counter-cat', x: 200, y: 248, r: 16, label: 'Kucing di atas meja hilang',
      draw(ctx, v) {
        if (v === 'A') drawCat(ctx, 200, 256, 0.75, '#2b2d42');
      },
    },
    {
      id: 'es-teh-bowl', x: 360, y: 254, r: 13, label: 'Mangkuk di warung es teh hilang',
      draw(ctx, v) {
        if (v === 'A') drawBowl(ctx, 360, 254, 11, '#e76f51', '#f4d35e');
      },
    },
    {
      id: 'moon', x: 500, y: 60, r: 17, label: 'Bulan jadi sabit',
      draw(ctx, v) {
        if (v === 'A') {
          ctx.fillStyle = '#f1faee';
          circle(ctx, 500, 60, 15);
          ctx.fill();
        } else {
          ctx.fillStyle = '#f1faee';
          circle(ctx, 500, 60, 15);
          ctx.fill();
          ctx.fillStyle = '#241a4d';
          circle(ctx, 508, 55, 13);
          ctx.fill();
        }
      },
    },
  ],
];
