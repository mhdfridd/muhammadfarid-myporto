// Animasi cara kerja tiap project. Berjalan hanya saat terlihat, dan bisa dijeda.
const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches;
const putar = (p, tahap, saat = () => {}) => {
  const album = p.closest('.album'), kabar = p.querySelector('.kabar'), jeda = p.closest('.karya').querySelector('.jeda');
  let kini = -1, jam = 0, terlihat = false, berhenti = tenang;
  const ke = (i) => { kini = i; p.dataset.tahap = i; if (i >= 0) kabar.textContent = tahap[i][0]; saat(i); };
  const lanjut = () => {
    clearTimeout(jam); if (berhenti || !terlihat || album.dataset.pilih !== 'animasi') return;
    if (kini === tahap.length - 1 && p.matches('.dompet, .jogja, .scholar, .tani')) { ke(-1); jam = setTimeout(lanjut, 900); return; }
    ke((kini + 1) % tahap.length); jam = setTimeout(lanjut, tahap[kini][1]);
  };
  ke(-1); if (tenang) { tahap.forEach((_, i) => ke(i)); jeda.hidden = true; }
  new IntersectionObserver(([e]) => { if (e.isIntersecting !== terlihat) { terlihat = e.isIntersecting; lanjut(); } }, { threshold: .35 }).observe(p.parentElement);
  jeda.addEventListener('click', () => { berhenti = !berhenti; jeda.textContent = berhenti ? 'Putar animasi' : 'Jeda animasi'; lanjut(); });
};

// Walley: aplikasinya di dalam ponsel, angka berubah saat transaksi tercatat
const rupiah = (n) => 'Rp ' + Math.round(n / 1000).toLocaleString('id-ID') + '.000';
const hitung = (el, a, b, ms) => {
  const awal = el.dataset.awal || '', mulai = performance.now(); clearInterval(el.jam);
  const langkah = () => { const t = tenang || !ms ? 1 : Math.min(1, (performance.now() - mulai) / ms); el.textContent = awal + rupiah(a + (b - a) * (1 - (1 - t) ** 3)); if (t === 1) clearInterval(el.jam); };
  el.jam = setInterval(langkah, 33); langkah();
};
const walley = document.querySelector('.dompet');
putar(walley, [['Notifikasi pembayaran masuk', 2600], ['Transaksi tercatat otomatis', 3200], ['Buka halaman Ringkasan', 2200], ['Grafiknya ikut berubah', 4600]], (i) => {
  if (i < 0 || i === 1) walley.querySelectorAll('[data-hitung]').forEach((el) => { const [a, b] = el.dataset.hitung.split(' ').map(Number); hitung(el, a, i < 0 ? a : b, i < 0 ? 0 : 900); });
  if (i === 3) hitung(walley.querySelector('[data-donat]'), 0, 1390000, 1200);
});

// Jogja Freelance: dari melamar sampai hasil kerja disetujui
const jogja = document.querySelector('.jogja'), ketik = jogja.querySelector('.jketik'), selamat = jogja.querySelector('.jselamat span');
putar(jogja, [['Pilih lowongan yang cocok', 3200], ['Tulis lamaran singkat', 4600], ['Lamaran terkirim', 2200], ['Pantau di halaman Lamaranku', 2200], ['Lamaran diterima', 3000], ['Hasil kerja disetujui', 3600]], (i) => {
  clearInterval(ketik.jam); const isi = ketik.dataset.isi; ketik.textContent = i > 0 ? isi : '';
  if (i === 1 && !tenang) { let n = 0; ketik.textContent = ''; ketik.jam = setInterval(() => { ketik.textContent = isi.slice(0, n += 1); if (n >= isi.length) clearInterval(ketik.jam); }, 34); }
  jogja.querySelector('.jhit').className = 'jhit' + (i > 1 ? ' satu' : '');
  if (i === 4) selamat.textContent = 'Selamat! Lamaran Anda diterima. Kerjakan pekerjaannya, lalu tandai selesai di bawah.';
  if (i === 5) selamat.textContent = 'Pekerjaan disetujui employer. Terhitung sebagai proyek selesai 🎉';
});

// TumbuhKita: layar prototipe berganti mengikuti alurnya
const layar = [...document.querySelectorAll('.rel img')];
putar(document.querySelector('.alur'), [['Kader mengisi berat dan tinggi', 2600], ['Data diperiksa sebelum disimpan', 2600], ['Hasil skrining langsung keluar', 3000], ['Bidan memantau lewat web', 3400], ['Orang tua membaca grafiknya', 3000]], (i) => layar.forEach((g, j) => {
  const k = j - Math.max(0, i); g.style.setProperty('--geser', Math.max(-2, Math.min(2, k))); g.classList.toggle('aktif', k === 0); g.classList.toggle('sisi', Math.abs(k) === 1 && !g.matches('.web') && !layar[Math.max(0, i)].matches('.web'));
}));

