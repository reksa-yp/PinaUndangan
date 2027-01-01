/* Lapisan data: Supabase bila config.js diisi, selain itu mode demo (localStorage). */
(() => {
  const C = window.CONFIG || {};
  const demo = !(C.SUPABASE_URL && C.SUPABASE_ANON_KEY);
  window.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  if (demo) {
    const K = 'pinaundangan-demo';
    const tgl = n => new Date(Date.now()+n*864e5).toLocaleDateString('en-CA');
    const contoh = (owner, slug, judul, nama, n) => ({id:'c-'+slug, owner, slug, created_at:new Date().toISOString(), data:{jenis:'lain', judul, nama, tema:'emas', zona:'WIB', acara:[{nama:'Acara', tanggal:tgl(n), mulai:'09:00'}], galeri:[]}});
    const BUKTI = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="320"><rect width="240" height="320" fill="#f3f6f4"/><rect x="20" y="24" width="200" height="60" rx="10" fill="#17402f"/><text x="120" y="62" font-size="18" fill="#fff" text-anchor="middle" font-family="sans-serif">Bukti contoh</text><text x="120" y="150" font-size="30" text-anchor="middle" font-family="sans-serif">Rp25.000</text><text x="120" y="190" font-size="15" fill="#5c665f" text-anchor="middle" font-family="sans-serif">Berhasil</text></svg>');
    const awal = () => ({
      me: null, ucapan: [], set: {harga:25000, saweria_url:'https://saweria.co/reksayp', petunjuk:'Tulis email akun Anda di kolom pesan Saweria.'},
      bayar: [{id:'b1', user_id:'budi', jumlah:25000, bukti:BUKTI, status:'menunggu', catatan:null, created_at:new Date().toISOString()}],
      undangan: [contoh('siti','nikah-andi-sari','The Wedding of','Andi & Sari',20), contoh('dewi','khitan-zaki','Walimatul Khitan','Zaki',-3), contoh('dewi','aqiqah-aisyah','Tasyakuran Aqiqah','Aisyah',-15), contoh('siti','ultah-alya','Ulang Tahun','Alya',-40)],
      users: [
        {id:'admin', email:'admin@demo', nama:'Admin Demo', role:'admin', aktif:true, kuota:1, terpakai:0, created_at:tgl(-60)},
        {id:'user', email:'pengguna@demo', nama:'Pengguna Demo', role:'pengguna', aktif:true, kuota:1, terpakai:1, created_at:tgl(-30)},
        {id:'siti', email:'siti@contoh.id', nama:'Siti Rahma', role:'pengguna', aktif:true, kuota:2, terpakai:2, created_at:tgl(-45)},
        {id:'budi', email:'budi@contoh.id', nama:'Budi Santoso', role:'pengguna', aktif:false, kuota:1, terpakai:0, created_at:tgl(-1)},
        {id:'dewi', email:'dewi@contoh.id', nama:'Dewi Lestari', role:'pengguna', aktif:true, kuota:2, terpakai:2, created_at:tgl(-50)}
      ]
    });
    const load = () => { try { return JSON.parse(localStorage.getItem(K)) || awal(); } catch(e) { return awal(); } };
    const put = db => { try { localStorage.setItem(K, JSON.stringify(db)); } catch(e) { throw new Error('Penyimpanan browser penuh. Kurangi foto/musik, atau pasang Supabase.'); } };
    const me = db => db.users.find(u => u.id === db.me) || null;
    window.Store = {
      demo,
      async session() { return me(load()); },
      async masukDemo(id) { const d = load(); d.me = id; put(d); },
      async logout() { const d = load(); d.me = null; put(d); },
      async list() {
        const d = load(), u = me(d);
        return d.undangan.filter(x => u.role === 'admin' || x.owner === u.id).map(x => ({
          id:x.id, slug:x.slug, owner:x.owner, data:x.data, created_at:x.created_at,
          pemilik:d.users.find(p => p.id === x.owner)?.email }));
      },
      async get(id) { return load().undangan.find(x => x.id === id); },
      async save(row) {
        const d = load();
        if (d.undangan.some(x => x.slug === row.slug && x.id !== row.id)) throw new Error('Alamat undangan sudah dipakai. Ganti yang lain.');
        if (row.id) Object.assign(d.undangan.find(x => x.id === row.id), row);
        else { const u = d.users.find(x => x.id === d.me); if (u.role !== 'admin' && u.terpakai >= u.kuota) throw new Error('Jatah undangan habis. Bayar untuk undangan tambahan.'); u.terpakai++; d.undangan.push(row = {...row, id:String(Date.now()), owner:d.me}); }
        put(d); return row.id;
      },
      async remove(id) { const d = load(); d.undangan = d.undangan.filter(x => x.id !== id); d.ucapan = d.ucapan.filter(x => x.undangan_id !== id); put(d); return {file:0, gagal:false}; },
      async hapusPengguna(id) {
        const d = load(), ids = d.undangan.filter(x => x.owner === id).map(x => x.id);
        d.undangan = d.undangan.filter(x => x.owner !== id); d.ucapan = d.ucapan.filter(x => !ids.includes(x.undangan_id));
        d.users = d.users.filter(u => u.id !== id); d.bayar = d.bayar.filter(b => b.user_id !== id); put(d); return {file:0, gagal:false};
      },
      async upload(file, jenis) {
        if (file.size > 2*1048576) throw new Error('Mode demo hanya menerima file sampai 2 MB. Pasang Supabase untuk file lebih besar.');
        return await new Promise((ok,no)=>{ const r = new FileReader(); r.onload=()=>ok(r.result); r.onerror=no; r.readAsDataURL(file); });
      },
      async users() { return load().users; },
      async pengaturan() { return load().set; },
      async simpanPengaturan(p) { const d = load(); Object.assign(d.set, p); put(d); },
      async pembayaranSaya() { const d = load(); return d.bayar.filter(b => b.user_id === d.me).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
      async kirimBukti(blob) {
        const d = load(); if (d.bayar.some(b => b.user_id === d.me && b.status === 'menunggu')) throw new Error('Bukti sebelumnya masih menunggu konfirmasi.');
        const url = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
        d.bayar.push({id:'b'+Date.now(), user_id:d.me, jumlah:d.set.harga, bukti:url, status:'menunggu', catatan:null, created_at:new Date().toISOString()}); put(d);
      },
      async riwayatPembayaran() { const d = load(); return d.bayar.filter(b => b.status !== 'menunggu').reverse().map(b => ({...b, pemilik:d.users.find(u => u.id === b.user_id)})); },
      async antrePembayaran() { const d = load(); return d.bayar.filter(b => b.status === 'menunggu').map(b => ({...b, url:b.bukti, pemilik:d.users.find(u => u.id === b.user_id)})); },
      async setujui(id) {
        const d = load(), b = d.bayar.find(x => x.id === id), u = d.users.find(x => x.id === b.user_id);
        b.status = 'disetujui'; b.catatan = null; if (u.aktif) u.kuota++; else u.aktif = true; put(d);
      },
      async tolak(id, catatan) { const d = load(), b = d.bayar.find(x => x.id === id); b.status = 'ditolak'; b.catatan = (catatan || '').trim() || null; put(d); },
      async setUser(id, patch) { const d = load(); Object.assign(d.users.find(u => u.id === id), patch); put(d); },
      async ucapanList(id) { return load().ucapan.filter(x => x.undangan_id === id).map(x => ({tampil:true, ...x})).reverse(); },
      async tampilUcapan(id, tampil) { const d = load(); d.ucapan.find(x => x.id === id).tampil = tampil; put(d); },
      async hapusUcapan(id) { const d = load(); d.ucapan = d.ucapan.filter(x => x.id !== id); put(d); },
      async publik(slug) {
        const d = load(), x = d.undangan.find(x => x.slug === slug);
        return x && d.users.find(u => u.id === x.owner)?.aktif ? x.data : null;
      },
      async ucapanPublik(slug) { const d = load(), x = d.undangan.find(x => x.slug === slug); return d.ucapan.filter(c => c.undangan_id === x?.id && c.tampil !== false).reverse(); },
      async kirim(slug, w) { const d = load(), x = d.undangan.find(x => x.slug === slug); d.ucapan.push({...w, id:Date.now(), undangan_id:x.id}); put(d); }
    };
    return;
  }

  const sb = supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
  const FILE_RE = /\/storage\/v1\/object\/public\/media\/(.+)$/;
  const pathDari = u => { const m = String(u || '').match(FILE_RE); return m ? decodeURIComponent(m[1].split('?')[0]) : null; };
  const fileDari = d => [d?.foto, d?.musik, ...(d?.galeri || [])].map(pathDari).filter(Boolean);
  async function hapusFile(paths, bucket = 'media') {
    let n = 0;
    for (let i = 0; i < paths.length; i += 100) {
      const {data, error} = await sb.storage.from(bucket).remove(paths.slice(i, i + 100));
      if (error) throw new Error('File gagal dihapus: ' + error.message);
      n += data?.length || 0;
    }
    return n;
  }
  async function hapusFolder(uid, bucket = 'media') {
    let n = 0;
    for (;;) {
      const {data, error} = await sb.storage.from(bucket).list(uid, {limit:1000});
      if (error) throw new Error(error.message);
      if (!data?.length) break;
      const r = await hapusFile(data.map(o => uid + '/' + o.name), bucket);
      n += r;
      if (!r || data.length < 1000) break;
    }
    return n;
  }
  const terjemah = m => /invalid login/i.test(m) ? 'Email atau kata sandi salah.'
    : /not confirmed/i.test(m) ? 'Email belum dikonfirmasi. Cek kotak masuk Anda.'
    : /already registered|already been registered/i.test(m) ? 'Email ini sudah terdaftar. Silakan masuk.'
    : /at least \d+ characters|weak/i.test(m) ? 'Kata sandi terlalu pendek atau mudah ditebak (minimal 8 karakter).'
    : /rate limit|too many/i.test(m) ? 'Terlalu banyak percobaan. Tunggu beberapa menit.'
    : /signups not allowed|disabled/i.test(m) ? 'Pendaftaran sedang ditutup.'
    : m;
  const cek = ({data, error}) => {
    if (error) throw new Error(error.code === '23505' ? 'Alamat undangan sudah dipakai. Ganti yang lain.' : error.code === '42501' ? 'Tidak diizinkan. Akun belum aktif atau jatah undangan habis.' : error.message);
    return data;
  };
  window.Store = {
    demo,
    async session() {
      const {data:{session}} = await sb.auth.getSession();
      if (!session) return null;
      return cek(await sb.from('profiles').select('*').eq('id', session.user.id).single());
    },
    async login(email, password) {
      const {error} = await sb.auth.signInWithPassword({email, password});
      if (error) throw new Error(terjemah(error.message));
    },
    async daftar(nama, email, password) {
      const {data, error} = await sb.auth.signUp({email, password, options:{data:{nama}, emailRedirectTo:location.origin + location.pathname}});
      if (error) throw new Error(terjemah(error.message));
      if (data.user && data.user.identities && !data.user.identities.length) throw new Error('Email ini sudah terdaftar. Silakan masuk.');
      return data;
    },
    async logout() { await sb.auth.signOut(); },
    // Pengguna memuat undangannya sendiri secara lengkap. Admin hanya memuat ringkasannya; isi lengkap diambil saat dibuka.
    async list(penuh) {
      const {data:{session}} = await sb.auth.getSession();
      if (!session) throw new Error('Sesi habis. Masuk lagi.');
      if (penuh) return cek(await sb.from('undangan').select('id,slug,owner,created_at,data').eq('owner', session.user.id).order('created_at', {ascending:false}));
      const rows = cek(await sb.from('undangan').select('id,slug,owner,created_at,judul:data->>judul,nama:data->>nama,jenis:data->>jenis,tema:data->>tema,tpl:data->>tpl,acara:data->acara').order('created_at', {ascending:false}));
      return rows.map(({id, slug, owner, created_at, tpl, ...d}) => ({id, slug, owner, created_at, data:{...d, ...(tpl ? {tpl} : {})}, ringkas:true}));
    },
    async get(id) { return cek(await sb.from('undangan').select('id,slug,data').eq('id', id).single()); },
    async save({id, slug, data}) {
      const q = id ? sb.from('undangan').update({slug, data}).eq('id', id) : sb.from('undangan').insert({slug, data});
      return cek(await q.select('id').single()).id;
    },
    async remove(id) {
      const row = cek(await sb.from('undangan').select('data').eq('id', id).single());
      cek(await sb.from('undangan').delete().eq('id', id).select('id').single());
      try { return {file: await hapusFile(fileDari(row.data)), gagal:false}; } catch (e) { return {file:0, gagal:true}; }
    },
    async hapusPengguna(id) {
      cek(await sb.rpc('hapus_pengguna', {p_id:id}));
      try { return {file: await hapusFolder(id) + await hapusFolder(id, 'bukti'), gagal:false}; } catch (e) { return {file:0, gagal:true}; }
    },
    async upload(file, jenis) {
      const {data:{session}} = await sb.auth.getSession();
      if (!session) throw new Error('Sesi habis. Masuk lagi.');
      const ext = (file.name.match(/\.([a-z0-9]{2,5})$/i)?.[1] || (jenis === 'musik' ? 'mp3' : 'jpg')).toLowerCase();
      const path = session.user.id + '/' + Date.now() + '-' + Math.random().toString(36).slice(2, 8) + '.' + ext;
      const {error} = await sb.storage.from('media').upload(path, file, {contentType:file.type, cacheControl:'31536000'});
      if (error) throw new Error(/bucket not found/i.test(error.message) ? 'Tempat file belum dibuat. Jalankan supabase/storage.sql di SQL Editor.' : /size|exceeded/i.test(error.message) ? 'File terlalu besar (maksimal 15 MB).' : /row-level|policy|not allowed/i.test(error.message) ? 'Tidak diizinkan mengunggah. Pastikan akun Anda sudah aktif.' : error.message);
      return sb.storage.from('media').getPublicUrl(path).data.publicUrl;
    },
    async users() { return cek(await sb.from('profiles').select('*').order('created_at')); },
    async pengaturan() { return cek(await sb.from('pengaturan').select('*').eq('id', 1).single()); },
    async simpanPengaturan(p) { cek(await sb.from('pengaturan').update(p).eq('id', 1).select('id').single()); },
    async pembayaranSaya() { return cek(await sb.from('pembayaran').select('*').order('created_at', {ascending:false})); },
    async kirimBukti(blob) {
      const {data:{session}} = await sb.auth.getSession();
      if (!session) throw new Error('Sesi habis. Masuk lagi.');
      const path = session.user.id + '/' + Date.now() + '.jpg';
      const up = await sb.storage.from('bukti').upload(path, blob, {contentType:'image/jpeg'});
      if (up.error) throw new Error(/bucket not found/i.test(up.error.message) ? 'Tempat bukti belum dibuat. Admin perlu menjalankan supabase/bayar.sql.' : up.error.message);
      const {error} = await sb.from('pembayaran').insert({bukti:path});
      if (error) { await sb.storage.from('bukti').remove([path]); throw new Error(error.code === '23505' ? 'Bukti sebelumnya masih menunggu konfirmasi.' : error.message); }
    },
    async antrePembayaran() {
      const rows = cek(await sb.from('pembayaran').select('*').eq('status', 'menunggu').order('created_at'));
      if (!rows.length) return [];
      const p = cek(await sb.from('profiles').select('id,email,nama').in('id', rows.map(r => r.user_id)));
      const {data:ttd} = await sb.storage.from('bukti').createSignedUrls(rows.map(r => r.bukti), 900);
      return rows.map(r => ({...r, pemilik:p.find(x => x.id === r.user_id), url:ttd?.find(t => t.path === r.bukti)?.signedUrl || ''}));
    },
    async riwayatPembayaran() {
      const rows = cek(await sb.from('pembayaran').select('id,user_id,jumlah,status,catatan,diputuskan_at').neq('status', 'menunggu').order('diputuskan_at', {ascending:false}).limit(15));
      if (!rows.length) return [];
      const p = cek(await sb.from('profiles').select('id,email,nama').in('id', rows.map(r => r.user_id)));
      return rows.map(r => ({...r, pemilik:p.find(x => x.id === r.user_id)}));
    },
    async setujui(id) { cek(await sb.rpc('setujui_pembayaran', {p_id:id})); },
    async tolak(id, catatan) { cek(await sb.rpc('tolak_pembayaran', {p_id:id, p_catatan:catatan || ''})); },
    async setUser(id, patch) { cek(await sb.from('profiles').update(patch).eq('id', id).select('id').single()); },
    async ucapanList(id) { return cek(await sb.from('ucapan').select('*').eq('undangan_id', id).order('id', {ascending:false})); },
    async tampilUcapan(id, tampil) { cek(await sb.from('ucapan').update({tampil}).eq('id', id).select('id').single()); },
    async hapusUcapan(id) { cek(await sb.from('ucapan').delete().eq('id', id).select('id').single()); },
    async publik(slug) { return cek(await sb.rpc('lihat_undangan', {p_slug:slug})); },
    async ucapanPublik(slug) { return cek(await sb.rpc('daftar_ucapan', {p_slug:slug})); },
    async kirim(slug, w) { cek(await sb.rpc('kirim_ucapan', {p_slug:slug, p_nama:w.nama, p_hadir:w.hadir, p_ucapan:w.ucapan})); }
  };
})();
