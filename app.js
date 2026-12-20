/* KantinKu - satu alur data: Menu -> Keranjang -> Pesanan -> Bayar -> Lacak -> Riwayat */
const SES = (() => { try { return JSON.parse(localStorage.getItem('kk-user')); } catch (e) { return null; } })();
if (!SES) location.replace('login.html');
const KAT = { berat: 'Makanan Berat', minuman: 'Minuman', ringan: 'Makanan Ringan' };
const BG = { berat: '#fff1df', minuman: '#eaf5ff', ringan: '#fff0ed' };
const MENU = [
  { id: 'geprek', n: 'Nasi Ayam Geprek', t: 'Warung Bu Sari', k: 'berat', h: 18000, r: 4.8, f: 'ayam-geprek' },
  { id: 'nasgor', n: 'Nasi Goreng Spesial', t: 'Warung Bu Sari', k: 'berat', h: 15000, r: 4.8, f: 'nasi-goreng' },
  { id: 'mieayam', n: 'Mie Ayam Bakso', t: 'Bakso Pak Ali', k: 'berat', h: 20000, r: 4.9, f: 'mie-ayam', x: 1 },
  { id: 'soto', n: 'Soto Ayam', t: 'Dapur Bu Rini', k: 'berat', h: 16000, r: 4.7, e: '🍲' },
  { id: 'rames', n: 'Nasi Rames', t: 'Warung Bu Sari', k: 'berat', h: 14000, r: 4.6, e: '🍱', p: 20 },
  { id: 'baksou', n: 'Bakso Urat', t: 'Bakso Pak Ali', k: 'berat', h: 17000, r: 4.8, e: '🥣' },
  { id: 'gado', n: 'Gado-Gado', t: 'Mpok Ina', k: 'berat', h: 13000, r: 4.5, e: '🥗' },
  { id: 'uduk', n: 'Nasi Uduk Komplit', t: 'Dapur Bu Rini', k: 'berat', h: 15000, r: 4.7, e: '🍚' },
  { id: 'esteh', n: 'Es Teh Lemon', t: 'Fresh Drink', k: 'minuman', h: 7000, r: 4.7, f: 'es-teh-lemon' },
  { id: 'esjeruk', n: 'Es Jeruk Peras', t: 'Fresh Drink', k: 'minuman', h: 6000, r: 4.6, e: '🍊', p: 10 },
  { id: 'kopi', n: 'Kopi Susu Gula Aren', t: 'Kopi Kampus', k: 'minuman', h: 12000, r: 4.9, e: '☕' },
  { id: 'alpukat', n: 'Jus Alpukat', t: 'Fresh Drink', k: 'minuman', h: 14000, r: 4.8, e: '🥑', p: 20 },
  { id: 'teh', n: 'Teh Manis Hangat', t: 'Warung Bu Sari', k: 'minuman', h: 4000, r: 4.5, e: '🍵' },
  { id: 'milo', n: 'Es Milo', t: 'Kopi Kampus', k: 'minuman', h: 8000, r: 4.7, e: '🥛' },
  { id: 'pisgor', n: 'Pisang Goreng', t: 'Gorengan Pak Joko', k: 'ringan', h: 8000, r: 4.6, e: '🍌', p: 15 },
  { id: 'kentang', n: 'Kentang Goreng', t: 'Snack Corner', k: 'ringan', h: 10000, r: 4.5, e: '🍟' },
  { id: 'risol', n: 'Risol Mayo', t: 'Snack Corner', k: 'ringan', h: 9000, r: 4.8, e: '🥟', p: 15 },
  { id: 'cireng', n: 'Cireng Bumbu Rujak', t: 'Gorengan Pak Joko', k: 'ringan', h: 7000, r: 4.6, e: '🧆' },
  { id: 'roti', n: 'Roti Bakar Cokelat', t: 'Snack Corner', k: 'ringan', h: 11000, r: 4.7, e: '🍞' }
];

/* Ilustrasi makanan (SVG). Jika ada foto images/<id>.jpg, foto otomatis menggantikannya. */
const E = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`;
const Ci = (x, y, r, f) => E(x, y, r, r, f);
const Rc = (x, y, w, h, r, f, rot = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${rot ? ` transform="rotate(${rot} ${x + w / 2} ${y + h / 2})"` : ''}/>`;
const Ln = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const piring = () => E(150, 156, 104, 14, 'rgba(0,0,0,.12)') + E(150, 120, 108, 52, '#fff') + E(150, 120, 90, 41, '#efe9df');
const mangkuk = k => E(150, 160, 92, 12, 'rgba(0,0,0,.12)') + '<path d="M50 100h200c0 54-42 64-100 64s-100-10-100-64z" fill="#fff"/>' + E(150, 100, 100, 25, '#e9e3d9') + E(150, 101, 90, 20, k);
const gelas = (c, tinggi = 72) => E(150, 172, 58, 8, 'rgba(0,0,0,.12)') + '<path d="M104 42h92l-11 116c-1 6-6 8-12 8h-46c-6 0-11-2-12-8z" fill="rgba(255,255,255,.6)" stroke="#fff" stroke-width="3"/>' +
  `<path d="M${109 + (tinggi - 72) * .1} ${tinggi}h${82 - (tinggi - 72) * .2}l-8 ${156 - tinggi}c-1 5-5 6-10 6h-46c-5 0-9-1-10-6z" fill="${c}"/>`;