// ScholarChain: dua transkrip dicocokkan, lalu penyelenggara memeriksa dokumen
const scholar = document.querySelector('.scholar'), isi = (cari, f) => scholar.querySelectorAll(cari).forEach((el) => { el.textContent = f(el.dataset); });
putar(scholar, [['Dua transkrip diperiksa', 2400], ['Sidik jarinya dihitung', 2300], ['Yang diubah langsung ketahuan', 4200], ['Penyelenggara membuka pendaftar', 3200], ['Dokumennya diperiksa', 1700], ['Semua dokumen asli', 3600]], (i) => {
  isi('[data-hash]', (d) => (i < 1 ? 'Menghitung...' : d.hash)); isi('[data-hasil]', (d) => (i < 2 ? 'Bertanya...' : d.hasil));
});

// TaniCerdas: layar prototipe dibuka satu per satu sesuai alurnya
const tani = document.querySelector('.tani');
putar(tani, [['Lahan terlihat di beranda', 2400], ['Cek cuaca sebelum ke kebun', 3000], ['Kondisi kebun jagung terpantau', 3200], ['Buka CekTanam', 1400], ['Foto tanamannya', 1800], ['Dapat saran pupuk', 3600], ['Buka tokonya', 3000]], (i) => {
  tani.querySelectorAll('[data-dari]').forEach((g) => g.classList.toggle('buka', i >= +g.dataset.dari));
});

// Sertifikat: masuk satu per satu, ikut miring mengikuti mouse, dan klik untuk membuka besar
{
  const pamer = document.querySelector('.pamer'), besar = document.querySelector('.besarkan');
  pamer.classList.add('siap');
  const juara = pamer.querySelector('.juara'), WARNA = ['#ffc93c', '#fff', '#9db8ff', '#ff8f7a', '#7fe0c3'];
  if (!tenang) for (let i = 0; i < 46; i++) { const s = document.createElement('s'), a = i * 2.4, d = .45 + (i * 7 % 11) / 14; s.className = 'konfeti'; s.style.cssText = `background:${WARNA[i % 5]};--x:${Math.round(Math.cos(a) * d * 60)}vw;--y:${Math.round(Math.sin(a) * d * 420 + 90)}px;--p:${i % 2 ? 540 : -620}deg;--lama:${(1.9 + (i % 6) * .22).toFixed(2)}s`; juara.prepend(s); }
  const mata = new IntersectionObserver((l) => l.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('tampil'); mata.unobserve(e.target); } }), { threshold: .35 }); [...pamer.children].forEach((li) => mata.observe(li));
  document.querySelectorAll('.alas').forEach((b) => {
    const kertas = b.querySelector('.piagam'), g = b.querySelector('img');
    b.addEventListener('click', () => { const t = besar.querySelector('img'); t.src = g.src; t.alt = g.alt; besar.showModal(); });
    if (tenang) return;
    b.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const k = b.getBoundingClientRect(); kertas.style.setProperty('--ry', ((e.clientX - k.left) / k.width - .5) * 12 + 'deg'); kertas.style.setProperty('--rx', (.5 - (e.clientY - k.top) / k.height) * 10 + 'deg'); });
    b.addEventListener('pointerleave', () => { kertas.style.removeProperty('--ry'); kertas.style.removeProperty('--rx'); });
  });
  besar.addEventListener('click', () => besar.close());
}

/* Penanda menu mengikuti bagian yang sedang dilihat. Pengalaman ikut Sertifikat. */
{
  const menu = [...document.querySelectorAll('.atas a')], bagian = menu.map((a) => document.querySelector(a.hash));
  let antre = false;
  const tandai = () => {
    antre = false;
    const mentok = bagian.at(-1).getBoundingClientRect().bottom <= innerHeight + 90;
    const ke = mentok ? menu.length - 1 : Math.max(0, bagian.findLastIndex((b) => b.getBoundingClientRect().top <= innerHeight * .45));
    menu.forEach((a, i) => { if (i === ke) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  const minta = () => { if (!antre) { antre = true; requestAnimationFrame(tandai); } };
  addEventListener('scroll', minta, { passive: true });
  addEventListener('resize', minta);
  tandai();
}
