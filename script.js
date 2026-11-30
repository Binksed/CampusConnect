(() => {
  'use strict';

  const DEMO_KEY = 'campusconnect:demo-data:v2';
  const USE_API = new URLSearchParams(location.search).get('backend') === 'api';
  const main = document.querySelector('#mainContent');
  const modalRoot = document.querySelector('#modalRoot');
  const toastRegion = document.querySelector('#toastRegion');
  const modeBadge = document.querySelector('#modeBadge');
  const defaultData = {
    entreprises: [
      { id: 1, nom: 'TechSolutions', secteur: 'Technologies', ville: 'Lille', site_web: 'https://example.com/techsolutions' },
      { id: 2, nom: 'DigitalCom', secteur: 'Communication', ville: 'Roubaix', site_web: 'https://example.com/digitalcom' },
      { id: 3, nom: 'DataNext', secteur: 'Data & IA', ville: 'Villeneuve-d’Ascq', site_web: 'https://example.com/datanext' },
      { id: 4, nom: 'GreenData', secteur: 'Écologie & tech', ville: 'Tourcoing', site_web: 'https://example.com/greendata' },
      { id: 5, nom: 'PixelForge', secteur: 'Développement web', ville: 'Lille', site_web: 'https://example.com/pixelforge' }
    ],
    offres: [
      { id: 1, titre: 'Développeur Web Frontend', type: 'Stage', statut: 'ouverte', description: 'Participez à la création d’interfaces web intuitives et accessibles avec HTML, CSS et JavaScript.', entreprise_id: 1 },
      { id: 2, titre: 'Assistant Marketing Digital', type: 'Stage', statut: 'ouverte', description: 'Accompagnez une équipe marketing dans ses campagnes digitales et l’analyse des performances.', entreprise_id: 2 },
      { id: 3, titre: 'Développeur Python', type: 'Stage', statut: 'clôturée', description: 'Développez des scripts Python pour automatiser la gestion de données.', entreprise_id: 3 },
      { id: 4, titre: 'Ingénieur IA Junior', type: 'Alternance', statut: 'ouverte', description: 'Découvrez le développement de solutions d’intelligence artificielle appliquée et d’API.', entreprise_id: 3 },
      { id: 5, titre: 'Développeur Full-Stack', type: 'Stage', statut: 'ouverte', description: 'Contribuez à un outil métier complet, du frontend à l’API.', entreprise_id: 5 },
      { id: 6, titre: 'Technicien Cloud & DevOps', type: 'Alternance', statut: 'ouverte', description: 'Participez à l’automatisation des déploiements et au suivi d’environnements cloud.', entreprise_id: 1 },
      { id: 7, titre: 'Analyste données environnementales', type: 'Stage', statut: 'clôturée', description: 'Analysez des jeux de données pour soutenir des projets environnementaux.', entreprise_id: 4 }
    ]
  };

  const state = {
    view: 'dashboard',
    companies: [],
    offers: [],
    offerQuery: '',
    offerStatus: 'all',
    offerType: 'all',
    companyQuery: '',
    editingId: null,
    busy: false,
    ready: false,
    error: null
  };

  function icon(name, cls = '') { return `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"></use></svg>`; }
  function escapeHtml(input = '') { return String(input).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
  function escapeAttr(value = '') { return escapeHtml(value); }
  function getCompany(id) { return state.companies.find(c => Number(c.id) === Number(id)); }
  function companyName(id) { return getCompany(id)?.nom || 'Entreprise inconnue'; }
  function formatCount(n, singular, plural) { return `${n} ${n > 1 ? plural : singular}`; }
  function statusPill(status) { return `<span class="status-pill ${status === 'ouverte' ? 'open' : 'closed'}">${status === 'ouverte' ? 'Ouverte' : 'Clôturée'}</span>`; }
  function typePill(type) { return `<span class="type-pill">${escapeHtml(type)}</span>`; }
  function sortOffers(offers) { return [...offers].sort((a,b) => Number(b.id)-Number(a.id)); }

  // Les données des démonstrations restent dans le navigateur ; l'API PHP peut être activée via ?backend=api.
  const adapter = {
    demoRead() {
      try {
        const raw = localStorage.getItem(DEMO_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.entreprises) && Array.isArray(parsed.offres)) return parsed;
        }
      } catch (e) { console.warn('Stockage local indisponible :', e); }
      const clone = JSON.parse(JSON.stringify(defaultData));
      this.demoWrite(clone);
      return clone;
    },
    demoWrite(value) { try { localStorage.setItem(DEMO_KEY, JSON.stringify(value)); } catch (e) { console.warn('Sauvegarde locale indisponible', e); } },
    async request(resource, method='GET', payload=null, id=null) {
      const url = `api/${resource}.php${id !== null ? '?id='+encodeURIComponent(id) : ''}`;
      let res;
      try { res = await fetch(url, { method, headers: { 'Accept': 'application/json', ...(payload ? { 'Content-Type': 'application/json' } : {}) }, ...(payload ? { body: JSON.stringify(payload) } : {}) }); }
      catch { throw new Error('Impossible de joindre l’API. Vérifie que le site est lancé avec MAMP et que PHP/MySQL fonctionnent.'); }
      let data;
      try { data = await res.json(); } catch { throw new Error(`L’API a renvoyé une réponse invalide (HTTP ${res.status}).`); }
      if (!res.ok) throw new Error(data.error || `Erreur HTTP ${res.status}`);
      return data;
    },
    async list(resource) { if (USE_API) return await this.request(resource); return this.demoRead()[resource]; },
    async create(resource, payload) {
      if (USE_API) return await this.request(resource, 'POST', payload);
      const data = this.demoRead();
      const id = Math.max(0,...data[resource].map(x=>Number(x.id) || 0))+1;
      const result = { id, ...payload };
      data[resource].push(result); this.demoWrite(data); return result;
    },
    async update(resource, id, payload) {
      if (USE_API) return await this.request(resource, 'PUT', payload, id);
      const data = this.demoRead(); const idx = data[resource].findIndex(x=>Number(x.id)===Number(id));
      if (idx<0) throw new Error('Élément introuvable.');
      const updated = { ...data[resource][idx], ...payload, id: Number(id) };
      data[resource][idx] = updated; this.demoWrite(data); return updated;
    },
    async remove(resource, id) {
      if (USE_API) return await this.request(resource, 'DELETE', null, id);
      const data = this.demoRead();
      if (resource==='entreprises' && data.offres.some(o=>Number(o.entreprise_id)===Number(id))) throw new Error('Cette entreprise possède des offres. Supprime d’abord ses offres.');
      const idx = data[resource].findIndex(x=>Number(x.id)===Number(id));
      if (idx<0) throw new Error('Élément introuvable.');
      data[resource].splice(idx,1); this.demoWrite(data); return {success:true};
    }
  };

  async function refresh() {
    try {
      const [companies, offers] = await Promise.all([adapter.list('entreprises'),adapter.list('offres')]);
      state.companies = companies;
      state.offers = offers;
      state.ready = true; state.error = null;
    } catch (e) { state.ready=true; state.error=e.message; }
    render();
  }
  function ensureState() {
    if (!state.ready) {
      main.innerHTML = `<section class="surface-card" style="padding:38px"><div class="loading-skeleton" style="width:220px;margin-bottom:16px"></div><div class="loading-skeleton" style="width:65%"></div></section>`;
      return false;
    }
    if (state.error) {
      main.innerHTML = `<div class="surface-card empty-state"> <span class="big-icon">${icon('alert')}</span><h3>Connexion impossible</h3><p>${escapeHtml(state.error)}</p><button class="btn btn-primary" data-action="refresh">${icon('refresh')} Réessayer</button></div>`;
      return false;
    }
    return true;
  }
  const routes = { accueil:'dashboard', entreprises:'companies', offres:'offers', apropos:'about' };
  function routeHash(view) { return ({dashboard:'accueil',companies:'entreprises',offers:'offres',about:'apropos',offerForm:'offres',companyForm:'entreprises'})[view] || 'accueil'; }
  function navigate(view, {editId=null}={}) {
    state.view = view; state.editingId = editId;
    const hash = routeHash(view);
    if (location.hash.slice(1) !== hash) history.replaceState(null, '', '#'+hash);
    document.querySelector('#mobileNav').hidden=true;
    document.querySelector('#menuToggle').setAttribute('aria-expanded','false');
    render(); window.scrollTo({top:0,behavior:'smooth'});
  }
  function setActiveNav() {
    const chosen = state.view === 'companyForm' ? 'companies' : state.view === 'offerForm' ? 'offers' : state.view;
    document.querySelectorAll('[data-nav]').forEach(el => el.classList.toggle('is-active', el.dataset.nav === chosen));
    modeBadge.innerHTML = `<span class="pulse-dot"></span> ${USE_API ? 'MySQL connecté' : 'Démo locale'}`;
    modeBadge.title = USE_API ? 'Les données sont enregistrées dans la base MySQL' : 'Les données sont enregistrées uniquement dans ce navigateur';
  }
  function render() {
    if (!ensureState()) return;
    const views = { dashboard:renderDashboard, offers:renderOffers, companies:renderCompanies, offerForm:renderOfferForm, companyForm:renderCompanyForm, about:renderAbout };
    main.innerHTML = `<div class="view-appear">${(views[state.view] || renderDashboard)()}</div>`;
    setActiveNav();
  }
  function renderDashboard() {
    const opened = state.offers.filter(o=>o.statut==='ouverte').length;
    const closed = state.offers.length-opened;
    const pct = state.offers.length ? Math.round((opened/state.offers.length)*100) : 0;
    const recent = sortOffers(state.offers).slice(0,4);
    return `
      <section class="welcome">
        <div>
          <p class="eyebrow">L'ESPACE PARTENAIRES · EPSI LILLE</p>
          <h1 class="welcome-title">Les opportunités<br>commencent <span>ici.</span></h1>
          <p class="welcome-desc">Une seule plateforme pour gérer vos entreprises partenaires, valoriser les offres et connecter les talents de demain.</p>
          <div class="welcome-actions">
            <button type="button" class="btn btn-primary" data-nav="offers">${icon('briefcase')} Explorer les offres ${icon('arrow-right')}</button>
            <button type="button" class="btn btn-outline" data-nav="companies">${icon('building')} Voir les entreprises</button>
          </div>
        </div>
        <div class="welcome-art" aria-hidden="true"><div class="art-orbit"><div class="art-center">${icon('graduation')}</div><span class="art-float art-float-1">${icon('building')}</span><span class="art-float art-float-2">${icon('check')}</span><span class="art-float art-float-3">${icon('sparkles')}</span></div></div>
      </section>
      <section aria-label="Statistiques" class="stat-grid">
        ${statCard('Entreprises partenaires',state.companies.length,'building','Entreprises référencées','')}
        ${statCard('Offres de stage',state.offers.length,'briefcase','Offres enregistrées','purple')}
        ${statCard('Offres ouvertes',opened,'trend','Opportunités disponibles','green')}
        ${statCard('Offres clôturées',closed,'calendar','Opportunités terminées','amber')}
      </section>
      <section class="dashboard-cols" aria-label="Vue d’ensemble">
        <article class="surface-card panel">
          <div class="panel-header"><div><h2 class="h3">Dernières offres publiées</h2><p>Un aperçu des opportunités récentes</p></div><button class="btn btn-quiet btn-sm" data-nav="offers">Tout voir ${icon('arrow-right')}</button></div>
          <div class="panel-body">
            ${recent.length ? recent.map(o=>`<div class="activity-row"><span class="activity-icon">${icon('briefcase')}</span><div><h4>${escapeHtml(o.titre)}</h4><p>${escapeHtml(companyName(o.entreprise_id))} · ${escapeHtml(o.type)}</p></div>${statusPill(o.statut)}</div>`).join('') : renderInlineEmpty('Aucune offre pour le moment.')}
          </div>
        </article>
        <article class="surface-card panel">
          <div class="panel-header"><div><h2 class="h3">Statut des offres</h2><p>Suivi des opportunités</p></div>${icon('trend','text-blue')}</div>
          <div class="panel-body">
            <div class="summary-ring" style="--degree:${pct*3.6}deg"><div class="summary-ring-inner"><strong>${pct}%</strong><span>Offres ouvertes</span></div></div>
            <div class="legend"><div class="legend-item"><span class="legend-label"><span class="legend-dot"></span>Ouvertes</span><strong>${opened}</strong></div><div class="legend-item"><span class="legend-label"><span class="legend-dot grey"></span>Clôturées</span><strong>${closed}</strong></div></div>
          </div>
        </article>
      </section>`;
  }
  function statCard(label,count,ic,subtitle,tone) { return `<article class="surface-card stat-card"><div class="stat-top"><span>${escapeHtml(label)}</span><span class="stat-symbol ${tone}">${icon(ic)}</span></div><strong>${count}</strong><span class="stat-bottom">${escapeHtml(subtitle)}</span></article>`; }

  function renderOffers() {
    return `<section class="page-heading"><div class="heading-left"><p class="eyebrow">OPPORTUNITÉS</p><h1 class="h1">Offres disponibles</h1><p class="subtitle">Consultez et gérez les offres proposées par nos entreprises partenaires.</p></div><div class="heading-actions"><button class="btn btn-primary" data-action="new-offer">${icon('plus')} Ajouter une offre</button></div></section>
      <section class="toolbar" aria-label="Recherche et filtres"><div class="toolbar-left"><label class="searchbox"><span class="hidden">Rechercher une offre</span>${icon('search')}<input type="search" id="offersSearch" autocomplete="off" placeholder="Rechercher une offre, une entreprise..." value="${escapeAttr(state.offerQuery)}" /></label></div><div class="toolbar-right"><label class="select-shell"><span class="hidden">Filtrer par type</span><select id="offersType"><option value="all" ${state.offerType==='all'?'selected':''}>Tous les types</option><option value="Stage" ${state.offerType==='Stage'?'selected':''}>Stage</option><option value="Alternance" ${state.offerType==='Alternance'?'selected':''}>Alternance</option></select>${icon('chevron')}</label><label class="select-shell"><span class="hidden">Filtrer par statut</span><select id="offersStatus"><option value="all" ${state.offerStatus==='all'?'selected':''}>Tous les statuts</option><option value="ouverte" ${state.offerStatus==='ouverte'?'selected':''}>Ouvertes</option><option value="clôturée" ${state.offerStatus==='clôturée'?'selected':''}>Clôturées</option></select>${icon('chevron')}</label></div></section>
      <section id="offersResults">${offersResults()}</section>`;
  }
  function filteredOffers() {
    const q = state.offerQuery.trim().toLocaleLowerCase('fr');
    return sortOffers(state.offers).filter(o => {
      const searchable = `${o.titre} ${companyName(o.entreprise_id)} ${o.description || ''} ${o.type}`.toLocaleLowerCase('fr');
      return (!q || searchable.includes(q)) && (state.offerStatus==='all' || o.statut===state.offerStatus) && (state.offerType==='all' || o.type===state.offerType);
    });
  }
  function offersResults() {
    const entries = filteredOffers();
    if (!entries.length) return `<div class="surface-card">${emptyState('briefcase',state.offers.length ? 'Aucune offre correspondante' : 'Aucune offre disponible',state.offers.length ? 'Essaie un autre mot-clé ou ajuste les filtres.' : 'Ajoute une première offre pour la rendre visible ici.',state.offers.length?'<button type="button" class="btn btn-outline" data-action="clear-offer-filters">Réinitialiser les filtres</button>':'<button type="button" class="btn btn-primary" data-action="new-offer">'+icon('plus')+' Ajouter une offre</button>')}</div>`;
    return `<div class="surface-card table-card"><table class="data-table"><thead><tr><th>Offre de stage</th><th>Entreprise</th><th>Type</th><th>Statut</th><th style="text-align:right">Actions</th></tr></thead><tbody>${entries.map(o=>`<tr><td><div class="table-main"><span class="table-avatar">${icon('briefcase')}</span><div><strong>${escapeHtml(o.titre)}</strong><small>Réf. OFF-${String(o.id).padStart(3,'0')}</small></div></div></td><td><strong style="color:#56637c;font-weight:650">${escapeHtml(companyName(o.entreprise_id))}</strong></td><td>${typePill(o.type)}</td><td>${statusPill(o.statut)}</td><td><div class="action-group"><button class="action-button" data-action="view-offer" data-id="${o.id}" title="Consulter l'offre" aria-label="Consulter ${escapeAttr(o.titre)}">${icon('eye')}</button><button class="action-button" data-action="edit-offer" data-id="${o.id}" title="Modifier l'offre" aria-label="Modifier ${escapeAttr(o.titre)}">${icon('edit')}</button><button class="action-button is-danger" data-action="delete-offer" data-id="${o.id}" title="Supprimer l'offre" aria-label="Supprimer ${escapeAttr(o.titre)}">${icon('trash')}</button></div></td></tr>`).join('')}</tbody></table><div class="table-footer"><span><b>${entries.length}</b> ${entries.length > 1 ? 'offres affichées' : 'offre affichée'} · ${state.offers.length} au total</span><span>CampusConnect · Gestion des offres</span></div></div>`;
  }
  function renderInlineEmpty(label) { return `<p class="text-muted">${escapeHtml(label)}</p>`; }
  function emptyState(ic,title,desc,action='') { return `<div class="empty-state"><span class="big-icon">${icon(ic)}</span><h3>${escapeHtml(title)}</h3><p>${escapeHtml(desc)}</p>${action}</div>`; }

  function renderCompanies() {
    return `<section class="page-heading"><div class="heading-left"><p class="eyebrow">NOTRE RÉSEAU</p><h1 class="h1">Entreprises partenaires</h1><p class="subtitle">Retrouvez toutes les entreprises qui participent à l'avenir de nos étudiants.</p></div><div class="heading-actions"><button class="btn btn-primary" data-action="new-company">${icon('plus')} Ajouter une entreprise</button></div></section>
      <div class="toolbar"><div class="toolbar-left"><label class="searchbox"><span class="hidden">Rechercher une entreprise</span>${icon('search')}<input id="companySearch" type="search" autocomplete="off" placeholder="Rechercher une entreprise, une ville, un secteur..." value="${escapeAttr(state.companyQuery)}"/></label></div><div class="toolbar-right"><span class="text-muted" id="companyCount" style="font-size:13px;font-weight:700">${formatCount(state.companies.length,'entreprise','entreprises')}</span></div></div>
      <section id="companyResults">${companiesResults()}</section>`;
  }
  function filteredCompanies() {
    const q = state.companyQuery.trim().toLocaleLowerCase('fr');
    return [...state.companies].sort((a,b)=>a.nom.localeCompare(b.nom,'fr')).filter(c=>`${c.nom} ${c.ville||''} ${c.secteur||''}`.toLocaleLowerCase('fr').includes(q));
  }
  function companiesResults() {
    const entries = filteredCompanies();
    if (!entries.length) return `<div class="surface-card">${emptyState('building',state.companies.length ? 'Aucune entreprise trouvée' : 'Pas encore d’entreprise',state.companies.length ? 'Essaie une autre recherche.' : 'Ajoute une entreprise partenaire pour commencer.',state.companies.length ? '<button class="btn btn-outline" data-action="clear-company-search">Effacer la recherche</button>' : '<button class="btn btn-primary" data-action="new-company">'+icon('plus')+' Ajouter une entreprise</button>')}</div>`;
    return `<div class="company-grid">${entries.map((c,index) => {
      const n = state.offers.filter(o=>Number(o.entreprise_id)===Number(c.id)).length;
      return `<article class="surface-card company-card"><div class="company-card-head"><span class="company-avatar ${['','violet','green','orange'][index%4]}">${icon('building')}</span><div><h3>${escapeHtml(c.nom)}</h3><p>${escapeHtml(c.secteur||'Secteur non renseigné')}</p></div></div><div class="company-card-meta"><span class="flex-center" style="gap:5px">${icon('location')} ${escapeHtml(c.ville||'Ville inconnue')}</span>${c.site_web ? `<a href="${escapeAttr(safeUrl(c.site_web))}" target="_blank" rel="noopener noreferrer" title="Site web" class="flex-center" style="gap:4px">${icon('globe')} Site web ${icon('external','icon-xs')}</a>` : ''}</div><div class="company-card-footer"><strong>${formatCount(n,'offre associée','offres associées')}</strong><div class="action-group"><button class="action-button" data-action="view-company" data-id="${c.id}" title="Voir les détails" aria-label="Voir ${escapeAttr(c.nom)}">${icon('eye')}</button><button class="action-button" data-action="edit-company" data-id="${c.id}" title="Modifier" aria-label="Modifier ${escapeAttr(c.nom)}">${icon('edit')}</button><button class="action-button is-danger" data-action="delete-company" data-id="${c.id}" title="Supprimer" aria-label="Supprimer ${escapeAttr(c.nom)}">${icon('trash')}</button></div></div></article>`;
    }).join('')}</div>`;
  }
  function safeUrl(url) { try { const u = new URL(url); return ['http:','https:'].includes(u.protocol) ? u.href : '#'; } catch { return '#'; } }

  function renderOfferForm() {
    const o = state.editingId !== null ? state.offers.find(x=>Number(x.id)===Number(state.editingId)) : null;
    const editing = Boolean(o);
    return `<button type="button" class="back-link" data-nav="offers">${icon('arrow-left','icon-sm')} Retour aux offres</button>
      <div class="form-intro"><span class="form-hero-icon">${icon('briefcase')}</span><div><h1 class="form-title">${editing ? 'Modifier une offre de stage' : 'Créer une offre de stage'}</h1><p class="form-subtitle">${editing ? 'Mettez à jour les informations de cette opportunité.' : 'Ajoutez une nouvelle offre et associez-la à une entreprise partenaire.'}</p></div></div>
      <form id="offerForm" class="surface-card form-card" novalidate><div class="form-section-heading"><h2>Informations de l’offre</h2><p>Les champs marqués d’un astérisque sont obligatoires.</p></div><div class="form-grid">
        ${field('titre','Titre de l’offre','text',o?.titre||'','Ex. : Développeur Web Frontend',true)}
        <div class="form-field"><label for="offre_entreprise">Entreprise <span class="required-star">*</span></label><select class="form-control" id="offre_entreprise" name="entreprise_id" required><option value="">Sélectionner une entreprise...</option>${state.companies.map(c=>`<option value="${c.id}" ${Number(o?.entreprise_id)===Number(c.id)?'selected':''}>${escapeHtml(c.nom)}</option>`).join('')}</select><span class="field-error" data-error="entreprise_id"></span></div>
        <div class="form-field"><label for="offre_type">Type <span class="required-star">*</span></label><select class="form-control" id="offre_type" name="type" required><option value="">Sélectionner un type...</option>${['Stage','Alternance'].map(v=>`<option value="${v}" ${o?.type===v?'selected':''}>${v}</option>`).join('')}</select><span class="field-error" data-error="type"></span></div>
        <div class="form-field"><label for="offre_statut">Statut <span class="required-star">*</span></label><select class="form-control" id="offre_statut" name="statut" required><option value="">Sélectionner un statut...</option>${[['ouverte','Ouverte'],['clôturée','Clôturée']].map(([value,label])=>`<option value="${value}" ${o?.statut===value?'selected':''}>${label}</option>`).join('')}</select><span class="field-error" data-error="statut"></span></div>
        <div class="form-field full"><label for="offre_description">Description</label><textarea class="form-control" id="offre_description" name="description" placeholder="Décrivez la mission, les compétences recherchées, la durée...">${escapeHtml(o?.description||'')}</textarea><span class="field-error" data-error="description"></span><p class="hint">Présentez les missions principales pour aider les étudiants à se projeter.</p></div>
      </div><div class="form-bottom"><span class="form-bottom-note">${icon('info','icon-sm')} Vos données seront ${USE_API ? 'enregistrées dans MySQL' : 'sauvegardées dans ce navigateur'}.</span><button type="button" class="btn btn-outline" data-nav="offers">${icon('x')} Annuler</button><button type="submit" class="btn btn-primary" ${state.busy?'disabled':''}>${icon(editing?'check':'plus')} ${editing ? 'Enregistrer les modifications' : 'Créer l’offre'}</button></div></form>`;
  }
  function field(name,label,type,value,placeholder,required) { return `<div class="form-field"><label for="offre_${name}">${escapeHtml(label)}${required ? ' <span class="required-star">*</span>' : ''}</label><input id="offre_${name}" name="${name}" type="${type}" class="form-control" value="${escapeAttr(value)}" placeholder="${escapeAttr(placeholder)}" ${required?'required':''} maxlength="150"/><span class="field-error" data-error="${name}"></span></div>`; }
  function renderCompanyForm() {
    const c = state.editingId !== null ? getCompany(state.editingId) : null;
    const editing = Boolean(c);
    return `<button type="button" class="back-link" data-nav="companies">${icon('arrow-left','icon-sm')} Retour aux entreprises</button>
      <div class="form-intro"><span class="form-hero-icon">${icon('building')}</span><div><h1 class="form-title">${editing ? 'Modifier une entreprise' : 'Ajouter une entreprise'}</h1><p class="form-subtitle">${editing ? 'Actualisez les coordonnées et le secteur de ce partenaire.' : 'Référencez un nouveau partenaire dans CampusConnect.'}</p></div></div>
      <form id="companyForm" class="surface-card form-card" novalidate><div class="form-section-heading"><h2>Informations de l’entreprise</h2><p>Le nom est obligatoire ; les autres champs peuvent être complétés plus tard.</p></div><div class="form-grid">
        ${companyField('nom','Nom de l’entreprise',c?.nom||'','Ex. : NordTech',true)}
        ${companyField('secteur','Secteur d’activité',c?.secteur||'','Ex. : Développement web',false)}
        ${companyField('ville','Ville',c?.ville||'','Ex. : Lille',false)}
        <div class="form-field"><label for="company_site_web">Site web</label><input class="form-control" id="company_site_web" name="site_web" type="url" placeholder="https://exemple.fr" value="${escapeAttr(c?.site_web||'')}"/><span class="field-error" data-error="site_web"></span></div>
      </div><div class="form-bottom"><span class="form-bottom-note">${icon('info','icon-sm')} Seul le nom de l’entreprise est indispensable.</span><button type="button" class="btn btn-outline" data-nav="companies">${icon('x')} Annuler</button><button type="submit" class="btn btn-primary">${icon(editing?'check':'plus')} ${editing ? 'Enregistrer' : 'Ajouter l’entreprise'}</button></div></form>`;
  }
  function companyField(name,label,value,placeholder,required) { return `<div class="form-field"><label for="company_${name}">${escapeHtml(label)} ${required?'<span class="required-star">*</span>':''}</label><input class="form-control" id="company_${name}" name="${name}" type="text" placeholder="${escapeAttr(placeholder)}" value="${escapeAttr(value)}" maxlength="150" ${required?'required':''}/><span class="field-error" data-error="${name}"></span></div>`; }
  function renderAbout() { return `<div class="page-heading"><div><p class="eyebrow">LE PROJET</p><h1 class="h1">À propos de CampusConnect</h1><p class="subtitle">Un mini-CRM conçu dans le cadre du projet transversal EPSI Lille B1.</p></div></div><div class="about-grid"><article class="surface-card about-card"><h2 class="h2">Centraliser. Simplifier. Connecter.</h2><p>CampusConnect permet au service relations entreprises de centraliser ses entreprises partenaires et les offres de stage, tout en proposant une consultation claire pour les étudiants.</p><p>Ce prototype couvre les opérations CRUD (création, consultation, modification et suppression), la liaison entre entreprises et offres, ainsi que les validations des champs obligatoires.</p><div class="about-step"><span>01</span><strong>Ajouter des entreprises partenaires</strong></div><div class="about-step"><span>02</span><strong>Créer et publier des offres associées</strong></div><div class="about-step"><span>03</span><strong>Retrouver et actualiser les informations</strong></div><div style="margin-top:27px"><button class="btn btn-primary" data-nav="offers">${icon('briefcase')} Explorer les offres</button></div></article><article class="surface-card about-card"><h2 class="h2">À savoir</h2><p>Cette interface peut fonctionner dans deux modes :</p><ul><li><strong>Démo locale :</strong> les données sont sauvegardées dans ce navigateur.</li><li><strong>API MySQL :</strong> lancement via MAMP, avec <code>?backend=api</code> dans l’URL, après installation de la base.</li><li><strong>Rôles :</strong> les permissions sont définies au cahier des charges, mais il n’y a pas d’authentification dans ce MVP.</li></ul><p>Les données fournies sont fictives. Les URL en example.com servent uniquement d’exemples.</p><button class="btn btn-outline btn-sm" data-action="reset-demo" ${USE_API?'disabled title="Disponible uniquement en mode démo"':''}>${icon('refresh')} Réinitialiser les données de démo</button></article></div>`; }

  // Modals
  function showModal(content) { modalRoot.innerHTML = `<div class="modal-backdrop" data-dismiss="true"><section class="modal" role="dialog" aria-modal="true" aria-label="Détails">${content}</section></div>`; modalRoot.querySelector('.modal')?.focus(); }
  function closeModal() { modalRoot.innerHTML = ''; }
  function viewOffer(id) {
    const o = state.offers.find(x=>Number(x.id)===Number(id)); if (!o) return;
    showModal(`<header class="modal-header"><div><p class="eyebrow">FICHE OPPORTUNITÉ</p><h2>${escapeHtml(o.titre)}</h2><p>${escapeHtml(companyName(o.entreprise_id))}</p></div><button class="icon-button" data-action="close-modal" aria-label="Fermer">${icon('x')}</button></header><dl class="modal-detail"><div><dt>Entreprise</dt><dd>${escapeHtml(companyName(o.entreprise_id))}</dd></div><div><dt>Type d’offre</dt><dd>${typePill(o.type)}</dd></div><div><dt>Statut</dt><dd>${statusPill(o.statut)}</dd></div><div><dt>Référence</dt><dd>OFF-${String(o.id).padStart(3,'0')}</dd></div></dl><div class="modal-description"><h3 class="h3">Description</h3><p>${escapeHtml(o.description||'Aucune description renseignée.')}</p></div><div class="modal-actions"><button class="btn btn-outline" data-action="close-modal">Fermer</button><button class="btn btn-primary" data-action="edit-offer" data-id="${o.id}">${icon('edit')} Modifier</button></div>`);
  }
  function viewCompany(id) {
    const c = getCompany(id); if(!c) return;
    const n = state.offers.filter(o=>Number(o.entreprise_id)===Number(id)).length;
    showModal(`<header class="modal-header"><div><p class="eyebrow">FICHE PARTENAIRE</p><h2>${escapeHtml(c.nom)}</h2><p>${escapeHtml(c.secteur||'Entreprise partenaire')}</p></div><button class="icon-button" data-action="close-modal" aria-label="Fermer">${icon('x')}</button></header><dl class="modal-detail"><div><dt>Ville</dt><dd>${escapeHtml(c.ville||'Non renseignée')}</dd></div><div><dt>Offres associées</dt><dd>${n}</dd></div><div><dt>Secteur</dt><dd>${escapeHtml(c.secteur||'Non renseigné')}</dd></div><div><dt>Site web</dt><dd>${c.site_web?`<a href="${escapeAttr(safeUrl(c.site_web))}" target="_blank" rel="noopener noreferrer" class="text-blue">Visiter ${icon('external','icon-xs')}</a>`:'Non renseigné'}</dd></div></dl><div class="modal-actions"><button class="btn btn-outline" data-action="close-modal">Fermer</button><button class="btn btn-primary" data-action="edit-company" data-id="${id}">${icon('edit')} Modifier</button></div>`);
  }
  function confirmDelete(resource,id) {
    const thing = resource==='offres' ? state.offers.find(x=>Number(x.id)===Number(id)) : getCompany(id);
    if(!thing) return;
    const label = resource==='offres' ? thing.titre : thing.nom;
    const n=resource==='entreprises'?state.offers.filter(o=>Number(o.entreprise_id)===Number(id)).length:0;
    showModal(`<div class="modal-danger-icon">${icon('trash')}</div><div class="modal-header"><div><h2>Supprimer ${resource==='offres'?'cette offre':'cette entreprise'} ?</h2><p>Tu es sur le point de supprimer « ${escapeHtml(label)} ». Cette opération est définitive.</p>${n?`<p style="color:#b45360">Cette entreprise possède ${formatCount(n,'offre associée','offres associées')} : supprime-les d’abord.</p>`:''}</div><button class="icon-button" data-action="close-modal" aria-label="Fermer">${icon('x')}</button></div><div class="modal-actions"><button class="btn btn-outline" data-action="close-modal">Annuler</button><button class="btn btn-danger" data-action="confirm-delete" data-kind="${resource}" data-id="${id}" ${n?'disabled':''}>${icon('trash')} Supprimer</button></div>`);
  }
  function toast(title,message='',error=false) {
    const el = document.createElement('div'); el.className='toast';
    el.innerHTML = `<span class="toast-icon ${error?'error':''}">${icon(error?'alert':'check')}</span><div><strong>${escapeHtml(title)}</strong>${message?`<p>${escapeHtml(message)}</p>`:''}</div><button type="button" aria-label="Fermer la notification">${icon('x','icon-xs')}</button>`;
    el.querySelector('button').addEventListener('click',()=>el.remove()); toastRegion.append(el); setTimeout(()=>el.remove(),4800);
  }
  function clearFormErrors(form) { form.querySelectorAll('.invalid').forEach(el=>el.classList.remove('invalid')); form.querySelectorAll('.field-error').forEach(el=>el.textContent=''); }
  function invalid(form,name,message) { form.elements[name]?.classList.add('invalid'); const slot=form.querySelector(`[data-error="${name}"]`); if(slot) slot.textContent=message; }
  function formValues(form) { return Object.fromEntries(new FormData(form).entries()); }

  async function submitOffer(form) {
    clearFormErrors(form);
    const v=formValues(form); let ok=true;
    if(!v.titre.trim()) { invalid(form,'titre','Saisissez un titre.'); ok=false; }
    if(!v.entreprise_id || !getCompany(Number(v.entreprise_id))) { invalid(form,'entreprise_id','Sélectionnez une entreprise existante.'); ok=false; }
    if(!['Stage','Alternance'].includes(v.type)) { invalid(form,'type','Sélectionnez un type.'); ok=false; }
    if(!['ouverte','clôturée'].includes(v.statut)) { invalid(form,'statut','Sélectionnez un statut.'); ok=false; }
    if(!ok) { toast('Formulaire incomplet','Vérifie les champs signalés.',true); form.querySelector('.invalid')?.focus(); return; }
    const payload={titre:v.titre.trim(),entreprise_id:Number(v.entreprise_id),type:v.type,statut:v.statut,description:v.description.trim()};
    const editing=state.editingId!==null;
    try { await (editing?adapter.update('offres',state.editingId,payload):adapter.create('offres',payload)); await refresh(); navigate('offers'); toast(editing?'Offre mise à jour':'Offre créée','Les informations sont maintenant visibles dans la liste.'); }
    catch(e){toast('Enregistrement impossible',e.message,true);}
  }
  async function submitCompany(form) {
    clearFormErrors(form);
    const v=formValues(form); let ok=true;
    if(!v.nom.trim()) { invalid(form,'nom','Le nom de l’entreprise est obligatoire.'); ok=false; }
    if(v.site_web.trim() && safeUrl(v.site_web.trim())==='#') { invalid(form,'site_web','Saisissez une URL complète avec https://'); ok=false; }
    if(!ok) { toast('Formulaire incomplet','Vérifie les champs signalés.',true); form.querySelector('.invalid')?.focus(); return; }
    const payload={nom:v.nom.trim(),secteur:v.secteur.trim(),ville:v.ville.trim(),site_web:v.site_web.trim()};
    const editing=state.editingId!==null;
    try { await (editing?adapter.update('entreprises',state.editingId,payload):adapter.create('entreprises',payload)); await refresh(); navigate('companies'); toast(editing?'Entreprise mise à jour':'Entreprise ajoutée','Le partenaire est maintenant référencé.'); }
    catch(e){toast('Enregistrement impossible',e.message,true);}
  }

  document.addEventListener('click', async event => {
    if (event.target.closest('.modal-backdrop') && event.target.dataset.dismiss === 'true') { closeModal(); return; }
    const nav=event.target.closest('[data-nav]');
    if(nav) { event.preventDefault(); closeModal(); navigate(nav.dataset.nav); return; }
    const el=event.target.closest('[data-action]'); if(!el)return;
    const id=el.dataset.id; const action=el.dataset.action;
    if(action==='new-offer')navigate('offerForm');
    if(action==='new-company')navigate('companyForm');
    if(action==='edit-offer'){ closeModal(); navigate('offerForm',{editId:Number(id)}); }
    if(action==='edit-company'){ closeModal(); navigate('companyForm',{editId:Number(id)}); }
    if(action==='view-offer')viewOffer(Number(id));
    if(action==='view-company')viewCompany(Number(id));
    if(action==='delete-offer')confirmDelete('offres',Number(id));
    if(action==='delete-company')confirmDelete('entreprises',Number(id));
    if(action==='close-modal')closeModal();
    if(action==='refresh') { state.error=null; state.ready=false; render(); await refresh(); }
    if(action==='clear-offer-filters'){state.offerQuery='';state.offerStatus='all';state.offerType='all';render();}
    if(action==='clear-company-search'){state.companyQuery='';render();}
    if(action==='reset-demo' && !USE_API){if(confirm('Réinitialiser toutes les données de démonstration dans ce navigateur ?')){localStorage.removeItem(DEMO_KEY);await refresh();toast('Données réinitialisées','Les exemples ont été restaurés.');}}
    if(action==='confirm-delete'){
      el.disabled=true;
      try{await adapter.remove(el.dataset.kind,Number(id));closeModal();await refresh();toast('Suppression effectuée','La liste a été actualisée.');}
      catch(e){el.disabled=false;toast('Suppression impossible',e.message,true);}
    }
  });
  document.addEventListener('submit', event => {
    if (event.target.id==='offerForm') {event.preventDefault();submitOffer(event.target);}
    if (event.target.id==='companyForm') {event.preventDefault();submitCompany(event.target);}
  });
  document.addEventListener('input', event => {
    if(event.target.id==='offersSearch'){state.offerQuery=event.target.value;const output=document.querySelector('#offersResults'); if(output)output.innerHTML=offersResults();}
    if(event.target.id==='companySearch'){state.companyQuery=event.target.value;const output=document.querySelector('#companyResults'); if(output)output.innerHTML=companiesResults(); const count=document.querySelector('#companyCount'); if(count)count.textContent=formatCount(filteredCompanies().length,'entreprise','entreprises');}
    if(event.target.matches('.form-control')) {event.target.classList.remove('invalid'); const slot=event.target.form?.querySelector(`[data-error="${event.target.name}"]`); if(slot)slot.textContent='';}
  });
  document.addEventListener('change', event => {
    if(event.target.id==='offersStatus'){state.offerStatus=event.target.value;document.querySelector('#offersResults').innerHTML=offersResults();}
    if(event.target.id==='offersType'){state.offerType=event.target.value;document.querySelector('#offersResults').innerHTML=offersResults();}
  });
  document.querySelector('#menuToggle').addEventListener('click',()=>{
    const nav=document.querySelector('#mobileNav'); nav.hidden=!nav.hidden;
    document.querySelector('#menuToggle').setAttribute('aria-expanded',String(!nav.hidden));
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')closeModal();});
  window.addEventListener('hashchange',()=>{
    const next=routes[location.hash.slice(1)];
    if(next && next!==state.view) navigate(next);
  });
  state.view = routes[location.hash.slice(1)] || 'dashboard';
  // Diagnostics légers, utiles pour les tests locaux ; pas de données sensibles ici.
  window.CampusConnectDemo={ reset(){if(USE_API)return false;localStorage.removeItem(DEMO_KEY);refresh();return true;}, getMode:()=>USE_API?'api':'demo' };
  refresh();
})();