const es = () => Rc(118, 80, 22, 22, 5, 'rgba(255,255,255,.55)', -12) + Rc(152, 88, 22, 22, 5, 'rgba(255,255,255,.5)', 10) + Rc(134, 116, 22, 22, 5, 'rgba(255,255,255,.45)', -6);
const sedotan = c => Rc(163, 14, 6, 80, 3, c, 12);
const DRAW = {
  soto: () => mangkuk('#f0c04a') + E(122, 101, 19, 11, '#fff') + E(122, 101, 8, 6, '#f6b21b') + Ci(172, 98, 10, '#c98a4b') + Ci(150, 108, 8, '#c98a4b') + Ci(190, 106, 6, '#4c9a2a') + Ci(108, 110, 5, '#4c9a2a') + Ci(160, 92, 4, '#4c9a2a') + Ln('M196 90q8-14 0-24M176 86q8-14 0-22', 'rgba(255,255,255,.8)', 4),
  rames: () => piring() + E(114, 110, 31, 25, '#fff') + E(172, 92, 24, 13, '#4c9a2a') + Rc(150, 112, 36, 12, 5, '#b98a4a', -10) + Rc(158, 128, 36, 12, 5, '#b98a4a', 8) + E(106, 138, 17, 9, '#fff') + Ci(106, 138, 6, '#f6b21b') + Ci(196, 100, 10, '#d6452d'),
  baksou: () => mangkuk('#e0b66b') + Ln('M70 104q20-10 40 0t40 0t40 0', '#f3d27a', 6) + Ci(118, 102, 16, '#b8977a') + Ci(156, 98, 16, '#a98666') + Ci(192, 104, 15, '#b8977a') + Ci(140, 114, 13, '#a98666') + E(100, 94, 14, 6, '#4c9a2a') + E(206, 94, 12, 5, '#4c9a2a'),
  gado: () => piring() + E(112, 104, 32, 17, '#6fbf4a') + E(124, 98, 22, 10, '#8ed26a') + Rc(148, 108, 26, 18, 6, '#e8c27a') + Ci(190, 106, 12, '#fff') + Ci(190, 106, 5, '#f6b21b') + Rc(118, 126, 28, 16, 4, '#d9a45b') + E(160, 130, 44, 14, '#8a5a2b') + Ci(150, 126, 2, '#c99a62') + Ci(172, 134, 2, '#c99a62') + Ci(186, 128, 2, '#c99a62'),
  uduk: () => piring() + E(116, 114, 33, 25, '#f7efd6') + E(178, 112, 25, 16, '#c4701f') + E(172, 107, 15, 7, '#d98a33') + Rc(150, 132, 36, 11, 4, '#b98a4a', 6) + Ci(208, 128, 8, '#a7d36a') + Ci(192, 138, 8, '#a7d36a') + Ci(106, 140, 8, '#d6452d'),
  esjeruk: () => gelas('#f6a21b') + es() + sedotan('#e5533d') + Ci(198, 48, 21, '#f48a12') + Ci(198, 48, 16, '#ffd36b') + Ln('M198 34v28M184 48h28M188 38l20 20M208 38l-20 20', '#f6b83a', 2),
  kopi: () => gelas('#6b3f1d') + '<path d="M109 72h82l-3 30c-18 8-58 8-76 0z" fill="#f3e3cc"/>' + es() + sedotan('#26332c'),
  alpukat: () => gelas('#a9cf5a') + Ln('M112 86q12 14 24 0t24 0t24 0', '#4a2a14', 5) + sedotan('#f2f2f2') + Ci(198, 52, 14, '#4c7a24') + Ci(198, 52, 6, '#8a5a2b'),
  teh: () => E(150, 160, 84, 12, '#efe9df') + '<path d="M95 92h110c0 42-18 64-55 64s-55-22-55-64z" fill="#fff"/>' + E(150, 92, 56, 11, '#c9701c') + Ln('M205 104c26-2 24 30-6 34', '#fff', 9) + Ln('M130 72q-9-14 0-28M154 70q-9-14 0-28M178 72q-9-14 0-28', 'rgba(255,255,255,.85)', 5),
  milo: () => gelas('#7a4a2a') + E(150, 74, 40, 8, '#d9b48a') + es() + sedotan('#4c9a2a'),
  pisgor: () => piring() + Rc(92, 104, 44, 20, 10, '#e3a83a', -8) + Rc(132, 90, 44, 20, 10, '#d9982a', 6) + Rc(172, 104, 44, 20, 10, '#e3a83a', -4) + Rc(112, 128, 44, 20, 10, '#d9982a', 4) + Rc(158, 128, 44, 20, 10, '#e3a83a', -6) + Ci(110, 110, 2, '#b8761a') + Ci(190, 112, 2, '#b8761a') + Ci(150, 98, 2, '#b8761a'),
  kentang: () => E(150, 172, 62, 8, 'rgba(0,0,0,.12)') + Rc(112, 50, 9, 60, 3, '#f6c744', -8) + Rc(124, 38, 9, 70, 3, '#f1b92f', -2) + Rc(138, 46, 9, 64, 3, '#f6c744', 3) + Rc(152, 34, 9, 76, 3, '#f1b92f', 6) + Rc(166, 44, 9, 66, 3, '#f6c744', 10) + Rc(178, 56, 9, 54, 3, '#f1b92f', 14) + '<path d="M104 100h92l-10 66h-72z" fill="#d9382e"/>' + Rc(128, 120, 44, 18, 6, '#fff'),
  risol: () => piring() + E(122, 112, 30, 20, '#e0a040') + E(122, 112, 24, 14, '#eab75a') + E(176, 122, 30, 20, '#e0a040') + E(176, 122, 24, 14, '#eab75a') + E(150, 98, 28, 18, '#e0a040') + Ln('M110 112q10-8 20 0M164 122q10-8 20 0M138 98q10-8 20 0', '#fff7d6', 4),
  cireng: () => piring() + Ci(112, 108, 17, '#e8b55a') + Ci(146, 100, 17, '#dfa84a') + Ci(128, 134, 17, '#e8b55a') + Ci(162, 132, 17, '#dfa84a') + Ci(106, 104, 5, '#f4d48e') + Ci(140, 96, 5, '#f4d48e') + Ci(196, 114, 17, '#fff') + Ci(196, 114, 12, '#d6452d'),
  roti: () => piring() + Rc(104, 90, 56, 48, 9, '#d9a45b', -8) + Rc(110, 96, 44, 36, 6, '#f3d9a5', -8) + Rc(146, 98, 56, 48, 9, '#e3b36c', 6) + Rc(152, 104, 44, 36, 6, '#f3d9a5', 6) + Ln('M114 108q14 10 28 0M158 118q14 10 28 0M120 122l24-4M164 128l24-4', '#4a2a14', 5)
};
const gambarMenu = m => DRAW[m.id] ? `<svg viewBox="0 0 300 200" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${m.n}"><rect width="300" height="200" fill="${BG[m.k]}"/><circle cx="250" cy="30" r="64" fill="rgba(255,255,255,.5)"/>${DRAW[m.id]()}</svg>` : '';

