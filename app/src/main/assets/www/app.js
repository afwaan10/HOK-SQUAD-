const RANKS = ['Bronze','Silver','Gold','Platinum','Diamond','Master','Grandmaster','Mythic','Epic','Legend'];
const ROLES = ['Clash','Jungle','Mid','Farm','Roam','Flex'];
const MODES = ['Ranked','Classic','Custom'];
const SERVERS = ['Indonesia','Filipina','Asia Tenggara','Lainnya'];
const LANGS = ['Indonesia','English','Filipino'];
const FORMATS = ['Single Elimination','Double Elimination','Swiss','Round Robin'];
const KEY = 'hoksquad-v1';

const user = (id, nick, rank, stars, peakRank, peakPoint, roles) =>
  ({ id, nick, avatar: '', rank, stars, peakRank, peakSeason: '', peakPoint, roles, server: 'Indonesia', lang: 'Indonesia' });

function seed() {
  const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  return {
    users: [
      user('me', 'Pemain Baru', 0, 0, 0, 0, ['Flex']),
      user('c1', 'Contoh_Raka', 7, 31, 8, 1650, ['Jungle']),
      user('c2', 'Contoh_Sinta', 6, 12, 7, 1420, ['Roam','Mid']),
      user('c3', 'Contoh_Bayu', 5, 3, 6, 1210, ['Farm'])
    ],
    lfg: [
      { id: 'l1', by: 'c1', need: ['Roam','Mid'], rank: 6, peakRank: 6, point: 1200, mode: 'Ranked', note: 'Contoh postingan. Push malam, wajib mic.', server: 'Indonesia', lang: 'Indonesia', slots: 2, joined: [], full: false },
      { id: 'l2', by: 'c3', need: ['Clash'], rank: 4, peakRank: 4, point: 0, mode: 'Classic', note: 'Contoh postingan. Santai.', server: 'Indonesia', lang: 'Indonesia', slots: 1, joined: [], full: false }
    ],
    tours: [
      { id: 't1', by: 'c2', name: 'Contoh: HOK Squad Cup', date: day(7), format: 'Single Elimination', rank: 0, peakRank: 0, point: 0, max: 8, teams: [{ name: 'Tim Garuda' }, { name: 'Tim Komodo' }, { name: 'Tim Elang' }], matches: [] }
    ],
    posts: [
      { id: 'p1', by: 'c2', text: 'Contoh postingan: siapa roam favorit kalian season ini?', img: '', video: '', likes: ['c1','c3'], comments: [{ by: 'c1', text: 'Masih nyari yang pas.' }] }
    ],
    notif: []
  };
}

