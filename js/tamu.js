/* Daftar tamu: baca Excel/CSV/teks, simpan status kirim per undangan di browser ini. */
window.Tamu = (() => {
  const kunci = id => 'pinaundangan-tamu-' + id;
  const muat = id => { try { return JSON.parse(localStorage.getItem(kunci(id))) || []; } catch (e) { return []; } };
  const simpan = (id, l) => { try { localStorage.setItem(kunci(id), JSON.stringify(l)); } catch (e) { throw new Error('Penyimpanan browser penuh.'); } };

  // 0812..., +62812..., 812... (nol hilang di Excel) menjadi 62812...
  const nomor = v => {
    let d = String(v ?? '').replace(/\D/g, '');
    if (d.startsWith('0')) d = '62' + d.slice(1); else if (d.startsWith('8')) d = '62' + d;
    return d.length >= 10 && d.length <= 15 ? d : '';
  };

  // CSV sederhana: pemisah koma, titik koma, atau tab; tanda kutip didukung
  function csv(teks) {
    const baris = teks.replace(/^\uFEFF/, '').split(/\r?\n/).filter(b => b.trim());
    if (!baris.length) return [];
    const sep = [',', ';', '\t'].map(s => [s, baris[0].split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
    return baris.map(b => {
      const out = []; let cur = '', q = false;
      for (let i = 0; i < b.length; i++) {
        const c = b[i];
        if (c === '"') { if (q && b[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
        else if (c === sep && !q) { out.push(cur); cur = ''; }
        else cur += c;
      }
      out.push(cur); return out;
    });
  }

  async function bacaBerkas(file) {
    if (file.size > 3 * 1048576) throw new Error('Berkas terlalu besar (maksimal 3 MB).');
    if (/\.xlsx$/i.test(file.name)) {
      if (!window.readXlsxFile) throw new Error('Pembaca Excel belum termuat. Muat ulang halaman.');
      try { return await readXlsxFile(file); } catch (e) { throw new Error('Berkas Excel tidak bisa dibaca. Simpan ulang sebagai .xlsx atau CSV.'); }
    }
    if (/\.xls$/i.test(file.name)) throw new Error('Format .xls lama tidak didukung. Simpan sebagai .xlsx atau CSV.');
    return csv(await file.text());
  }

  // baris [[nama, nomor], ...] ke daftar tamu; judul kolom di baris pertama dilewati
  function rapikan(rows) {
    const r = rows.filter(x => x && x.some(c => String(c ?? '').trim()));
    if (r.length && /^(no\.?|nama|name|tamu)/i.test(String(r[0][0] ?? '').trim()) && !nomor(r[0][1])) r.shift();
    return r.map(x => {
      let nama = String(x[0] ?? '').trim().slice(0, 80), wa = nomor(x[1]);
      if (/^\d+$/.test(nama) && x.length > 2) { nama = String(x[1] ?? '').trim().slice(0, 80); wa = nomor(x[2]); } // kolom pertama nomor urut
      return {nama, wa, terkirim: false};
    }).filter(t => t.nama);
  }

  function tambah(id, baru) {
    const lama = muat(id), ada = new Set(lama.map(t => t.nama.toLowerCase() + '|' + t.wa));
    let dobel = 0, masuk = 0;
    for (const t of baru) {
      const k = t.nama.toLowerCase() + '|' + t.wa;
      if (ada.has(k)) { dobel++; continue; }
      ada.add(k); lama.push(t); masuk++;
    }
    simpan(id, lama);
    return {masuk, dobel, tanpaNomor: baru.filter(t => !t.wa).length};
  }

  return {muat, simpan, nomor, csv, bacaBerkas, rapikan, tambah};
})();
