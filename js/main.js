// main.js - Portafy Studio
(function(){

  /* ---------- Utilidades ---------- */
  function uid(prefix='ps') {
    // id breve: prefijo + timestamp + random
    return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2,8);
  }

  function qs(sel, root=document){ return root.querySelector(sel); }
  function qsa(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }

  /* ---------- Storage keys ---------- */
  const KEY_PROFILE = 'portafy_profile_v1';
  const KEY_PORTFOLIOS = 'portafy_portfolios_v1';
  const KEY_THEME = 'portafy_theme_v1';

  /* ---------- Init / defaults ---------- */
  function getProfile(){
    try {
      const raw = localStorage.getItem(KEY_PROFILE);
      if(!raw) return { name:'Portafy Studio', gender:'neutral', bio:'', id: uid('user') , created: new Date().toISOString() };
      return JSON.parse(raw);
    } catch(e){ return { name:'Portafy Studio', gender:'neutral', bio:'', id: uid('user') , created: new Date().toISOString() }; }
  }

  function saveProfile(p){
    p = Object.assign({}, p);
    if(!p.id) p.id = uid('user');
    if(!p.created) p.created = new Date().toISOString();
    localStorage.setItem(KEY_PROFILE, JSON.stringify(p));
    renderProfileCards();
  }

  function getPortfolios(){
    try { return JSON.parse(localStorage.getItem(KEY_PORTFOLIOS) || '[]'); } catch(e){ return []; }
  }
  function savePortfolios(arr){
    localStorage.setItem(KEY_PORTFOLIOS, JSON.stringify(arr));
  }

  /* ---------- NAV: marca link activo ---------- */
  function markActive(){
    const sidebarLinks = qsa('.sidebar .item');
    if(!sidebarLinks.length) return;
    const current = window.location.pathname.split('/').pop() || 'index.html';
    sidebarLinks.forEach(link=>{
      const href = (link.getAttribute('href')||'').split('/').pop();
      if(href === current) link.classList.add('active'); else link.classList.remove('active');
    });
  }

  /* ---------- QR generator (Google Chart API) ---------- */
  function makeQRFor(url, size=200){
    // Use Google Chart API for QR image (works without extra libs)
    // Encode URL
    const enc = encodeURIComponent(url);
    return `https://chart.googleapis.com/chart?cht=qr&chs=${size}x${size}&chl=${enc}&chld=L|1`;
  }

  /* ---------- Avatar neutral SVG ---------- */
  function avatarNeutralSVG(size=84){
    return `
      <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 120 120" fill="none">
        <rect width="120" height="120" rx="14" fill="#0F0F0F"/>
        <g transform="translate(10,12)">
          <circle cx="50" cy="28" r="22" fill="#1E1E1E" stroke="#D4AF37" stroke-width="2"/>
          <path d="M6 96c8-22 36-22 44-22s36 0 44 22v6H6v-6z" fill="#151515" stroke="#b7922c" stroke-width="1.5"/>
        </g>
      </svg>
    `;
  }

  /* ---------- Render profile card(s) in pages ---------- */
  function renderProfileCards(){
    const p = getProfile();
    // index main card
    const nameEls = qsa('#card-name, #card2-name');
    nameEls.forEach(el => el.textContent = p.name || 'Portafy Studio');

    const idEls = qsa('#card-id, #card2-id');
    idEls.forEach(el => el.textContent = (p.id ? 'ID: '+p.id : 'ID: —'));

    const dateEls = qsa('#card-date, #card2-date');
    dateEls.forEach(el => el.textContent = new Date(p.created).toLocaleDateString());

    // avatar injection
    const avEls = qsa('#card-avatar, #card2-avatar');
    avEls.forEach(container=>{
      container.innerHTML = avatarNeutralSVG(84);
    });

    // barcode text
    const barcodeTextEls = qsa('#barcode-text, #barcode-text-2');
    barcodeTextEls.forEach(el => el.textContent = (p.id||'—').toUpperCase());

    // QR link generation (absolute URL to tarjeta-info.html?id=...)
    const base = window.location.origin + window.location.pathname.replace(/\/[^/]*$/,'') + '/tarjeta-info.html';
    const targetUrl = base + '?id=' + encodeURIComponent(p.id || '');
    const qrUrl = makeQRFor(targetUrl, 200);

    const qrImg = qs('#qr-img');
    const qrImg2 = qs('#qr-img-2');
    const qrLink = qs('#qr-link');
    const qrLink2 = qs('#qr-link-2');
    if(qrImg) qrImg.src = qrUrl;
    if(qrImg2) qrImg2.src = qrUrl;
    if(qrLink) { qrLink.href = targetUrl; qrLink.target = '_blank'; }
    if(qrLink2) { qrLink2.href = targetUrl; qrLink2.target = '_blank'; }

    // barcode click opens the same page
    const bvis = qs('#barcode-visual');
    const bvis2 = qs('#barcode-visual-2');
    if(bvis) bvis.addEventListener('click', ()=> window.open(targetUrl, '_blank'));
    if(bvis2) bvis2.addEventListener('click', ()=> window.open(targetUrl, '_blank'));
  }

  /* ---------- Projects (portfolios) rendering ---------- */
  function renderProjectsPreview(){
    const container = qs('#projects-preview');
    if(!container) return;
    const list = getPortfolios();
    container.innerHTML = '';
    if(!list.length){
      container.innerHTML = `<div class="panel"><p class="text">No tienes proyectos todavía. Crea uno para que aparezca aquí.</p></div>`;
      return;
    }
    list.slice(0,3).forEach(p=>{
      const el = document.createElement('article');
      el.className = 'panel';
      el.innerHTML = `
        <img src="${p.image || 'https://via.placeholder.com/600x300?text=Portafy'}" alt="${escapeHtml(p.title||'Proyecto')}" />
        <h3 style="color:var(--gold); margin:8px 0 6px 0;">${escapeHtml(p.title||'Proyecto')}</h3>
        <p class="text">${escapeHtml(p.description || '')}</p>
        <div style="margin-top:10px;">
          <a class="btn" href="./proyectos.html">Ver proyecto</a>
        </div>
      `;
      container.appendChild(el);
    });
  }

  function renderProjectsList(){
    const container = qs('#projects-list');
    if(!container) return;
    const list = getPortfolios();
    container.innerHTML = '';
    if(!list.length){
      container.innerHTML = `<div class="panel"><p class="text">Aún no creaste portafolios. Usa "Crear Portafolio" para empezar.</p></div>`;
      return;
    }

    list.forEach(p=>{
      const el = document.createElement('div');
      el.className = 'panel';
      el.innerHTML = `
        <div>
          <img src="${p.image||'https://via.placeholder.com/600x300?text=Portafy'}" alt="${escapeHtml(p.title)}" />
          <h3 style="color:var(--gold); margin:8px 0 6px 0;">${escapeHtml(p.title)}</h3>
          <p class="text">${escapeHtml(p.description)}</p>
        </div>
        <div style="display:flex; gap:8px; margin-top:10px;">
          <button class="btn btn-view" data-id="${p.id}">Ver</button>
          <button class="btn btn-edit" data-id="${p.id}">Editar</button>
          <button class="btn btn-delete" data-id="${p.id}">Eliminar</button>
        </div>
      `;
      container.appendChild(el);
    });

    // actions
    qsa('.btn-delete').forEach(b=>{
      b.addEventListener('click', (e)=>{
        const id = e.currentTarget.dataset.id;
        if(!confirm('Eliminar portafolio?')) return;
        const arr = getPortfolios().filter(x=>x.id!==id);
        savePortfolios(arr);
        renderProjectsList();
        renderProjectsPreview();
      });
    });

    qsa('.btn-edit').forEach(b=>{
      b.addEventListener('click', (e)=>{
        const id = e.currentTarget.dataset.id;
        const arr = getPortfolios();
        const item = arr.find(x=>x.id===id);
        if(!item) return alert('No encontrado');
        // simple prompt editing (for demo)
        const t = prompt('Nuevo título', item.title) || item.title;
        item.title = t;
        savePortfolios(arr);
        renderProjectsList();
        renderProjectsPreview();
      });
    });

    qsa('.btn-view').forEach(b=>{
      b.addEventListener('click', (e)=>{
        const id = e.currentTarget.dataset.id;
        // View: open a modal-like window (simple)
        const arr = getPortfolios();
        const item = arr.find(x=>x.id===id);
        if(!item) return alert('No encontrado');
        const w = window.open('', '_blank', 'noopener,noreferrer');
        w.document.write(`<html><head><title>${escapeHtml(item.title)}</title><link rel="stylesheet" href="css/style.css"></head><body style="background:#0A0A0A;color:#fff;padding:24px;"><h1>${escapeHtml(item.title)}</h1><img src="${item.image||''}" style="max-width:100%;height:auto;border-radius:8px;"/><p>${escapeHtml(item.description)}</p></body></html>`);
      });
    });
  }

  /* ---------- Create portfolio handler ---------- */
  function initCreateForm(){
    const form = qs('#create-portfolio-form');
    if(!form) return;
    const title = qs('#p-title');
    const cat = qs('#p-category');
    const desc = qs('#p-desc');
    const img = qs('#p-image');
    const btn = qs('#btn-create');
    const msg = qs('#create-msg');

    btn.addEventListener('click', ()=>{
      const t = (title.value || '').trim();
      if(!t){ msg.textContent = 'El título es obligatorio'; return; }
      const obj = { id: uid('pf'), title: t, category: (cat.value||'').trim(), description: (desc.value||'').trim(), image: (img.value||''), created: new Date().toISOString() };
      const arr = getPortfolios(); arr.unshift(obj); savePortfolios(arr);
      msg.textContent = 'Portafolio guardado ✓';
      title.value=''; cat.value=''; desc.value=''; img.value='';
      renderProjectsList();
      renderProjectsPreview();
      setTimeout(()=> msg.textContent='', 2200);
    });
  }

  /* ---------- Profile form in perfil ---------- */
  function initProfileForm(){
    const form = qs('#profile-form');
    if(!form) return;
    const name = qs('#u-name');
    const gender = qs('#u-gender');
    const bio = qs('#u-bio');
    const save = qs('#save-profile');
    const reset = qs('#reset-profile');

    // load current
    const p = getProfile();
    name.value = p.name||'';
    gender.value = p.gender||'neutral';
    bio.value = p.bio||'';

    save.addEventListener('click', ()=>{
      const obj = Object.assign(getProfile(), {
        name: name.value || 'Portafy Studio',
        gender: gender.value || 'neutral',
        bio: bio.value || ''
      });
      saveProfile(obj);
      alert('Perfil guardado');
    });

    reset.addEventListener('click', ()=>{
      if(!confirm('Restaurar perfil por defecto?')) return;
      const def = { name:'Portafy Studio', gender:'neutral', bio:'', id: uid('user'), created: new Date().toISOString() };
      saveProfile(def);
      name.value = def.name; gender.value = def.gender; bio.value = def.bio;
    });
  }

  /* ---------- Contact form ---------- */
  function initContactForm(){
    const send = qs('#send-contact');
    if(!send) return;
    const name = qs('#c-name'); const email = qs('#c-email'); const msg = qs('#c-msg'); const res = qs('#contact-result');
    send.addEventListener('click', ()=>{
      // Demo behavior: open mailto with content
      const body = `Mensaje de ${name.value || 'Anonimo'} (%0A%0A)${encodeURIComponent(msg.value||'')}`;
      const to = 'you@example.com';
      window.location.href = `mailto:${to}?subject=Contacto desde Portafy Studio&body=${body}`;
      res.textContent = 'Se abrió tu cliente de correo (demo).';
    });
  }

  /* ---------- Settings: theme, export/import ---------- */
  function initSettings(){
    const dark = qs('#theme-dark'); const light = qs('#theme-light');
    if(dark) dark.addEventListener('click', ()=> { document.documentElement.style.setProperty('--bg','#0A0A0A'); localStorage.setItem(KEY_THEME,'dark'); });
    if(light) light.addEventListener('click', ()=> { document.documentElement.style.setProperty('--bg','#F5F5F7'); localStorage.setItem(KEY_THEME,'light'); });

    const exportBtn = qs('#export-data'); const importBtn = qs('#import-data'); const resetBtn = qs('#reset-all'); const importFile = qs('#import-file');
    if(exportBtn){
      exportBtn.addEventListener('click', ()=>{
        const payload = { profile: getProfile(), portfolios: getPortfolios() };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'portafy-data.json'; a.click(); URL.revokeObjectURL(a.href);
      });
    }
    if(importBtn && importFile){
      importBtn.addEventListener('click', ()=> importFile.click());
      importFile.addEventListener('change', (e)=>{
        const f = e.target.files[0]; if(!f) return;
        const reader = new FileReader();
        reader.onload = function(){ try { const parsed = JSON.parse(reader.result); if(parsed.profile) localStorage.setItem(KEY_PROFILE, JSON.stringify(parsed.profile)); if(parsed.portfolios) localStorage.setItem(KEY_PORTFOLIOS, JSON.stringify(parsed.portfolios)); alert('Importado'); location.reload(); } catch(err){ alert('Archivo no válido'); } };
        reader.readAsText(f);
      });
    }
    if(resetBtn) resetBtn.addEventListener('click', ()=> {
      if(!confirm('¿Eliminar todos los datos locales?')) return;
      localStorage.removeItem(KEY_PROFILE); localStorage.removeItem(KEY_PORTFOLIOS); location.reload();
    });
  }

  /* ---------- tarjeta-info page: muestra info desde ?id=... ---------- */
  function renderTarjetaInfo(){
    const container = qs('#card-info');
    if(!container) return;
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || '';
    if(!id){
      container.innerHTML = '<p class="text">ID no proporcionado.</p>'; return;
    }
    // find profile by id (profile id) or portfolio id
    const profile = getProfile();
    if(profile.id === id){
      // show profile
      container.innerHTML = `
        <div style="display:flex; gap:18px; align-items:center; flex-wrap:wrap;">
          <div style="width:160px;">${avatarNeutralSVG(160)}</div>
          <div>
            <h2 style="margin:0 0 6px 0;">${escapeHtml(profile.name)}</h2>
            <p class="text">${escapeHtml(profile.bio||'')}</p>
            <p class="text"><strong>ID:</strong> ${escapeHtml(profile.id)}</p>
            <p class="text"><strong>Registro:</strong> ${new Date(profile.created).toLocaleString()}</p>
            <div style="margin-top:12px;">
              <a class="btn" href="./sobre-mi.html">Editar perfil</a>
            </div>
          </div>
        </div>
      `;
      return;
    }

    // otherwise look for portfolio with that id
    const portfolios = getPortfolios();
    const found = portfolios.find(p=>p.id === id);
    if(found){
      container.innerHTML = `
        <h2 style="margin:0 0 6px 0;">${escapeHtml(found.title)}</h2>
        <img src="${found.image||'https://via.placeholder.com/800x400?text=Portafy'}" style="width:100%; max-width:800px; border-radius:8px; margin-top:12px;" />
        <p class="text" style="margin-top:10px;">${escapeHtml(found.description||'')}</p>
        <p class="text"><strong>ID:</strong> ${escapeHtml(found.id)}</p>
        <p class="text"><strong>Creado:</strong> ${new Date(found.created).toLocaleString()}</p>
      `;
      return;
    }

    container.innerHTML = '<p class="text">No se encontró información para ese ID.</p>';
  }

  /* ---------- small helper: escape HTML ---------- */
  function escapeHtml(s){ if(!s) return ''; return String(s).replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]; }); }

  /* ---------- Init on DOM ready ---------- */
  document.addEventListener('DOMContentLoaded', ()=>{
    markActive();
    renderProfileCards();
    renderProjectsPreview();
    renderProjectsList();
    initCreateForm();
    initProfileForm();
    initContactForm();
    initSettings();
    renderTarjetaInfo();

    // download CV demo (same as before)
    const dl = qs('#download-cv');
    if(dl){
      dl.addEventListener('click', (e)=>{
        e.preventDefault();
        const p = getProfile();
        const content = `CV - ${p.name}\n\nNombre: ${p.name}\nBio: ${p.bio||''}\nID: ${p.id}`;
        const blob = new Blob([content], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a'); a.href = url; a.download = 'CV-PortafyStudio.pdf'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
      });
    }

    // small: when on crear-portafolio page ensure init
    const createMsg = qs('#create-msg'); if(createMsg) initCreateForm();

    // Accessibility: keyboard focus styling is managed in CSS by body.user-tabbing; add listener
    document.addEventListener('keydown', function(e){ if(e.key === 'Tab') document.body.classList.add('user-tabbing'); });

  });

})();