const LABEL = { bayar: 'Menunggu pembayaran', diterima: 'Diterima', dimasak: 'Sedang dimasak', siap: 'Siap diambil', selesai: 'Selesai', batal: 'Dibatalkan' };

document.addEventListener('DOMContentLoaded', () => {
  if (!SES) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rp = n => 'Rp' + n.toLocaleString('id-ID');
  const harga = m => Math.round(m.h * (1 - (m.p || 0) / 100));
  const cari = id => MENU.find(m => m.id === id);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const muat = (k, d) => { try { const v = JSON.parse(localStorage.getItem('kk-' + k + '-' + SES.npm)); return v == null ? d : v; } catch (e) { return d; } };
  const simpan = (k, v) => { try { localStorage.setItem('kk-' + k + '-' + SES.npm, JSON.stringify(v)); } catch (e) {} };
  let cart = muat('c', {}), orders = muat('o', []), onTick = null;
  const jmlCart = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const totalCart = () => Object.entries(cart).reduce((a, [id, q]) => a + harga(cari(id)) * q, 0);
  const st = o => { if (o.s !== 'proses') return o.s; const t = (Date.now() - o.bayarAt) / 1000; return t < 6 ? 'diterima' : t < 20 ? 'dimasak' : 'siap'; };
  const aktif = o => o.s !== 'selesai' && o.s !== 'batal';
  const jam = t => new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
  const tgl = t => new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + jam(t);
  const pil = s => `<span class="pil ${s}">${LABEL[s]}</span>`;
  const ringkas = o => o.items.map(i => i.q + '× ' + i.n).join(', ');
  const stepper = (id, q) => `<div class="stepper" data-id="${id}"><button type="button" data-a="-" aria-label="Kurangi">−</button><b>${q}</b><button type="button" data-a="+" aria-label="Tambah">+</button></div>`;
  const ubahOrder = (id, fn) => { orders = muat('o', []); const o = orders.find(x => x.id === id); if (o) { fn(o); simpan('o', orders); } return o; };
  const hitung = (el, target, fmt = x => x) => { const t0 = performance.now(); const f = t => { const p = Math.min((t - t0) / 800, 1); el.textContent = fmt(Math.round(target * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };

  function toast(pesan) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.append(t); }
    t.textContent = pesan; t.classList.add('naik');
    clearTimeout(t.w); t.w = setTimeout(() => t.classList.remove('naik'), 2600);
  }

  /* Ripple (untuk semua tombol, termasuk yang dibuat dinamis) */
  document.addEventListener('click', e => {
    const b = e.target.closest('.tombol, .tambah, .stepper button'); if (!b) return;
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'riak'; s.style.left = (e.clientX - r.left) + 'px'; s.style.top = (e.clientY - r.top) + 'px';
    b.append(s); setTimeout(() => s.remove(), 600);
  });

  /* Data pengguna di header */
  $$('.avatar').forEach(a => { if (!a.style.width) a.textContent = SES.nama[0].toUpperCase(); });

  /* Lencana keranjang + bar keranjang */
  const navPesanan = $('.menu-navigasi[href="pesanan.html"]');
  const lencana = document.createElement('i'); lencana.className = 'lencana'; navPesanan.append(lencana);
  const bar = document.createElement('a'); bar.className = 'bar-keranjang'; bar.href = 'pesanan.html'; if ($('#daftar-menu')) document.body.append(bar);
  const segarLencana = anim => {
    const n = jmlCart(); lencana.textContent = n; lencana.style.display = n ? 'grid' : 'none';
    if (anim) { lencana.classList.remove('lompat'); void lencana.offsetWidth; lencana.classList.add('lompat'); }
    const tampil = n > 0 && !!$('#daftar-menu'); bar.classList.toggle('tampil', tampil); document.body.classList.toggle('ada-bar', tampil);
    bar.innerHTML = `<span>🛒 ${n} item</span><strong>${rp(totalCart())}</strong><span>Lihat Pesanan →</span>`;
  };

  function terbang(btn) {
    const a = btn.getBoundingClientRect(), z = navPesanan.getBoundingClientRect();
    const d = document.createElement('div'); d.className = 'terbang';
    d.style.left = a.left + a.width / 2 - 9 + 'px'; d.style.top = a.top + a.height / 2 - 9 + 'px'; document.body.append(d);
    d.animate([{ transform: 'translate(0,0) scale(1)', opacity: 1 }, { transform: `translate(${z.left + z.width / 2 - a.left - a.width / 2}px,${z.top - a.top}px) scale(.3)`, opacity: .5 }],
      { duration: 650, easing: 'cubic-bezier(.5,0,.8,.4)' }).onfinish = () => d.remove();
  }

  /* Tambah / kurang item: satu fungsi untuk semua halaman */
  function ubah(id, d, btn) {
    const m = cari(id); if (!m || m.x) return;
    const q = Math.max(0, (cart[id] || 0) + d);
    if (q) cart[id] = q; else delete cart[id];
    simpan('c', cart); segarLencana(d > 0);
    if ($('#daftar-menu')) { const a = $(`.kartu-menu[data-id="${id}"] .aksi`); if (a) { a.innerHTML = aksi(m); const b = $('b', a); if (b) { b.classList.add('pop'); } } if (d > 0 && btn) terbang(btn); }
    if ($('#sek-keranjang')) renderKeranjang();
    if (d > 0) toast(m.n + ' ditambahkan');
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    const w = b.closest('[data-id]'); if (w) ubah(w.dataset.id, b.dataset.a === '+' ? 1 : -1, b);
  });

  /* ===================== BERANDA ===================== */
  const aksi = m => m.x ? '<button class="tambah" disabled style="background:#b9c1bc">+</button>'
    : cart[m.id] ? stepper(m.id, cart[m.id]) : '<button class="tambah" type="button" data-a="+" aria-label="Tambah menu">+</button>';
  const wadahMenu = $('#daftar-menu');
  if (wadahMenu) {
    const judul = $('.sambutan .judul-halaman'), teks = 'Halo, ' + SES.nama.split(' ')[0] + '!';
    judul.textContent = ''; judul.classList.add('ketik');
    let i = 0; const k = setInterval(() => { judul.textContent = teks.slice(0, ++i); if (i >= teks.length) { clearInterval(k); judul.classList.remove('ketik'); } }, 70);

    wadahMenu.innerHTML = MENU.map(m => `
      <article class="kartu-menu" data-id="${m.id}">
        <div class="foto-menu">${gambarMenu(m)}<img src="images/${m.f || m.id}.jpg" alt="${esc(m.n)}" loading="lazy" onerror="this.remove()" onload="var p=this.previousElementSibling;if(p&&p.tagName==='svg')p.remove()">${m.p ? `<span class="pita">-${m.p}%</span>` : ''}</div>
        <div class="info-menu"><span class="status ${m.x ? 'habis' : ''}">● ${m.x ? 'Habis' : 'Tersedia'}</span>
          <div class="nama-menu"><strong>${m.n}</strong><span class="rating">★ ${m.r}</span></div>
          <p class="asal-menu">${m.t} · ${KAT[m.k]}</p>
          <div class="bawah-menu"><span class="harga">${rp(harga(m))}${m.p ? `<s>${rp(m.h)}</s>` : ''}</span><span class="aksi">${aksi(m)}</span></div></div>
      </article>`).join('') + '<p class="kosong-menu">Menu tidak ditemukan. Coba kata kunci atau kategori lain.</p>';
    const kartu = $$('.kartu-menu', wadahMenu), kosong = $('.kosong-menu');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('tampil'); io.unobserve(e.target); } }), { threshold: .12 });
    kartu.forEach((c, i) => { c.classList.add('muncul'); c.style.setProperty('--d', (i % 4) * .08 + 's'); io.observe(c); });

    const hit = { berat: MENU.filter(m => m.k === 'berat').length, minuman: MENU.filter(m => m.k === 'minuman').length, ringan: MENU.filter(m => m.k === 'ringan').length, promo: MENU.filter(m => m.p).length };
    $$('.kategori').forEach(k => { $('small', k).textContent = hit[k.dataset.kat] + (k.dataset.kat === 'promo' ? ' promo' : ' menu'); k.classList.remove('aktif'); });
    let kat = 'semua'; const cari_ = $('.pencarian');
    const saring = () => {
      const q = cari_.value.toLowerCase().trim(); let n = 0;
      kartu.forEach(c => {
        const m = cari(c.dataset.id);
        const ok = (m.n + ' ' + m.t).toLowerCase().includes(q) && (kat === 'semua' || m.k === kat || (kat === 'promo' && m.p));
        c.classList.toggle('sembunyi', !ok);
        if (ok) { n++; c.classList.add('tampil'); c.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 300 }); }
      });
      kosong.style.display = n ? 'none' : 'block'; $('#jumlah-menu').textContent = n + ' menu';
    };
    saring();
    cari_.addEventListener('input', saring); $('.baris-pencarian .tombol').addEventListener('click', saring);
    $$('[data-kat]').forEach(k => k.addEventListener('click', e => {
      e.preventDefault();
      const sudah = k.classList.contains('aktif') && k.classList.contains('kategori');
      $$('.kategori').forEach(x => x.classList.remove('aktif'));
      kat = sudah ? 'semua' : k.dataset.kat;
      const t = $(`.kategori[data-kat="${kat}"]`); if (t) t.classList.add('aktif');
      saring(); $('#menu').scrollIntoView({ behavior: 'smooth' });
    }));
  }

  /* ===================== PESANAN ===================== */
  let catatan = '';
  function renderKeranjang() {
    const w = $('#sek-keranjang'), ids = Object.keys(cart);
    if (!ids.length) { w.innerHTML = ''; return; }
    const lama = $('#catatan'); if (lama) catatan = lama.value;
    w.innerHTML = `<section class="kartu-pesanan"><div class="header-pesanan"><div><strong>🛒 Keranjang</strong><p class="nomor-pesanan">${jmlCart()} item · belum dipesan</p></div></div>` +
      ids.map(id => { const m = cari(id); return `<div class="baris-item" data-id="${id}"><div><strong>${m.n}</strong><p>${m.t} · ${rp(harga(m))}</p></div>${stepper(id, cart[id])}</div>`; }).join('') +
      `<label class="label-catatan" for="catatan">Catatan untuk penjual (opsional)</label><textarea id="catatan" rows="2" maxlength="120" placeholder="Contoh: tidak pedas, tanpa bawang">${esc(catatan)}</textarea>
       <div class="total-bayar"><span>Total</span><strong>${rp(totalCart())}</strong></div><button class="tombol tombol-penuh" id="buat" type="button">Buat Pesanan</button></section>`;
  }
  const kartuO = (o, anim) => {
    const s = st(o), idx = { diterima: 0, dimasak: 1, siap: 2 }[s], nm = ['Diterima', 'Dimasak', 'Siap diambil'];
    const tahap = nm.map((n, i) => { let c = '', k = 'Menunggu'; if (idx !== undefined) { if (i < idx) { c = 'selesai'; k = 'Selesai'; } else if (i === idx) { c = 'aktif'; k = s === 'siap' ? 'Silakan ambil' : 'Berlangsung'; } if (i === 0) k = jam(o.bayarAt); }
      return `<div class="tahap ${c}"><div class="lingkaran-tahap">${c === 'selesai' ? '✓' : i + 1}</div><strong>${n}</strong><small>${k}</small></div>`; }).join('');
    const bayarBox = o.s === 'bayar' ? `<div><strong>Status pembayaran</strong><p>Selesaikan pembayaran agar pesanan diproses.</p></div><span class="status-belum">Belum dibayar</span>`
      : `<div><strong>Status pembayaran</strong><p>Via ${esc(o.metode)}</p></div><span class="status-lunas">${o.tunai ? 'Bayar saat ambil' : 'Lunas'}</span>`;
    const tombol = o.s === 'bayar' ? `<a class="tombol" href="pembayaran.html?id=${o.id}">Bayar Sekarang</a><button class="tombol tombol-bahaya" type="button" data-batal="${o.id}">Batalkan</button>`
      : s === 'siap' ? `<button class="tombol" type="button" data-ambil="${o.id}">Ambil Pesanan ✓</button>` : '';
    return `<section class="kartu-pesanan ${anim ? 'anim-masuk' : ''}"><div class="header-pesanan"><div><strong>Pesanan #${o.id}</strong><p class="nomor-pesanan">Dipesan ${tgl(o.dibuat)}</p></div>${pil(s)}</div>
      <div class="detail-pesanan"><div><strong>${esc(ringkas(o))}</strong><p>${o.catatan ? 'Catatan: ' + esc(o.catatan) : 'Tanpa catatan'}</p></div><strong>${rp(o.total)}</strong></div>
      ${o.s === 'bayar' ? '' : `<div class="timeline">${tahap}</div>`}<div class="status-pembayaran">${bayarBox}</div>${tombol ? `<div class="aksi-pesanan">${tombol}</div>` : ''}</section>`;
  };
  let sigAktif = null;
  function renderAktif(paksa) {
    const w = $('#sek-aktif'), list = orders.filter(aktif).sort((a, b) => b.dibuat - a.dibuat);
    const sig = list.map(o => o.id + st(o)).join('|') + Object.keys(cart).length;
    if (!paksa && sig === sigAktif) return;
    const awal = sigAktif === null; sigAktif = sig;
    w.innerHTML = list.map(o => kartuO(o, awal)).join('') || (Object.keys(cart).length ? '' :
      '<div class="kotak-kosong"><div class="emoji">🛍️</div><strong>Belum ada pesanan</strong><p>Pilih menu favoritmu dulu, ya.</p><a class="tombol" href="index.html" style="margin-top:14px">Lihat Menu</a></div>');
  }
  if ($('#sek-keranjang')) { renderKeranjang(); renderAktif(true); onTick = () => renderAktif(); }

  let nomor = +localStorage.getItem('kk-n') || 125;
  document.addEventListener('click', e => {
    const buat = e.target.closest('#buat');
    if (buat) {
      buat.disabled = true; buat.classList.add('muat');
      const items = Object.entries(cart).map(([id, q]) => ({ id, n: cari(id).n, q, h: harga(cari(id)) }));
      nomor++; try { localStorage.setItem('kk-n', nomor); } catch (x) {}
      const o = { id: 'KK-' + String(nomor).padStart(5, '0'), items, total: totalCart(), catatan: ($('#catatan').value || '').trim(), s: 'bayar', dibuat: Date.now() };
      orders = muat('o', []); orders.unshift(o); simpan('o', orders); cart = {}; simpan('c', cart); segarLencana();
      toast('Pesanan #' + o.id + ' dibuat. Lanjut ke pembayaran…');
      setTimeout(() => { location.href = 'pembayaran.html?id=' + o.id; }, 800);
      return;
    }
    const bt = e.target.closest('[data-batal]');
    if (bt) {
      if (!bt.classList.contains('yakin')) { bt.classList.add('yakin'); bt.textContent = 'Yakin batalkan?'; setTimeout(() => { bt.classList.remove('yakin'); bt.textContent = 'Batalkan'; }, 3000); return; }
      ubahOrder(bt.dataset.batal, o => { o.s = 'batal'; o.selesaiAt = Date.now(); });
      toast('Pesanan dibatalkan'); if (onTick) renderAktif(true); else location.href = 'pesanan.html';
      return;
    }
    const am = e.target.closest('[data-ambil]');
    if (am) { ubahOrder(am.dataset.ambil, o => { o.s = 'selesai'; o.selesaiAt = Date.now(); }); toast('Selamat menikmati! 🍽️ Tercatat di Riwayat'); renderAktif(true); }
  });

  /* ===================== PEMBAYARAN ===================== */
  const qr = id => {
    let s = [...id].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); const r = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; let d = '';
    for (let y = 0; y < 21; y++) for (let x = 0; x < 21; x++) { const f = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12); if (!f && r() > .5) d += `M${x} ${y}h1v1h-1z`; }
    const f = (x, y) => `<rect x="${x}" y="${y}" width="7" height="7" fill="#26332c"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3" fill="#26332c"/>`;
    return `<svg viewBox="-1 -1 23 23" width="150" height="150"><rect x="-1" y="-1" width="23" height="23" fill="#fff"/><path d="${d}" fill="#26332c"/>${f(0, 0)}${f(14, 0)}${f(0, 14)}</svg>`;
  };
  const wadahBayar = $('#bayar-hal');
  if (wadahBayar) {
    const q = new URLSearchParams(location.search).get('id');
    const o = orders.find(x => x.id === q) || orders.filter(x => x.s === 'bayar').sort((a, b) => b.dibuat - a.dibuat)[0];
    if (!o || o.s !== 'bayar') {
      wadahBayar.innerHTML = `<div class="kotak-kosong"><div class="emoji">💳</div><strong>${o ? 'Pesanan #' + o.id + ' sudah ' + (o.s === 'batal' ? 'dibatalkan' : 'dibayar') : 'Tidak ada pesanan yang perlu dibayar'}</strong><p>${o ? 'Lihat perkembangannya di halaman Pesanan.' : 'Buat pesanan dari menu terlebih dahulu.'}</p><a class="tombol" href="${o ? 'pesanan.html' : 'index.html'}" style="margin-top:14px">${o ? 'Lacak Pesanan' : 'Lihat Menu'}</a></div>`;
    } else {
      const M = [['QRIS', '▦', 'QRIS', 'Scan kode QR dari aplikasi pembayaran'], ['E-Wallet', '📱', 'E-Wallet', 'Contoh: GoPay, OVO, DANA, dan ShopeePay'], ['Saldo Kampus', '🎓', 'Saldo Digital Kampus', 'Pembayaran menggunakan saldo akun kampus'], ['Tunai', '💵', 'Bayar Tunai', 'Bayar langsung ke tenant saat mengambil pesanan']];
      const INFO = { 'QRIS': () => qr(o.id) + 'Scan kode QR contoh ini dari aplikasi pembayaranmu.', 'E-Wallet': () => 'Kamu akan diarahkan ke aplikasi e-wallet pilihanmu untuk menyetujui pembayaran ' + rp(o.total) + '.', 'Saldo Kampus': () => 'Saldo akun kampus akan dipotong sebesar ' + rp(o.total) + '.', 'Tunai': () => 'Siapkan uang pas ' + rp(o.total) + '. Pesanan tetap diproses dan dibayar saat diambil.' };
      wadahBayar.innerHTML = `<div class="layout-pembayaran"><section class="kotak-pembayaran"><h2>Pilih Metode Pembayaran</h2><p class="bantuan-pembayaran">Satu pesanan dapat dibayar menggunakan salah satu metode berikut.</p>` +
        M.map((m, i) => `<label class="pilihan-metode"><input type="radio" name="metode" value="${m[0]}" ${i ? '' : 'checked'}><span class="isi-metode"><span class="ikon-metode">${m[1]}</span><span class="teks-metode"><strong>${m[2]}</strong><small>${m[3]}</small></span><span class="radio-bulat"></span></span></label>`).join('') +
        `<div class="info-metode" id="info-metode"></div></section>
        <aside class="kotak-pembayaran"><h2>Ringkasan Pesanan</h2><p class="bantuan-pembayaran">Periksa kembali pesanan sebelum membayar.</p>
          <div class="ringkasan-baris"><span>Nomor pesanan</span><strong>#${o.id}</strong></div>` +
        o.items.map(i => `<div class="ringkasan-baris"><span>${i.q}× ${esc(i.n)}</span><strong>${rp(i.h * i.q)}</strong></div>`).join('') +
        `<div class="ringkasan-baris"><span>Biaya layanan</span><strong>Rp0</strong></div>
          <div class="total-bayar"><span>Total pembayaran</span><strong id="total">Rp0</strong></div>
          <div class="status-pembayaran"><div><strong>Status pembayaran</strong><p id="ket-bayar">Menunggu pembayaran</p></div><span class="status-belum" id="lencana-bayar">Belum dibayar</span></div>
          <button class="tombol tombol-penuh" id="konfirmasi" type="button">Bayar ${rp(o.total)}</button>
          <button class="tombol tombol-penuh tombol-bahaya" id="batal-bayar" type="button" style="margin-top:10px">Batalkan Pesanan</button>
          <p class="catatan-demo">Prototipe: pembayaran hanya simulasi tampilan, tanpa integrasi layanan pembayaran sungguhan.</p></aside></div>`;
      hitung($('#total'), o.total, rp);
      const info = () => { const v = $('input[name="metode"]:checked').value, b = $('#info-metode'); b.innerHTML = INFO[v](); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; };
      $$('input[name="metode"]').forEach(r => r.addEventListener('change', info)); info();
      $('#konfirmasi').addEventListener('click', () => {
        const metode = $('input[name="metode"]:checked').value, t = $('#konfirmasi');
        t.disabled = true; t.classList.add('muat');
        setTimeout(() => {
          ubahOrder(o.id, x => { x.s = 'proses'; x.bayarAt = Date.now(); x.metode = $('label.pilihan-metode input:checked + .isi-metode strong').textContent; x.tunai = metode === 'Tunai'; });
          t.classList.remove('muat'); t.classList.add('sukses'); t.textContent = '✓ Pembayaran Berhasil';
          const l = $('#lencana-bayar'); l.textContent = metode === 'Tunai' ? 'Bayar saat ambil' : 'Lunas'; l.className = 'status-lunas';
          $('#ket-bayar').textContent = 'Pesanan diteruskan ke penjual…'; $('#batal-bayar').style.display = 'none';
          toast('Pembayaran berhasil. Membuka pelacakan pesanan…');
          setTimeout(() => { location.href = 'pesanan.html'; }, 1500);
        }, 1500);
      });
      $('#batal-bayar').addEventListener('click', function () {
        if (!this.dataset.y) { this.dataset.y = 1; this.textContent = 'Yakin batalkan? Klik lagi'; setTimeout(() => { delete this.dataset.y; this.textContent = 'Batalkan Pesanan'; }, 3000); return; }
        ubahOrder(o.id, x => { x.s = 'batal'; x.selesaiAt = Date.now(); }); toast('Pesanan dibatalkan'); setTimeout(() => { location.href = 'riwayat.html'; }, 700);
      });
    }
  }

  /* ===================== RIWAYAT ===================== */
  const wadahRiwayat = $('#daftar-riwayat');
  if (wadahRiwayat) {
    let tab = 'semua';
    const TAB = { semua: 'Semua', jalan: 'Berjalan', selesai: 'Selesai', batal: 'Dibatalkan' };
    const lolos = o => tab === 'semua' || (tab === 'jalan' && aktif(o)) || (tab === 'selesai' && o.s === 'selesai') || (tab === 'batal' && o.s === 'batal');
    const render = () => {
      orders = muat('o', []);
      const list = orders.filter(lolos).sort((a, b) => b.dibuat - a.dibuat);
      $('#isi-riwayat').innerHTML = list.map((o, i) => {
        const s = st(o), aksiR = o.s === 'bayar' ? `<a class="tombol" href="pembayaran.html?id=${o.id}">Bayar Sekarang</a>` : aktif(o) ? '<a class="tombol" href="pesanan.html">Lacak Pesanan</a>' : `<button class="tombol" type="button" data-ulang="${o.id}">Pesan Lagi</button>`;
        return `<div class="item-riwayat" style="animation-delay:${i * .05}s" data-id="${o.id}"><div class="kepala-r"><div><strong>${esc(ringkas(o))}</strong><p>#${o.id} · ${tgl(o.dibuat)}</p></div><div style="text-align:right"><strong>${rp(o.total)}</strong><p>${pil(s)}</p></div></div>
          <div class="detail-r"><div><div class="isi-r">${o.items.map(x => `<div class="ringkasan-baris"><span>${x.q}× ${esc(x.n)}</span><strong>${rp(x.h * x.q)}</strong></div>`).join('')}
          <div class="ringkasan-baris"><span>Pembayaran</span><strong>${o.metode ? esc(o.metode) + (o.tunai ? ' (saat ambil)' : '') : 'Belum dibayar'}</strong></div>
          ${o.catatan ? `<div class="ringkasan-baris"><span>Catatan</span><strong>${esc(o.catatan)}</strong></div>` : ''}
          <div class="aksi-pesanan">${aksiR}</div></div></div></div></div>`;
      }).join('') || `<div class="kotak-kosong"><div class="emoji">🧾</div><strong>${orders.length ? 'Tidak ada pesanan di kategori ini' : 'Belum ada transaksi'}</strong><p>Setiap pesanan baru akan tercatat otomatis di sini.</p></div>`;
    };
    wadahRiwayat.innerHTML = `<div class="tab-riwayat">${Object.entries(TAB).map(([k, v]) => `<button class="chip ${k === 'semua' ? 'aktif' : ''}" type="button" data-tab="${k}">${v}</button>`).join('')}</div><div id="isi-riwayat"></div>`;
    render();
    wadahRiwayat.addEventListener('click', e => {
      const c = e.target.closest('[data-tab]');
      if (c) { tab = c.dataset.tab; $$('.chip').forEach(x => x.classList.toggle('aktif', x === c)); render(); return; }
      const u = e.target.closest('[data-ulang]');
      if (u) { const o = orders.find(x => x.id === u.dataset.ulang); o.items.forEach(i => { if (cari(i.id) && !cari(i.id).x) cart[i.id] = (cart[i.id] || 0) + i.q; }); simpan('c', cart); toast('Item dimasukkan ke keranjang'); setTimeout(() => { location.href = 'pesanan.html'; }, 600); return; }
      const k = e.target.closest('.kepala-r'); if (k) k.parentElement.classList.toggle('buka');
    });
    onTick = () => { const sig = muat('o', []).map(o => o.id + st(o)).join(); if (sig !== wadahRiwayat.dataset.sig) { wadahRiwayat.dataset.sig = sig; const buka = $$('.item-riwayat.buka').map(x => x.dataset.id); render(); buka.forEach(id => { const x = $(`.item-riwayat[data-id="${id}"]`); if (x) x.classList.add('buka'); }); } };
  }

  /* ===================== PROFIL ===================== */
  const pn = $('#p-nama');
  if (pn) {
    pn.textContent = SES.nama; $('#p-nama2').textContent = SES.nama; $('#p-npm').textContent = SES.npm;
    const av = $('.kartu-informasi .avatar'); if (av) av.textContent = SES.nama[0].toUpperCase();
    const sah = orders.filter(o => o.s !== 'batal');
    hitung($('#st-total'), sah.length);
    hitung($('#st-belanja'), sah.filter(o => o.s !== 'bayar').reduce((a, o) => a + o.total, 0), rp);
    hitung($('#st-jalan'), orders.filter(o => aktif(o) && o.s !== 'bayar').length);
    $('#keluar').addEventListener('click', () => { try { localStorage.removeItem('kk-user'); } catch (e) {} document.body.style.transition = 'opacity .35s'; document.body.style.opacity = 0; setTimeout(() => { location.href = 'login.html'; }, 350); });
  }

  /* Pemantau status pesanan di semua halaman */
  const last = {}; orders.forEach(o => last[o.id] = st(o));
  setInterval(() => {
    orders = muat('o', []);
    orders.forEach(o => { const s = st(o); if (last[o.id] && last[o.id] !== s) { if (s === 'dimasak') toast('Pesanan #' + o.id + ' sedang dimasak 🍳'); if (s === 'siap') toast('Pesanan #' + o.id + ' siap diambil 🎉'); } last[o.id] = s; });
    if (onTick) onTick();
  }, 1000);
  segarLencana();
});
