// Logika turnamen. Tim dirujuk dengan nomor urut; -1 berarti BYE.
const BYE = -1;

function seedOrder(n) {
  let o = [0];
  while (o.length < n) o = o.flatMap(s => [s, o.length * 2 - 1 - s]);
  return o;
}

function elimination(count, double) {
  const size = 2 ** Math.ceil(Math.log2(count));
  const matches = [];
  const add = (side, round, a, b) => {
    const m = { id: matches.length, side, round, a, b, win: null };
    matches.push(m);
    return m;
  };
  const W = m => ({ w: m.id }), L = m => ({ l: m.id });
  const slots = seedOrder(size).map(s => ({ t: s < count ? s : BYE }));
  const pairUp = (side, round, list) => {
    const out = [];
    for (let i = 0; i < list.length; i += 2) out.push(add(side, round, list[i], list[i + 1]));
    return out;
  };
  const upper = [pairUp('Upper', 1, slots)];
  while (upper.at(-1).length > 1) upper.push(pairUp('Upper', upper.length + 1, upper.at(-1).map(W)));
  if (double && upper.length > 1) {
    let r = 1;
    let low = pairUp('Lower', r, upper[0].map(L));
    for (let i = 1; i < upper.length; i++) {
      const drop = [...upper[i]].reverse();
      r++;
      low = low.map((m, j) => add('Lower', r, W(m), L(drop[j])));
      if (low.length > 1) { r++; low = pairUp('Lower', r, low.map(W)); }
    }
    add('Grand Final', 1, W(upper.at(-1)[0]), W(low[0]));
  }
  return matches;
}

// undefined = belum diketahui
function teamOf(ms, src) {
  if (src.t !== undefined) return src.t;
  const m = ms[src.w !== undefined ? src.w : src.l];
  const a = teamOf(ms, m.a), b = teamOf(ms, m.b);
  if (a === undefined || b === undefined) return undefined;
  let win, lose;
  if (a === BYE) { win = b; lose = BYE; }
  else if (b === BYE) { win = a; lose = BYE; }
  else if (m.win === null) return undefined;
  else { win = m.win; lose = m.win === a ? b : a; }
  return src.w !== undefined ? win : lose;
}

// Hasil yang tidak lagi cocok (karena hasil sebelumnya diubah) dihapus
function cleanup(ms) {
  for (const m of ms) {
    if (m.win !== null && m.win !== teamOf(ms, m.a) && m.win !== teamOf(ms, m.b)) m.win = null;
  }
}

function roundRobin(count) {
  const ids = [...Array(count).keys()];
  if (count % 2) ids.push(BYE);
  const ms = [];
  for (let r = 1; r < ids.length; r++) {
    for (let i = 0; i < ids.length / 2; i++) {
      const a = ids[i], b = ids[ids.length - 1 - i];
      if (a !== BYE && b !== BYE) ms.push({ id: ms.length, side: 'Liga', round: r, a: { t: a }, b: { t: b }, win: null });
    }
    ids.splice(1, 0, ids.pop());
  }
  return ms;
}

function points(ms, count) {
  const p = Array(count).fill(0);
  for (const m of ms) {
    if (m.win !== null) p[m.win]++;
    else if (m.b.t === BYE) p[m.a.t]++;
  }
  return p;
}

const swissRounds = count => Math.ceil(Math.log2(count));

// Pasangkan tim dengan poin terdekat; cari susunan tanpa lawan ulang
function swissRound(ms, count, round) {
  const p = points(ms, count);
  const order = [...Array(count).keys()].sort((x, y) => p[y] - p[x] || x - y);
  const played = (x, y) => ms.some(m => (m.a.t === x && m.b.t === y) || (m.a.t === y && m.b.t === x));
  let bye = null;
  if (count % 2) {
    bye = [...order].reverse().find(t => !ms.some(m => m.a.t === t && m.b.t === BYE));
    if (bye === undefined) bye = order.at(-1);
    order.splice(order.indexOf(bye), 1);
  }
  let steps = 0;
  const pair = (list, strict) => {
    if (!list.length) return [];
    const [x, ...rest] = list;
    for (const y of rest) {
      if (strict && (played(x, y) || ++steps > 20000)) continue;
      const tail = pair(rest.filter(t => t !== y), strict);
      if (tail) return [[x, y], ...tail];
    }
    return null;
  };
  const pairs = pair(order, true) || pair(order, false);
  if (bye !== null) pairs.push([bye, BYE]);
  pairs.forEach(([a, b]) => ms.push({ id: ms.length, side: 'Swiss', round, a: { t: a }, b: { t: b }, win: null }));
  return ms;
}

if (typeof module !== 'undefined') module.exports = { BYE, elimination, teamOf, cleanup, roundRobin, points, swissRound, swissRounds };
