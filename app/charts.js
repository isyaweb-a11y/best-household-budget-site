// Dependency-free canvas charts: a bar chart, a donut and a trend line.
// Every chart draws from the numbers passed in, labels its values, and scales
// to the canvas it is given, so it stays readable on a phone.

function setup(canvas, height) {
  const dpr = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  canvas.style.height = height + 'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.font = '12px system-ui, sans-serif';
  return { ctx, width, height };
}

function fmtShort(n) {
  if (n >= 1000000) return (n / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + 'jt';
  return Math.round(n / 1000) + 'rb';
}

export function barChart(canvas, rows) {
  // rows: [{label, value, color}]
  const { ctx, width, height } = setup(canvas, 260);
  const max = Math.max(...rows.map((r) => r.value), 1);
  const left = 52, right = 12, top = 14, bottom = 30;
  const plotW = width - left - right, plotH = height - top - bottom;
  const bw = Math.min(44, (plotW / rows.length) * 0.55);
  ctx.strokeStyle = '#e2e8f0';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'right';
  for (let g = 0; g <= 4; g++) {
    const y = top + (plotH * g) / 4;
    const v = (max * (4 - g)) / 4;
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(width - right, y); ctx.stroke();
    ctx.fillText(fmtShort(v), left - 6, y + 4);
  }
  rows.forEach((r, i) => {
    const x = left + (plotW * (i + 0.5)) / rows.length - bw / 2;
    const h = (r.value / max) * plotH;
    ctx.fillStyle = r.color;
    ctx.fillRect(x, top + plotH - h, bw, h);
    ctx.fillStyle = '#1e293b';
    ctx.textAlign = 'center';
    ctx.fillText(fmtShort(r.value), x + bw / 2, top + plotH - h - 6);
    ctx.fillStyle = '#475569';
    ctx.fillText(r.label, x + bw / 2, height - 10);
  });
}

export function donutChart(canvas, rows) {
  // rows: [{label, value, color}]
  const { ctx, width, height } = setup(canvas, 240);
  const total = rows.reduce((s, r) => s + r.value, 0) || 1;
  const cx = 92, cy = height / 2, r = 78, inner = 48;
  let a = -Math.PI / 2;
  rows.forEach((row) => {
    const sweep = (row.value / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.fillStyle = row.color;
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a, a + sweep);
    ctx.closePath(); ctx.fill();
    a += sweep;
  });
  ctx.beginPath();
  ctx.fillStyle = '#ffffff';
  ctx.arc(cx, cy, inner, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1e293b';
  ctx.textAlign = 'center';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('Rp ' + (total / 1000000).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + 'jt', cx, cy - 2);
  ctx.font = '11px system-ui, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText('planned / month', cx, cy + 15);
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  rows.forEach((row, i) => {
    const y = 22 + i * 26;
    ctx.fillStyle = row.color;
    ctx.fillRect(196, y - 9, 12, 12);
    ctx.fillStyle = '#334155';
    ctx.fillText(row.label, 214, y + 2);
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';
    ctx.fillText(Math.round((row.value / total) * 100) + '%', width - 8, y + 2);
    ctx.textAlign = 'left';
  });
}

export function trendChart(canvas, months, series) {
  // months: ['Sep','Oct','Nov']; series: [{label, color, values}]
  const { ctx, width, height } = setup(canvas, 240);
  const all = series.flatMap((s) => s.values);
  const max = Math.max(...all, 1), min = Math.min(...all, 0);
  const left = 52, right = 14, top = 30, bottom = 30;
  const plotW = width - left - right, plotH = height - top - bottom;
  const span = max - min || 1;
  const yOf = (v) => top + plotH - ((v - min) / span) * plotH;
  const xOf = (i) => left + (plotW * i) / (months.length - 1);
  ctx.strokeStyle = '#e2e8f0';
  ctx.fillStyle = '#64748b';
  ctx.textAlign = 'right';
  for (let g = 0; g <= 3; g++) {
    const y = top + (plotH * g) / 3;
    const v = min + (span * (3 - g)) / 3;
    ctx.beginPath(); ctx.moveTo(left, y); ctx.lineTo(width - right, y); ctx.stroke();
    ctx.fillText(fmtShort(v), left - 6, y + 4);
  }
  // Legend sits above the plot, clear of the lines.
  ctx.textAlign = 'left';
  series.forEach((s, i) => {
    ctx.fillStyle = s.color;
    ctx.fillRect(left + i * 150, 8, 10, 10);
    ctx.fillStyle = '#334155';
    ctx.fillText(s.label, left + i * 150 + 15, 17);
  });
  series.forEach((s) => {
    ctx.strokeStyle = s.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    s.values.forEach((v, i) => { if (i === 0) ctx.moveTo(xOf(i), yOf(v)); else ctx.lineTo(xOf(i), yOf(v)); });
    ctx.stroke();
    ctx.fillStyle = s.color;
    s.values.forEach((v, i) => { ctx.beginPath(); ctx.arc(xOf(i), yOf(v), 4, 0, Math.PI * 2); ctx.fill(); });
    ctx.fillStyle = '#334155';
    ctx.textAlign = 'center';
    const ly = Math.max(12, yOf(s.values[s.values.length - 1]) - 10);
    ctx.fillText(fmtShort(s.values[s.values.length - 1]), xOf(s.values.length - 1), ly);
  });
  months.forEach((m, i) => {
    ctx.fillStyle = '#475569';
    ctx.textAlign = i === 0 ? 'left' : i === months.length - 1 ? 'right' : 'center';
    const mx = i === 0 ? left : i === months.length - 1 ? width - right : xOf(i);
    ctx.fillText(m, mx, height - 8);
  });
}