let db;
try { db = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
db = db || seed();
const filter = { rank: '', peakRank: '', point: '', role: '', server: '', lang: '' };

const save = () => {
  try { localStorage.setItem(KEY, JSON.stringify(db)); }
  catch (e) { toast('Penyimpanan penuh. Gunakan gambar yang lebih kecil.'); }
};
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const who = id => db.users.find(u => u.id === id) || db.users[0];
const me = () => who('me');
const byId = (list, id) => db[list].find(x => x.id === id);
const notify = text => { db.notif.unshift({ text, at: new Date().toLocaleString('id-ID'), read: false }); };
function toast(t) {
  const el = $('#toast');
  el.textContent = t; el.style.display = 'block';
  clearTimeout(toast.t); toast.t = setTimeout(() => el.style.display = 'none', 2600);
}

const opts = (list, sel, byIndex) => list.map((x, i) =>
  `<option value="${byIndex ? i : esc(x)}" ${String(byIndex ? i : x) === String(sel) ? 'selected' : ''}>${esc(x)}</option>`).join('');
const any = (list, sel, byIndex) => `<option value="">Semua</option>` + opts(list, sel, byIndex);
const checks = (name, sel) => `<div class="checks">${ROLES.map(r => `<label><input type="checkbox" name="${name}" value="${r}" ${sel.includes(r) ? 'checked' : ''}>${r}</label>`).join('')}</div>`;
const av = (u, big) => u.avatar ? `<img class="av ${big ? 'big' : ''}" src="${esc(u.avatar)}" alt="">` : `<div class="av ${big ? 'big' : ''}">${esc(u.nick[0] || '?')}</div>`;
const rankChips = u => `<span class="chip rank">${RANKS[u.rank]} ${u.stars}★</span><span class="chip peak">Peak ${RANKS[u.peakRank]} · ${u.peakPoint} PP</span>`;
const reqChips = x => `<span class="chip rank">Min ${RANKS[x.rank]}</span><span class="chip peak">Peak min ${RANKS[x.peakRank]} · ${x.point} PP</span>`;
const meets = (u, x) => u.rank >= x.rank && u.peakRank >= x.peakRank && u.peakPoint >= x.point;
const reqFields = () => `<label>Minimal rank</label><select name="rank">${opts(RANKS, 0, true)}</select>
  <label>Minimal Peak Rank</label><select name="peakRank">${opts(RANKS, 0, true)}</select>
  <label>Minimal Peak Point</label><input name="point" type="number" min="0" value="0">`;

function lfgCard(p) {
  const u = who(p.by), closed = p.full || p.joined.length >= p.slots;
  return `<a class="card" href="#lfg/${p.id}">
    <div class="row">${av(u)}<div class="grow"><b>${esc(u.nick)}</b><div class="mut">${p.mode} · ${p.server} · ${p.lang}</div></div>
    <span class="chip ${closed ? 'full' : 'open'}">${closed ? 'Full' : 'Open'}</span></div>
    <div class="wrap">${rankChips(u)}</div>
    <div class="wrap"><span class="mut">Cari:</span>${p.need.map(r => `<span class="chip">${r}</span>`).join('')}</div></a>`;
}
const tourCard = t => `<a class="card" href="#tour/${t.id}"><b>${esc(t.name)}</b>
  <div class="mut">${t.format} · ${esc(t.date)} · ${t.teams.length}/${t.max} tim</div><div class="wrap">${reqChips(t)}</div></a>`;

function postCard(p) {
  const u = who(p.by);
  return `<div class="card post"><div class="row">${av(u)}<div class="grow"><b>${esc(u.nick)}</b><div class="wrap" style="margin:0">${rankChips(u)}</div></div></div>
    <p style="margin-top:8px;white-space:pre-wrap">${esc(p.text)}</p>
    ${p.img ? `<img src="${esc(p.img)}" alt="">` : ''}
    ${/^https?:\/\//i.test(p.video) ? `<p><a class="chip peak" href="${esc(p.video)}" target="_blank" rel="noopener">▶ Tonton clip</a></p>` : ''}
    <div class="wrap"><button class="btn alt sm" data-do="like" data-id="${p.id}">${p.likes.includes('me') ? '♥' : '♡'} ${p.likes.length}</button>
    <button class="btn alt sm" data-do="share" data-id="${p.id}">Bagikan</button></div>
    <details><summary>${p.comments.length} komentar</summary>
    ${p.comments.map(c => `<p><b>${esc(who(c.by).nick)}</b> ${esc(c.text)}</p>`).join('')}
    <form data-form="comment" data-id="${p.id}"><input name="text" placeholder="Tulis komentar" required maxlength="300"><button class="btn sm">Kirim</button></form></details></div>`;
}

const empty = t => `<p class="mut card">${t}</p>`;
const views = {
  home() {
    const next = [...db.tours].filter(t => !champion(t)).sort((a, b) => a.date.localeCompare(b.date));
    const hot = [...db.posts].sort((a, b) => b.likes.length + b.comments.length - a.likes.length - a.comments.length);
    return `${next[0] ? `<a class="card banner" href="#tour/${next[0].id}"><span class="mut">EVENT TERDEKAT</span><b>${esc(next[0].name)}</b>${esc(next[0].date)} · ${next[0].format}</a>` : ''}
      <div class="two"><a class="btn" href="#newlfg">Cari Tim</a><a class="btn alt" href="#newtour">Buat Turnamen</a></div>
      <h3>LFG terbaru</h3>${db.lfg.slice(0, 3).map(lfgCard).join('') || empty('Belum ada postingan.')}
      <h3>Turnamen akan datang</h3>${next.slice(0, 3).map(tourCard).join('') || empty('Belum ada turnamen.')}
      <h3>Komunitas populer</h3>${hot.slice(0, 2).map(postCard).join('') || empty('Belum ada postingan.')}`;
  },
  lfg(id) {
    if (id) {
      const p = byId('lfg', id); if (!p) return empty('Postingan tidak ditemukan.');
      const closed = p.full || p.joined.length >= p.slots, mine = p.by === 'me';
      return `<h2>Detail LFG</h2>${lfgCard(p)}<div class="card"><div class="wrap" style="margin:0">${reqChips(p)}</div>
        <p style="margin-top:8px">${esc(p.note) || '<span class="mut">Tanpa catatan.</span>'}</p>
        <p class="mut">Anggota masuk: ${p.joined.length}/${p.slots} ${p.joined.map(j => esc(who(j).nick)).join(', ')}</p></div>
        ${mine ? `<div class="two"><button class="btn alt" data-do="toggle" data-id="${p.id}">${p.full ? 'Buka lagi' : 'Tandai Full'}</button><button class="btn alt" data-do="dellfg" data-id="${p.id}">Hapus</button></div>`
          : `<button class="btn" data-do="join" data-id="${p.id}">${p.joined.includes('me') ? 'Batal gabung' : closed ? 'Sudah Full' : 'Gabung'}</button>`}`;
    }
    const f = filter;
    const list = db.lfg.filter(p => {
      const u = who(p.by);
      return (f.rank === '' || u.rank >= +f.rank) && (f.peakRank === '' || u.peakRank >= +f.peakRank) &&
        (f.point === '' || u.peakPoint >= +f.point) && (!f.role || p.need.includes(f.role)) &&
        (!f.server || p.server === f.server) && (!f.lang || p.lang === f.lang);
    });
    return `<h2>Cari Tim</h2><a class="btn" href="#newlfg">+ Buat LFG</a>
      <details class="card" style="margin-top:10px" ${Object.values(f).some(v => v !== '') ? 'open' : ''}><summary>Filter</summary><form data-form="filter">
      <label>Rank pembuat minimal</label><select name="rank">${any(RANKS, f.rank, true)}</select>
      <label>Peak Rank minimal</label><select name="peakRank">${any(RANKS, f.peakRank, true)}</select>
      <label>Peak Point minimal</label><input name="point" type="number" min="0" value="${esc(f.point)}">
      <label>Role dicari</label><select name="role">${any(ROLES, f.role)}</select>
      <label>Server</label><select name="server">${any(SERVERS, f.server)}</select>
      <label>Bahasa</label><select name="lang">${any(LANGS, f.lang)}</select>
      <button class="btn">Terapkan</button></form><button class="btn alt sm" data-do="reset">Reset filter</button></details>
      ${list.map(lfgCard).join('') || empty('Tidak ada yang cocok.')}`;
  },
  newlfg() {
    return `<h2>Buat LFG</h2><form class="card" data-form="lfg"><label>Role yang dicari</label>${checks('need', [])}
      <label>Jumlah slot</label><select name="slots">${opts([1,2,3,4], 1)}</select>${reqFields()}
      <label>Mode</label><select name="mode">${opts(MODES)}</select>
      <label>Server</label><select name="server">${opts(SERVERS, me().server)}</select>
      <label>Bahasa</label><select name="lang">${opts(LANGS, me().lang)}</select>
      <label>Catatan</label><textarea name="note" maxlength="300"></textarea><button class="btn">Posting</button></form>`;
  },
  tour(id) {
    if (!id) return `<h2>Turnamen</h2><a class="btn" href="#newtour">+ Buat Turnamen</a><div style="height:10px"></div>${db.tours.map(tourCard).join('') || empty('Belum ada turnamen.')}`;
    const t = byId('tours', id); if (!t) return empty('Turnamen tidak ditemukan.');
    const mine = t.by === 'me', started = t.matches.length > 0, champ = champion(t);
    let html = `<h2>${esc(t.name)}</h2>${tourCard(t)}${champ ? `<div class="card banner"><span class="mut">JUARA</span><b>${esc(champ)}</b></div>` : ''}`;
    if (!started) {
      if (t.teams.length >= t.max) html += empty('Slot tim sudah penuh.');
      else if (mine) html += `<form class="card" data-form="team" data-id="${t.id}"><label>Tambah tim (panitia)</label><input name="name" required maxlength="30"><button class="btn">Tambah tim</button></form>`;
      else if (t.teams.some(x => x.captain === 'me')) html += empty('Tim kamu sudah terdaftar.');
      else if (meets(me(), t)) html += `<form class="card" data-form="team" data-id="${t.id}"><label>Nama tim (kamu kapten)</label><input name="name" required maxlength="30"><button class="btn">Daftar</button></form>`;
      else html += empty('Rank atau Peak Point profilmu belum memenuhi syarat.');
      if (mine) html += `<button class="btn" data-do="start" data-id="${t.id}">Buat bracket</button>`;
    }
    html += `<h3>Tim (${t.teams.length})</h3><div class="card">${t.teams.map((x, i) => `${i + 1}. ${esc(x.name)}`).join('<br>') || 'Belum ada.'}</div>`;
    if (started) html += bracketHtml(t, mine);
    return html;
  },
  newtour() {
    return `<h2>Buat Turnamen</h2><form class="card" data-form="tour"><label>Nama</label><input name="name" required maxlength="50">
      <label>Tanggal</label><input name="date" type="date" required><label>Format</label><select name="format">${opts(FORMATS)}</select>
      <label>Maksimal tim</label><select name="max">${opts([4,8,16,32], 8)}</select>${reqFields()}<button class="btn">Buat</button></form>`;
  },
  feed() {
    return `<h2>Komunitas</h2><form class="card" data-form="post"><textarea name="text" placeholder="Apa kabar, Squad?" required maxlength="1000"></textarea>
      <label>Gambar (opsional)</label><input type="file" name="img" accept="image/*">
      <label>Link video clip (YouTube/TikTok)</label><input type="url" name="video" placeholder="https://"><button class="btn">Posting</button></form>
      ${db.posts.map(postCard).join('')}`;
  },
  board(mode) {
    const byRank = mode === 'rank';
    const list = [...db.users].sort((a, b) => byRank ? b.peakRank - a.peakRank || b.peakPoint - a.peakPoint : b.peakPoint - a.peakPoint || b.peakRank - a.peakRank);
    return `<h2>Leaderboard</h2><div class="two"><a class="btn ${byRank ? 'alt' : ''}" href="#board">Peak Point</a><a class="btn ${byRank ? '' : 'alt'}" href="#board/rank">Peak Rank</a></div>
      <div style="height:10px"></div>${list.map((u, i) => `<div class="card row"><b>#${i + 1}</b>${av(u)}<div class="grow"><b>${esc(u.nick)}</b><div class="wrap" style="margin:0">${rankChips(u)}</div></div></div>`).join('')}`;
  },
  me() {
    const u = me();
    const history = db.tours.filter(t => t.teams.some(x => x.captain === 'me'));
    const badges = [
      [u.rank >= 6, 'Grandmaster'], [u.peakPoint >= 1200, 'Peak 1200+'],
      [db.lfg.some(p => p.by === 'me'), 'Pencari Squad'], [history.length, 'Peserta Turnamen'],
      [history.some(t => champion(t) === t.teams.find(x => x.captain === 'me').name), 'Juara'],
      [db.posts.some(p => p.by === 'me'), 'Aktif di Komunitas']
    ].filter(b => b[0]);
    return `<div class="card row">${av(u, true)}<div class="grow"><h2>${esc(u.nick)}</h2><div class="wrap">${rankChips(u)}</div>
      <div class="mut">Season peak: ${esc(u.peakSeason) || '-'} · Role: ${u.roles.join(', ') || '-'}</div></div></div>
      <h3>Badge</h3><div class="card wrap">${badges.map(b => `<span class="chip rank">${b[1]}</span>`).join('') || '<span class="mut">Belum ada badge.</span>'}</div>
      <h3>History turnamen</h3>${history.map(tourCard).join('') || empty('Belum ikut turnamen.')}
      <h3>Edit profil</h3><form class="card" data-form="profile">
      <label>Nickname</label><input name="nick" required maxlength="24" value="${esc(u.nick)}">
      <label>Avatar</label><input type="file" name="avatar" accept="image/*">
      <label>Rank sekarang</label><select name="rank">${opts(RANKS, u.rank, true)}</select>
      <label>Bintang</label><input name="stars" type="number" min="0" value="${u.stars}">
      <label>Peak Rank</label><select name="peakRank">${opts(RANKS, u.peakRank, true)}</select>
      <label>Season Peak Rank</label><input name="peakSeason" maxlength="12" value="${esc(u.peakSeason)}" placeholder="contoh: S10">
      <label>Peak Point</label><input name="peakPoint" type="number" min="0" value="${u.peakPoint}">
      <label>Role favorit</label>${checks('roles', u.roles)}
      <label>Server</label><select name="server">${opts(SERVERS, u.server)}</select>
      <label>Bahasa</label><select name="lang">${opts(LANGS, u.lang)}</select>
      <button class="btn">Simpan</button></form>
      <button class="btn alt" data-do="wipe">Hapus semua data di HP ini</button>`;
  },
  notif() {
    const html = db.notif.map(n => `<div class="card">${n.read ? '' : '● '}${esc(n.text)}<div class="mut">${n.at}</div></div>`).join('');
    db.notif.forEach(n => n.read = true); save();
    return `<h2>Notifikasi</h2>${html || empty('Belum ada notifikasi.')}`;
  }
};

function champion(t) {
  const ms = t.matches; if (!ms.length) return null;
  const n = t.teams.length;
  if (t.format === 'Round Robin' || t.format === 'Swiss') {
    const done = ms.every(m => m.win !== null || m.b.t === BYE);
    if (!done || (t.format === 'Swiss' && ms.at(-1).round < swissRounds(n))) return null;
    const p = points(ms, n), top = Math.max(...p);
    return t.teams.filter((_, i) => p[i] === top).map(x => x.name).join(' & ') ;
  }
  const w = teamOf(ms, { w: ms.at(-1).id });
  return w === undefined || w === BYE ? null : t.teams[w].name;
}

function bracketHtml(t, mine) {
  const ms = t.matches, groups = {};
  for (const m of ms) {
    const a = teamOf(ms, m.a), b = teamOf(ms, m.b);
    if (a === BYE || b === BYE) continue;
    ((groups[m.side] ||= {})[m.round] ||= []).push([m, a, b]);
  }
  const btn = (m, x, other) => `<button class="${m.win !== null && m.win === x ? 'win' : ''}" data-do="win" data-id="${t.id}" data-m="${m.id}" data-team="${x}"
    ${mine && x !== undefined && other !== undefined ? '' : 'disabled'}>${x === undefined ? 'Menunggu' : esc(t.teams[x].name)}</button>`;
  let html = mine ? '<p class="mut">Ketuk nama tim untuk menetapkan pemenang.</p>' : '';
  for (const [side, rounds] of Object.entries(groups)) {
    html += `<h3>${side}</h3><div class="scroll"><div class="rounds">${Object.entries(rounds).map(([r, list]) =>
      `<div class="round"><span class="mut">Ronde ${r}</span>${list.map(([m, a, b]) => `<div class="match">${btn(m, a, b)}${btn(m, b, a)}</div>`).join('')}</div>`).join('')}</div></div>`;
  }
  if (t.format === 'Swiss' || t.format === 'Round Robin') {
    const p = points(ms, t.teams.length);
    html += `<h3>Klasemen</h3><div class="card"><table><tr><th>Tim</th><th>Menang</th></tr>${t.teams.map((x, i) => [x.name, p[i]]).sort((a, b) => b[1] - a[1]).map(([n, v]) => `<tr><td>${esc(n)}</td><td>${v}</td></tr>`).join('')}</table></div>`;
  }
  return html;
}

const actions = {
  like(d) { const p = byId('posts', d.id), i = p.likes.indexOf('me'); i < 0 ? p.likes.push('me') : p.likes.splice(i, 1); },
  share(d) {
    const p = byId('posts', d.id), text = `${who(p.by).nick}: ${p.text} ${p.video}`;
    if (navigator.share) navigator.share({ text }).catch(() => {});
    else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Teks disalin'));
    else location.href = 'https://wa.me/?text=' + encodeURIComponent(text);
  },
  join(d) {
    const p = byId('lfg', d.id), i = p.joined.indexOf('me');
    if (i >= 0) p.joined.splice(i, 1);
    else if (p.full || p.joined.length >= p.slots) return toast('Sudah Full');
    else if (!meets(me(), p)) return toast('Profilmu belum memenuhi syarat rank/Peak Point');
    else { p.joined.push('me'); notify(`Kamu gabung squad ${who(p.by).nick}`); }
  },
  toggle(d) { const p = byId('lfg', d.id); p.full = !p.full; },
  dellfg(d) { if (confirm('Hapus postingan ini?')) { db.lfg = db.lfg.filter(p => p.id !== d.id); location.hash = 'lfg'; } },
  reset() { Object.keys(filter).forEach(k => filter[k] = ''); },
  start(d) {
    const t = byId('tours', d.id), n = t.teams.length;
    if (n < 2) return toast('Minimal 2 tim');
    t.matches = t.format === 'Swiss' ? swissRound([], n, 1)
      : t.format === 'Round Robin' ? roundRobin(n)
      : elimination(n, t.format === 'Double Elimination');
    notify(`Bracket "${t.name}" sudah dibuat`);
  },
  win(d) {
    const t = byId('tours', d.id), m = t.matches[+d.m], team = +d.team;
    if (t.format === 'Swiss' && m.round < t.matches.at(-1).round) return toast('Ronde Swiss sebelumnya sudah dikunci');
    m.win = team;
    cleanup(t.matches);
    notify(`${t.name}: ${t.teams[team].name} menang`);
    if (t.format === 'Swiss' && t.matches.every(x => x.win !== null || x.b.t === BYE)) {
      const r = t.matches.at(-1).round;
      if (r < swissRounds(t.teams.length)) { swissRound(t.matches, t.teams.length, r + 1); notify(`${t.name}: ronde ${r + 1} siap`); }
    }
  },
  wipe() { if (confirm('Semua data akan hilang. Lanjut?')) db = seed(); }
};

function readImage(file, max) {
  return new Promise(done => {
    if (!file || !file.size) return done('');
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = img.width * k; c.height = img.height * k;
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      done(c.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = () => done('');
    img.src = url;
  });
}

const forms = {
  filter(f) { for (const k in filter) filter[k] = f.get(k); },
  lfg(f) {
    const need = f.getAll('need');
    if (!need.length) return toast('Pilih minimal satu role');
    db.lfg.unshift({ id: uid(), by: 'me', need, rank: +f.get('rank'), peakRank: +f.get('peakRank'), point: +f.get('point'), mode: f.get('mode'), note: f.get('note'), server: f.get('server'), lang: f.get('lang'), slots: +f.get('slots'), joined: [], full: false });
    location.hash = 'lfg';
  },
  tour(f) {
    const id = uid();
    db.tours.unshift({ id, by: 'me', name: f.get('name'), date: f.get('date'), format: f.get('format'), rank: +f.get('rank'), peakRank: +f.get('peakRank'), point: +f.get('point'), max: +f.get('max'), teams: [], matches: [] });
    location.hash = 'tour/' + id;
  },
  team(f, id) {
    const t = byId('tours', id), name = f.get('name').trim();
    if (!name || t.teams.some(x => x.name.toLowerCase() === name.toLowerCase())) return toast('Nama tim kosong atau sudah dipakai');
    t.teams.push(t.by === 'me' ? { name } : { name, captain: 'me' });
    notify(`${name} terdaftar di ${t.name}`);
  },
  async post(f) {
    const img = await readImage(f.get('img'), 900);
    db.posts.unshift({ id: uid(), by: 'me', text: f.get('text'), img, video: f.get('video'), likes: [], comments: [] });
  },
  comment(f, id) { byId('posts', id).comments.push({ by: 'me', text: f.get('text') }); },
  async profile(f) {
    const u = me(), avatar = await readImage(f.get('avatar'), 160);
    Object.assign(u, { nick: f.get('nick').trim() || u.nick, rank: +f.get('rank'), stars: +f.get('stars'), peakRank: +f.get('peakRank'), peakSeason: f.get('peakSeason'), peakPoint: +f.get('peakPoint'), roles: f.getAll('roles'), server: f.get('server'), lang: f.get('lang') });
    if (avatar) u.avatar = avatar;
    toast('Profil disimpan');
  }
};

const TABS = [['home','Home'],['lfg','LFG'],['tour','Turnamen'],['feed','Feed'],['board','Ranking'],['me','Profil']];
function render(keepScroll) {
  const [page, id] = (location.hash.slice(1) || 'home').split('/');
  const name = views[page] ? page : 'home';
  const y = scrollY;
  $('#view').innerHTML = views[name](id);
  const tab = { newlfg: 'lfg', newtour: 'tour' }[name] || name;
  $('#nav').innerHTML = TABS.map(([k, l]) => `<a href="#${k}" class="${k === tab ? 'on' : ''}">${l}</a>`).join('');
  const unread = db.notif.filter(n => !n.read).length;
  $('#bell').textContent = unread ? `Notif (${unread})` : 'Notif';
  $('#bell').className = unread ? 'on' : '';
  scrollTo(0, keepScroll ? y : 0);
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-do]');
  if (!el) return;
  actions[el.dataset.do](el.dataset);
  save(); render(true);
});
document.addEventListener('submit', async e => {
  e.preventDefault();
  const form = e.target;
  await forms[form.dataset.form](new FormData(form), form.dataset.id);
  save(); render(true);
});
addEventListener('hashchange', () => render());
render();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
