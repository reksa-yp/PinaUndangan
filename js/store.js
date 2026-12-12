/* Lapisan data: Supabase bila config.js diisi, selain itu mode demo (localStorage). */
(() => {
  const C = window.CONFIG || {};
  const demo = !(C.SUPABASE_URL && C.SUPABASE_ANON_KEY);
  window.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  if (demo) {
    const K = 'pinaundangan-demo';
    const awal = () => ({
      me: null, undangan: [], ucapan: [],
      users: [
        {id:'admin', email:'admin@demo', nama:'Admin Demo', role:'admin', aktif:true},
        {id:'user', email:'pengguna@demo', nama:'Pengguna Demo', role:'pengguna', aktif:true}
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
          id:x.id, slug:x.slug, owner:x.owner, judul:x.data.judul, nama:x.data.nama,
          pemilik:d.users.find(p => p.id === x.owner)?.email }));
      },
      async get(id) { return load().undangan.find(x => x.id === id); },
      async save(row) {
        const d = load();
        if (d.undangan.some(x => x.slug === row.slug && x.id !== row.id)) throw new Error('Alamat undangan sudah dipakai. Ganti yang lain.');
        if (row.id) Object.assign(d.undangan.find(x => x.id === row.id), row);
        else d.undangan.push(row = {...row, id:String(Date.now()), owner:d.me});
        put(d); return row.id;
      },
      async remove(id) { const d = load(); d.undangan = d.undangan.filter(x => x.id !== id); d.ucapan = d.ucapan.filter(x => x.undangan_id !== id); put(d); },
      async users() { return load().users; },
      async setUser(id, patch) { const d = load(); Object.assign(d.users.find(u => u.id === id), patch); put(d); },
      async ucapanList(id) { return load().ucapan.filter(x => x.undangan_id === id).reverse(); },
      async hapusUcapan(id) { const d = load(); d.ucapan = d.ucapan.filter(x => x.id !== id); put(d); },
      async publik(slug) {
        const d = load(), x = d.undangan.find(x => x.slug === slug);
        return x && d.users.find(u => u.id === x.owner)?.aktif ? x.data : null;
      },
      async ucapanPublik(slug) { const d = load(), x = d.undangan.find(x => x.slug === slug); return d.ucapan.filter(c => c.undangan_id === x?.id).reverse(); },
      async kirim(slug, w) { const d = load(), x = d.undangan.find(x => x.slug === slug); d.ucapan.push({...w, id:Date.now(), undangan_id:x.id}); put(d); }
    };
    return;
  }

  const sb = supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
  const cek = ({data, error}) => {
    if (error) throw new Error(error.code === '23505' ? 'Alamat undangan sudah dipakai. Ganti yang lain.' : error.message);
    return data;
  };
  window.Store = {
    demo,
    async session() {
      const {data:{session}} = await sb.auth.getSession();
      if (!session) return null;
      return cek(await sb.from('profiles').select('*').eq('id', session.user.id).single());
    },
    async login(email, password) { cek(await sb.auth.signInWithPassword({email, password})); },
    async daftar(nama, email, password) {
      return cek(await sb.auth.signUp({email, password, options:{data:{nama}, emailRedirectTo:location.origin + location.pathname}}));
    },
    async logout() { await sb.auth.signOut(); },
    async list() {
      const rows = cek(await sb.from('undangan').select('id,slug,owner,judul:data->>judul,nama:data->>nama').order('created_at', {ascending:false}));
      const p = cek(await sb.from('profiles').select('id,email'));
      return rows.map(r => ({...r, pemilik:p.find(x => x.id === r.owner)?.email}));
    },
    async get(id) { return cek(await sb.from('undangan').select('id,slug,data').eq('id', id).single()); },
    async save({id, slug, data}) {
      const q = id ? sb.from('undangan').update({slug, data}).eq('id', id) : sb.from('undangan').insert({slug, data});
      return cek(await q.select('id').single()).id;
    },
    async remove(id) { cek(await sb.from('undangan').delete().eq('id', id).select('id').single()); },
    async users() { return cek(await sb.from('profiles').select('*').order('created_at')); },
    async setUser(id, patch) { cek(await sb.from('profiles').update(patch).eq('id', id).select('id').single()); },
    async ucapanList(id) { return cek(await sb.from('ucapan').select('*').eq('undangan_id', id).order('id', {ascending:false})); },
    async hapusUcapan(id) { cek(await sb.from('ucapan').delete().eq('id', id).select('id').single()); },
    async publik(slug) { return cek(await sb.rpc('lihat_undangan', {p_slug:slug})); },
    async ucapanPublik(slug) { return cek(await sb.rpc('daftar_ucapan', {p_slug:slug})); },
    async kirim(slug, w) { cek(await sb.rpc('kirim_ucapan', {p_slug:slug, p_nama:w.nama, p_hadir:w.hadir, p_ucapan:w.ucapan})); }
  };
})();
