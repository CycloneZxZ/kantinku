/* Wajib login: tanpa sesi, arahkan ke login.html */
const SES = (() => { try { return JSON.parse(localStorage.getItem('kk-user')); } catch (e) { return null; } })();
if (!SES) location.replace('login.html');

document.addEventListener('DOMContentLoaded', () => {
  if (!SES) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const rupiah = n => 'Rp' + n.toLocaleString('id-ID');

  /* ---------- Toast ---------- */
  function toast(pesan) {
    let t = $('.toast');
    if (!t) { t = document.createElement('div'); t.className = 'toast'; document.body.append(t); }
    t.textContent = pesan;
    t.classList.add('naik');
    clearTimeout(t.w);
    t.w = setTimeout(() => t.classList.remove('naik'), 2200);
  }

  /* ---------- Efek riak pada tombol ---------- */
  $$('.tombol, .tambah').forEach(b => b.addEventListener('click', e => {
    const r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'riak';
    s.style.left = (e.clientX - r.left) + 'px';
    s.style.top = (e.clientY - r.top) + 'px';
    b.append(s);
    setTimeout(() => s.remove(), 600);
  }));

  /* ---------- Data pengguna ---------- */
  $$('.avatar').forEach(a => { if (!a.style.width) a.textContent = SES.nama[0].toUpperCase(); });
  const pn = $('#p-nama');
  if (pn) {
    pn.textContent = SES.nama;
    $('#p-nama2').textContent = SES.nama;
    $('#p-npm').textContent = SES.npm;
    const av = $('.kartu-informasi .avatar'); if (av) av.textContent = SES.nama[0].toUpperCase();
    $('#keluar').addEventListener('click', () => {
      try { localStorage.removeItem('kk-user'); } catch (e) {}
      document.body.style.transition = 'opacity .35s'; document.body.style.opacity = 0;
      setTimeout(() => { location.href = 'login.html'; }, 350);
    });
  }

  /* ---------- Riwayat transaksi (per NPM, disimpan di browser) ---------- */
  const kunciRiwayat = 'kk-riwayat-' + SES.npm;
  const muatRiwayat = () => { try { return JSON.parse(localStorage.getItem(kunciRiwayat)) || []; } catch (e) { return []; } };
  const simpanRiwayat = item => {
    const data = muatRiwayat();
    if (data.some(d => d.nomor === item.nomor)) return; // pesanan yang sama tidak dicatat dua kali
    data.unshift(item);
    try { localStorage.setItem(kunciRiwayat, JSON.stringify(data)); } catch (e) {}
  };
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wadahRiwayat = $('#daftar-riwayat');
  if (wadahRiwayat) {
    const data = muatRiwayat();
    wadahRiwayat.innerHTML = data.length
      ? '<div class="kartu-informasi">' + data.map(d =>
          `<div class="baris-riwayat"><div><strong>${esc(d.menu)}</strong><p>${esc(d.nomor)} · ${esc(d.jumlah)} · ${esc(d.tanggal)}</p><p>Dibayar via ${esc(d.metode)}</p></div><div style="text-align:right"><strong>${esc(d.harga)}</strong><p class="teks-hijau">Dibayar</p></div></div>`).join('') + '</div>'
      : '<div class="kotak-kosong"><div class="emoji">🧾</div><strong>Belum ada transaksi</strong><p>Pesanan yang sudah dibayar akan tercatat di sini.</p></div>';
  }

  /* ---------- Lencana keranjang di menu Pesanan ---------- */
  const navPesanan = $('.menu-navigasi[href="pesanan.html"]');
  const lencana = document.createElement('i');
  lencana.className = 'lencana';
  navPesanan.append(lencana);
  let jumlah = 0;
  try { jumlah = +localStorage.getItem('kk-jumlah') || 0; } catch (e) {}
  const tampilLencana = (animasi) => {
    lencana.textContent = jumlah;
    lencana.style.display = jumlah ? 'grid' : 'none';
    if (animasi) { lencana.classList.remove('lompat'); void lencana.offsetWidth; lencana.classList.add('lompat'); }
  };
  tampilLencana(false);

  /* ---------- Halaman beranda ---------- */
  const judul = $('.sambutan .judul-halaman');
  if (judul) {
    const teks = 'Halo, ' + SES.nama.split(' ')[0] + '!';
    judul.textContent = '';
    judul.classList.add('ketik');
    let i = 0;
    const k = setInterval(() => {
      judul.textContent = teks.slice(0, ++i);
      if (i >= teks.length) { clearInterval(k); judul.classList.remove('ketik'); }
    }, 70);
  }

  const kartu = $$('.kartu-menu');
  if (kartu.length) {
    // Muncul bergantian saat di-scroll
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('tampil'); io.unobserve(e.target); }
    }), { threshold: .15 });
    kartu.forEach((c, i) => { c.classList.add('muncul'); c.style.setProperty('--d', i * .09 + 's'); io.observe(c); });

    // Pencarian + filter kategori
    const kosong = document.createElement('p');
    kosong.className = 'kosong-menu';
    kosong.textContent = 'Menu tidak ditemukan. Coba kata kunci atau kategori lain.';
    $('.daftar-menu').append(kosong);

    const cari = $('.pencarian');
    let kat = 'semua';
    const saring = () => {
      const q = cari.value.toLowerCase().trim();
      let n = 0;
      kartu.forEach(c => {
        const cocok = c.textContent.toLowerCase().includes(q) && (kat === 'semua' || c.dataset.kat === kat);
        c.classList.toggle('sembunyi', !cocok);
        if (cocok) { n++; c.classList.add('tampil'); c.animate([{ opacity: 0, transform: 'scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 300 }); }
      });
      kosong.style.display = n ? 'none' : 'block';
    };
    cari.addEventListener('input', saring);
    $('.baris-pencarian .tombol').addEventListener('click', saring);

    const kategori = $$('.kategori');
    kategori.forEach(k => k.classList.remove('aktif'));
    kategori.forEach(k => k.addEventListener('click', e => {
      if (!k.dataset.kat) return;
      e.preventDefault();
      const sudah = k.classList.contains('aktif');
      kategori.forEach(x => x.classList.remove('aktif'));
      kat = sudah ? 'semua' : k.dataset.kat;
      if (!sudah) k.classList.add('aktif');
      saring();
      $('#menu').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }));

    // Tambah ke pesanan: titik terbang ke menu Pesanan
    $$('.tambah:not([disabled])').forEach(b => b.addEventListener('click', () => {
      const nama = b.closest('.kartu-menu').querySelector('strong').textContent;
      const a = b.getBoundingClientRect(), z = navPesanan.getBoundingClientRect();
      const d = document.createElement('div');
      d.className = 'terbang';
      d.style.left = a.left + 6 + 'px';
      d.style.top = a.top + 6 + 'px';
      document.body.append(d);
      d.animate([
        { transform: 'translate(0,0) scale(1)', opacity: 1 },
        { transform: `translate(${z.left + z.width / 2 - a.left - 6}px, ${z.top - a.top}px) scale(.3)`, opacity: .5 }
      ], { duration: 700, easing: 'cubic-bezier(.5,0,.8,.4)' }).onfinish = () => {
        d.remove();
        jumlah++;
        try { localStorage.setItem('kk-jumlah', jumlah); } catch (e) {}
        tampilLencana(true);
        toast(nama + ' ditambahkan ke pesanan');
      };
    }));
  }

  /* ---------- Halaman pesanan: status berjalan otomatis ---------- */
  const tahap = $$('.tahap');
  if (tahap.length === 3) {
    setTimeout(() => {
      tahap[1].className = 'tahap selesai';
      tahap[1].querySelector('.lingkaran-tahap').textContent = '✓';
      tahap[1].querySelector('small').textContent = 'Selesai';
      tahap[2].className = 'tahap aktif';
      tahap[2].querySelector('small').textContent = 'Silakan ambil';
      const b = $('.badge-status');
      b.textContent = '● Siap diambil';
      b.classList.add('siap');
      toast('Pesananmu sudah siap diambil 🎉');
    }, 8000);
  }

  /* ---------- Halaman pembayaran ---------- */
  const total = $('.total-bayar strong');
  if (total) {
    const target = parseInt(total.textContent.replace(/\D/g, ''), 10);
    const mulai = performance.now();
    const hitung = t => {
      const p = Math.min((t - mulai) / 900, 1);
      total.textContent = rupiah(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(hitung);
    };
    requestAnimationFrame(hitung);

    const tombol = $('.tombol-penuh');
    tombol.addEventListener('click', () => {
      const metode = $('input[name="metode"]:checked').value;
      tombol.disabled = true;
      tombol.classList.add('muat');
      setTimeout(() => {
        tombol.classList.remove('muat');
        tombol.classList.add('sukses');
        tombol.textContent = '✓ Pembayaran Berhasil';
        const s = $('.status-belum');
        if (s) { s.textContent = 'Lunas'; s.className = 'status-lunas'; }
        $('.status-pembayaran p').textContent = 'Dibayar via ' + metode;
        const baris = $$('.ringkasan-baris strong');
        const tgl = new Date();
        simpanRiwayat({
          nomor: baris[0].textContent, menu: baris[1].textContent, jumlah: baris[2].textContent,
          harga: rupiah(target), metode,
          tanggal: tgl.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) + ', ' + tgl.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
        });
        toast('Pembayaran via ' + metode + ' berhasil ✓');
      }, 1600);
    });
  }
});
