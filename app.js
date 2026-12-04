'use strict';
/* Treino & Dieta — PWA sem servidor. Tudo fica no localStorage do aparelho. */

// ---------- Estado ----------
const CHAVE = 'td-v1';
const PADRAO = () => ({
  perfil: { nome: '', sexo: 'm', idade: 30, peso: 75, altura: 175, atividade: 1.55, objetivo: 'manter', metaKcal: null, proteinaGkg: 1.8, gorduraPct: 25, metaSemana: 3, usarRir: false },
  exerciciosExtra: [],
  fichas: [],
  sessoes: [],
  sessaoAtiva: null,
  alimentos: [],
  dias: {},
  pesos: [],          // [{ data: 'AAAA-MM-DD', kg }]
  ultimoBackup: null  // data/hora da última cópia
});
let S = carregar();

// Mescla com o padrão para que dados antigos ganhem os campos novos sem perder nada.
function mesclar(dados) {
  const p = PADRAO();
  return Object.assign(p, dados || {}, { perfil: Object.assign(p.perfil, (dados && dados.perfil) || {}) });
}
function carregar() {
  try { return mesclar(JSON.parse(localStorage.getItem(CHAVE))); }
  catch { return PADRAO(); }
}
function salvar() { localStorage.setItem(CHAVE, JSON.stringify(S)); }

// ---------- Utilidades ----------
const $ = (sel, el = document) => el.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const num = (v, d = 0) => { const n = parseFloat(String(v).replace(',', '.')); return isFinite(n) ? n : d; };
const fmt = (n, casas = 0) => (Math.round(n * 10 ** casas) / 10 ** casas).toLocaleString('pt-BR');
const dataISO = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const somaDias = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return dataISO(d); };
const nomeDia = iso => {
  if (iso === dataISO()) return 'Hoje';
  if (iso === somaDias(dataISO(), -1)) return 'Ontem';
  return new Date(iso + 'T12:00').toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' });
};
const mmss = s => { s = Math.max(0, Math.round(s)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const todosEx = () => [...window.EXERCICIOS, ...S.exerciciosExtra];
const exPorId = id => todosEx().find(e => e.id === id) || { id, nome: 'Exercício removido', en: '', grupo: '—', equip: '' };

function aviso(msg) {
  const el = $('#aviso'); el.textContent = msg; el.classList.add('ver');
  clearTimeout(aviso.t); aviso.t = setTimeout(() => el.classList.remove('ver'), 1800);
}

// ---------- Metas de dieta ----------
const ATIVIDADES = [[1.2, 'Sedentário'], [1.375, 'Leve (1–3x/semana)'], [1.55, 'Moderado (3–5x/semana)'], [1.725, 'Intenso (6–7x/semana)'], [1.9, 'Muito intenso']];
const OBJETIVOS = { perder: ['Perder gordura', 0.8], manter: ['Manter peso', 1], ganhar: ['Ganhar massa', 1.1] };

function metas() {
  const p = S.perfil;
  // Fórmula de Mifflin-St Jeor para o gasto em repouso.
  const tmb = 10 * p.peso + 6.25 * p.altura - 5 * p.idade + (p.sexo === 'f' ? -161 : 5);
  const gasto = tmb * p.atividade;
  // Perder gordura: déficit de 20%, limitado a 500 kcal/dia (Murphy et al. 2021: déficits maiores tiram mais massa magra).
  const alvo = p.objetivo === 'perder' ? gasto - Math.min(500, gasto * 0.2) : gasto * OBJETIVOS[p.objetivo][1];
  const calculada = Math.round(alvo / 10) * 10;
  const kcal = p.metaKcal || calculada;
  const prot = Math.round(p.proteinaGkg * p.peso);
  const gord = Math.round(kcal * p.gorduraPct / 100 / 9);
  const carb = Math.max(0, Math.round((kcal - prot * 4 - gord * 9) / 4));
  return { tmb: Math.round(tmb), calculada, kcal, prot, gord, carb, agua: Math.round(p.peso * 35 / 50) * 50 };
}

// ---------- Dia (dieta + água) ----------
const REFEICOES = [['cafe', 'Café da manhã'], ['almoco', 'Almoço'], ['lanche', 'Lanche'], ['jantar', 'Jantar'], ['ceia', 'Ceia']];
function dia(iso) {
  if (!S.dias[iso]) S.dias[iso] = { refeicoes: {}, aguaMl: 0 };
  return S.dias[iso];
}
function totaisDia(iso) {
  const d = S.dias[iso]; const t = { kcal: 0, p: 0, c: 0, g: 0 };
  if (!d) return t;
  for (const lista of Object.values(d.refeicoes)) for (const it of lista) {
    const a = S.alimentos.find(x => x.id === it.alimentoId); if (!a) continue;
    t.kcal += a.kcal * it.qtd; t.p += a.p * it.qtd; t.c += a.c * it.qtd; t.g += a.g * it.qtd;
  }
  return t;
}

// ---------- Rotas ----------
let rota = { aba: 'inicio', arg: null };
let diaVisto = dataISO();

function ir(hash) { if (location.hash === '#' + hash) render(); else location.hash = hash; }
window.addEventListener('hashchange', lerRota);
function lerRota() {
  const [aba, arg] = (location.hash.slice(1) || 'inicio').split('/');
  if (aba === 'importar') return importarDoLink(arg);
  rota = { aba, arg: arg ? decodeURIComponent(arg) : null };
  render();
}

// ---------- Fichas pessoais por link ----------
// O link traz as fichas depois do "#", parte que o navegador nunca envia ao servidor.
// Assim, o treino de uma pessoa fica só no celular dela, e o app público continua genérico.
let pacotePendente = null;
const paraB64url = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const deB64url = t => Uint8Array.from(atob(t.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
// Formato curto (v2): JSON compacto comprimido com deflate, prefixo "z".
async function codificarFichas(titulo, fichas) {
  const notas = [...new Set(fichas.map(f => f.nota || ''))];
  const nota = notas.length === 1 ? notas[0] : '';
  const compacto = { t: titulo, n: nota, f: fichas.map(f => {
    const linha = [f.nome, f.itens.map(i => { const x = [i.exId, i.series, i.repMin, i.repMax, i.descanso]; if (i.obs) x.push(i.obs); return x; })];
    if ((f.nota || '') !== nota) linha.push(f.nota || '');
    return linha;
  }) };
  const fluxo = new Blob([JSON.stringify(compacto)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return 'z' + paraB64url(new Uint8Array(await new Response(fluxo).arrayBuffer()));
}
async function decodificarFichas(cod) {
  // Tolerante: ignora espaços, quebras de linha e o que vier antes de "#importar/".
  cod = decodeURIComponent(String(cod || '')).split('#importar/').pop().replace(/[^A-Za-z0-9\-_]/g, '');
  if (cod[0] === 'z') {
    const fluxo = new Blob([deB64url(cod.slice(1))]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    const c = JSON.parse(await new Response(fluxo).text());
    return { titulo: c.t, fichas: c.f.map(([nome, itens, nota]) => ({ nome, nota: nota ?? c.n,
      itens: itens.map(([exId, series, repMin, repMax, descanso, obs]) => ({ exId, series, repMin, repMax, descanso, obs: obs || '' })) })) };
  }
  return JSON.parse(new TextDecoder().decode(deB64url(cod))); // formato antigo (v1)
}
async function importarDoLink(cod) {
  history.replaceState(null, '', location.pathname + '#treinos'); // tira os dados da barra de endereço
  rota = { aba: 'treinos', arg: null }; render();
  try {
    const p = await decodificarFichas(cod);
    if (!p || !Array.isArray(p.fichas) || !p.fichas.length) throw new Error('vazio');
    const ids = new Set(todosEx().map(e => e.id));
    p.fichas = p.fichas.map(f => ({
      nome: String(f.nome || 'Ficha').slice(0, 60), nota: String(f.nota || '').slice(0, 600),
      itens: (f.itens || []).filter(it => ids.has(it.exId)).map(it => ({
        exId: it.exId, series: Math.max(1, +it.series || 3), repMin: +it.repMin || 8, repMax: +it.repMax || 12,
        descanso: Math.max(0, +it.descanso || 0), obs: String(it.obs || '').slice(0, 200)
      }))
    })).filter(f => f.itens.length);
    pacotePendente = p;
    const repetidas = p.fichas.filter(f => S.fichas.some(x => x.nome === f.nome)).length;
    abrirModal(`<div class="linha"><h2>Adicionar fichas</h2><button class="icone-btn" data-acao="fechar" aria-label="Fechar">×</button></div>
      ${p.titulo ? `<p><b>${esc(p.titulo)}</b></p>` : ''}
      ${p.fichas.map(f => `<div class="item"><div class="corpo"><div class="titulo">${esc(f.nome)}</div><div class="suave pequeno">${f.itens.length} exercícios</div></div></div>`).join('')}
      <p class="suave pequeno">${repetidas ? 'Fichas com o mesmo nome serão atualizadas; o histórico de treinos continua salvo. ' : ''}As fichas ficam salvas só neste aparelho.</p>
      <div class="acoes"><button class="btn primario" data-acao="importar-ok">Adicionar ao meu app</button><button class="btn" data-acao="fechar">Cancelar</button></div>`);
  } catch { aviso('Link de fichas incompleto. Peça para enviar de novo pelo botão "Enviar fichas".'); }
}
// Enviar fichas para outra pessoa: gera o link curto e abre o "compartilhar" do celular.
let envioSel = new Set();
function modalEnviar() {
  abrirModal(`<div class="linha"><h2>Enviar fichas</h2><button class="icone-btn" data-acao="fechar" aria-label="Fechar">×</button></div>
    <p class="suave pequeno" style="margin:0 0 8px">Escolha as fichas. A pessoa abre o link no celular dela e as fichas entram só no app dela. O histórico de treinos não vai junto.</p>
    ${S.fichas.filter(f => f.itens.length).map(f => `<label class="item" style="cursor:pointer"><input type="checkbox" data-campo="envio" data-id="${f.id}" ${envioSel.has(f.id) ? 'checked' : ''} style="width:20px;height:20px">
      <div class="corpo"><div class="titulo">${esc(f.nome)}</div><div class="suave pequeno">${f.itens.length} exercícios</div></div></label>`).join('') || '<p class="vazio">Nenhuma ficha com exercícios.</p>'}
    <div class="acoes"><button class="btn primario" data-acao="enviar-ok">Enviar</button></div>
    <details class="dicas" style="margin-top:12px"><summary>Recebi um link e não abriu</summary>
      <div style="padding:0 12px 12px"><p class="suave pequeno" style="margin:0 0 6px">Cole aqui o link inteiro que você recebeu:</p>
      <textarea data-campo="colar-link" rows="3" style="width:100%;border-radius:12px;border:1px solid var(--linha);background:var(--cartao2);padding:8px"></textarea>
      <button class="btn mini" data-acao="colar-ok" style="margin-top:6px">Adicionar fichas</button></div></details>`);
}
async function enviarFichas() {
  const fichas = S.fichas.filter(f => envioSel.has(f.id));
  if (!fichas.length) return aviso('Escolha pelo menos uma ficha');
  const link = location.origin + location.pathname + '#importar/' + await codificarFichas('Treino enviado por ' + (S.perfil.nome || 'um amigo'), fichas);
  const texto = 'Seu treino no app Treino & Dieta. Abra este link no Chrome do celular e toque em "Adicionar ao meu app":';
  try {
    if (navigator.share) { await navigator.share({ title: 'Treino', text: texto, url: link }); fecharModal(); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(texto + '\n' + link); fecharModal(); aviso('Link copiado. Cole no WhatsApp.'); }
  catch { prompt('Copie o link:', link); }
}

const TELAS = {};
function render() {
  const fn = TELAS[rota.aba] || TELAS.inicio;
  $('#tela').innerHTML = fn(rota.arg);
  $('#topo-acao').innerHTML = '';
  const abaNav = { ficha: 'treinos', exec: 'treinos' }[rota.aba] || rota.aba;
  document.querySelectorAll('.abas button').forEach(b => {
    if (b.dataset.aba === abaNav) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  if (S.sessaoAtiva && rota.aba !== 'exec') $('#topo-acao').innerHTML = `<button class="btn mini primario" data-acao="ir" data-para="exec">Treino em andamento</button>`;
  window.scrollTo(0, 0);
  atualizarRelogios();
  if (rota.aba === 'exec') { manterTelaAcesa(); $('.chip-ex.atual')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }
}

// ---------- Componentes ----------
function anel(valor, meta, cor = 'var(--neon)') {
  const r = 52, c = 2 * Math.PI * r, frac = meta ? Math.min(valor / meta, 1) : 0;
  const passou = meta && valor > meta;
  return `<div class="anel"><svg width="120" height="120" viewBox="0 0 120 120">
    <circle cx="60" cy="60" r="${r}" fill="none" stroke="var(--cartao2)" stroke-width="10"/>
    <circle cx="60" cy="60" r="${r}" fill="none" stroke="${passou ? 'var(--erro)' : cor}" stroke-width="10" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - frac)}"/></svg>
    <div class="meio"><b>${fmt(valor)}</b><span class="suave pequeno">de ${fmt(meta)} kcal</span></div></div>`;
}
function barraMacro(nome, valor, meta, cls) {
  const pct = meta ? Math.min(valor / meta * 100, 100) : 0;
  return `<div class="macro"><div class="linha"><span>${nome}</span><span class="suave">${fmt(valor)} / ${fmt(meta)} g</span></div>
    <div class="barra ${cls} ${valor > meta * 1.05 ? 'passou' : ''}"><i style="width:${pct}%"></i></div></div>`;
}
function cartaoAgua(iso, m) {
  const ml = dia(iso).aguaMl, copos = Math.ceil(m.agua / 250), cheios = Math.floor(ml / 250);
  return `<section class="cartao">
    <div class="linha"><h2>Hidratação</h2><span class="suave">${fmt(ml / 1000, 2)} / ${fmt(m.agua / 1000, 2)} L</span></div>
    <div class="agua-copos" aria-hidden="true">${Array.from({ length: copos }, (_, i) => `<span class="copo ${i < cheios ? 'cheio' : ''}"></span>`).join('')}</div>
    <div class="barra azul"><i style="width:${Math.min(ml / m.agua * 100, 100)}%"></i></div>
    <div class="acoes"><button class="btn mini" data-acao="agua" data-ml="-250" data-dia="${iso}">− 250 ml</button>
      <button class="btn mini primario" data-acao="agua" data-ml="250" data-dia="${iso}">+ 250 ml</button>
      <button class="btn mini" data-acao="agua" data-ml="500" data-dia="${iso}">+ 500 ml</button></div>
  </section>`;
}
// Imagem do exercício: as duas fotos (início e fim) se alternam e simulam o movimento.
const imgUrl = (e, n) => window.IMG_BASE + e.img + '/' + n + '.jpg';
function figura(e) {
  const reserva = `<div><b>${esc(e.grupo.slice(0, 1))}</b>${esc(e.grupo)} · ${esc(e.equip)}</div>`;
  if (!e.img) return `<div class="figura">${reserva}</div>`;
  return `<div class="figura com-img" role="img" aria-label="Execução: ${esc(e.nome)}">
    <img src="${imgUrl(e, 0)}" alt="" decoding="async" onerror="this.parentNode.classList.add('falhou')">
    <img src="${imgUrl(e, 1)}" alt="" decoding="async" class="fim">
    <div class="reserva">${reserva}</div></div>`;
}
// ---------- Mapa dos músculos (boneco de frente e de costas, desenho próprio) ----------
const NOMES_MUSCULOS = { chest: 'Peito', shoulders: 'Ombros', triceps: 'Tríceps', lats: 'Dorsais', biceps: 'Bíceps',
  'middle back': 'Meio das costas', 'lower back': 'Lombar', calves: 'Panturrilhas', forearms: 'Antebraços', glutes: 'Glúteos',
  hamstrings: 'Posteriores da coxa', quadriceps: 'Quadríceps', traps: 'Trapézio', abductors: 'Abdutores (quadril)',
  abdominals: 'Abdômen', adductors: 'Adutores (parte interna da coxa)', neck: 'Pescoço' };
// Regiões do desenho: [músculo, forma SVG]. Frente centrada em x=55, costas em x=165.
const REGIOES = [
  ['traps', '<path d="M47 30 L63 30 L72 39 L38 39 Z"/>'],
  ['shoulders', '<ellipse cx="35" cy="45" rx="8" ry="7"/><ellipse cx="75" cy="45" rx="8" ry="7"/>'],
  ['chest', '<ellipse cx="46.5" cy="52" rx="9" ry="7"/><ellipse cx="63.5" cy="52" rx="9" ry="7"/>'],
  ['biceps', '<ellipse cx="29" cy="63" rx="5" ry="10"/><ellipse cx="81" cy="63" rx="5" ry="10"/>'],
  ['forearms', '<ellipse cx="25" cy="86" rx="4.5" ry="11"/><ellipse cx="85" cy="86" rx="4.5" ry="11"/><ellipse cx="135" cy="86" rx="4.5" ry="11"/><ellipse cx="195" cy="86" rx="4.5" ry="11"/>'],
  ['abdominals', '<rect x="47" y="61" width="16" height="31" rx="5"/>'],
  ['abductors', '<ellipse cx="39.5" cy="100" rx="4" ry="7"/><ellipse cx="70.5" cy="100" rx="4" ry="7"/><ellipse cx="149" cy="101" rx="3.5" ry="6"/><ellipse cx="181" cy="101" rx="3.5" ry="6"/>'],
  ['adductors', '<ellipse cx="51" cy="113" rx="3.5" ry="10"/><ellipse cx="59" cy="113" rx="3.5" ry="10"/>'],
  ['quadriceps', '<ellipse cx="44" cy="121" rx="7" ry="18"/><ellipse cx="66" cy="121" rx="7" ry="18"/>'],
  ['calves', '<ellipse cx="45" cy="159" rx="5" ry="14"/><ellipse cx="65" cy="159" rx="5" ry="14"/><ellipse cx="156" cy="160" rx="6" ry="13"/><ellipse cx="174" cy="160" rx="6" ry="13"/>'],
  ['traps', '<path d="M165 29 L180 40 L165 58 L150 40 Z"/>'],
  ['shoulders', '<ellipse cx="145" cy="45" rx="8" ry="7"/><ellipse cx="185" cy="45" rx="8" ry="7"/>'],
  ['middle back', '<ellipse cx="165" cy="62" rx="6" ry="6"/>'],
  ['lats', '<path d="M151 50 L159 56 L160 80 L150 74 Z"/><path d="M179 50 L171 56 L170 80 L180 74 Z"/>'],
  ['lower back', '<rect x="158.5" y="71" width="13" height="16" rx="4"/>'],
  ['triceps', '<ellipse cx="139" cy="63" rx="5" ry="10"/><ellipse cx="191" cy="63" rx="5" ry="10"/>'],
  ['glutes', '<ellipse cx="157" cy="99" rx="8" ry="8"/><ellipse cx="173" cy="99" rx="8" ry="8"/>'],
  ['hamstrings', '<ellipse cx="156" cy="124" rx="7" ry="16"/><ellipse cx="174" cy="124" rx="7" ry="16"/>']
];
// Silhueta de fundo (cabeça, tronco, braços e pernas) para as regiões ficarem "dentro" de um corpo.
const silhueta = cx => `<circle cx="${cx}" cy="18" r="10"/><rect x="${cx - 20}" y="34" width="40" height="60" rx="14"/>
  <rect x="${cx - 32}" y="38" width="12" height="60" rx="6"/><rect x="${cx + 20}" y="38" width="12" height="60" rx="6"/>
  <rect x="${cx - 18}" y="88" width="36" height="22" rx="10"/><rect x="${cx - 19}" y="100" width="17" height="80" rx="8"/><rect x="${cx + 2}" y="100" width="17" height="80" rx="8"/>`;
function mapaMusculos(exId) {
  const m = (window.MUSCULOS || {})[exId];
  if (!m || !m[0].length) return '';
  const [prim, sec] = m, cor = mu => prim.includes(mu) ? 'm-prim' : sec.includes(mu) ? 'm-sec' : '';
  const nomes = l => l.map(x => NOMES_MUSCULOS[x] || x).join(', ');
  return `<div class="mapa-musc">
    <svg viewBox="0 0 220 192" role="img" aria-label="Músculos trabalhados: ${esc(nomes(prim))}${sec.length ? '; secundários: ' + esc(nomes(sec)) : ''}">
      <g class="m-corpo">${silhueta(55)}${silhueta(165)}</g>
      ${REGIOES.map(([mu, forma]) => `<g class="m-base ${cor(mu)}">${forma}</g>`).join('')}
      <text x="55" y="190" text-anchor="middle">Frente</text><text x="165" y="190" text-anchor="middle">Costas</text></svg>
    <div class="m-legenda"><p><i class="m-pt prim"></i><b>Principal:</b> ${esc(nomes(prim))}</p>
      ${sec.length ? `<p><i class="m-pt sec"></i><b>Ajudam:</b> ${esc(nomes(sec))}</p>` : ''}</div></div>`;
}

// Dicas de execução do exercício (abre/fecha). Aberto por padrão na primeira vez que o exercício aparece.
function blocoDicas(exId, abertoSeNovo) {
  const d = (window.DICAS || {})[exId];
  if (!d) return '';
  const aberto = abertoSeNovo && !ultimaVez(exId);
  return `<details class="dicas" ${aberto ? 'open' : ''}><summary>Como executar</summary>
    <ul>${d.map(t => `<li>${esc(t)}</li>`).join('')}</ul></details>`;
}
function miniatura(e) {
  return e.img ? `<img class="mini-img" src="${imgUrl(e, 0)}" alt="" loading="lazy" decoding="async">`
    : `<span class="mini-img vazia">${esc(e.grupo.slice(0, 1))}</span>`;
}
// Série "de trabalho": feita e que não é aquecimento (aquecimento não entra em volume, recordes nem sugestões).
const trabalho = se => se.feita && se.tipo !== 'a';
function volumeSessao(s) {
  let v = 0; for (const e of s.exercicios) for (const se of e.series) if (trabalho(se)) v += num(se.kg) * num(se.reps);
  return v;
}
// 1RM estimado pela fórmula de Epley; só para até 12 repetições, onde a estimativa é razoável.
const rm1 = (kg, reps) => (kg > 0 && reps >= 1 && reps <= 12) ? kg * (1 + reps / 30) : 0;

// Recordes por exercício: maior carga, maior 1RM estimado e mais repetições (útil no peso corporal).
function recordes(sessoes = S.sessoes) {
  const r = {};
  for (const s of sessoes) for (const e of s.exercicios) for (const se of e.series) {
    if (!trabalho(se) || exPorId(e.exId).grupo === 'Cardio') continue;
    const kg = num(se.kg), reps = num(se.reps), x = (r[e.exId] ||= { kg: null, rm: null, reps: null });
    if (kg > 0 && (!x.kg || kg > x.kg.kg || (kg === x.kg.kg && reps > x.kg.reps))) x.kg = { kg, reps, data: s.inicio };
    const est = rm1(kg, reps);
    if (est && (!x.rm || est > x.rm.val)) x.rm = { val: est, kg, reps, data: s.inicio };
    if (reps > 0 && (!x.reps || reps > x.reps.reps)) x.reps = { reps, kg, data: s.inicio };
  }
  return r;
}

// Sugestão de carga por dupla progressão: ao bater o topo da faixa em todas as séries, sobe a carga
// (~5%, dentro dos 2–10% recomendados pela ACSM) e volta ao mínimo de repetições.
function sugestao(exId, alvo) {
  if (exPorId(exId).grupo === 'Cardio') return null;
  const antes = ultimaVez(exId);
  if (!antes) return null;
  const kg = Math.max(...antes.map(s => num(s.kg)));
  const reps = antes.map(s => num(s.reps));
  const topo = antes.length >= alvo.series && reps.every(r => r >= alvo.repMax);
  const abaixo = reps.some(r => r < alvo.repMin);
  if (kg <= 0) return topo ? { txt: `Você fez ${alvo.repMax}+ repetições em todas as séries. Tente ${alvo.repMax + 1} ou acrescente carga.` } : null;
  if (topo) {
    // A partir de 25 kg, passos de 2,5 kg (anilhas comuns); abaixo disso, passos de 0,5 kg.
    const inc = kg >= 25 ? Math.max(2.5, Math.round(kg * 0.05 / 2.5) * 2.5) : Math.max(0.5, Math.round(kg * 0.05 * 2) / 2), novo = kg + inc;
    return { kg: novo, reps: alvo.repMin, subir: true,
      txt: `Você fez ${alvo.repMax}+ repetições em todas as séries. Suba para ${fmt(novo, 1)} kg (+${fmt(inc, 1)} kg) e volte a ${alvo.repMin} repetições. Ajuste ao peso disponível.` };
  }
  if (abaixo) return { txt: `Na última vez alguma série ficou abaixo de ${alvo.repMin} repetições: mantenha ${fmt(kg, 1)} kg.` };
  return { txt: `Mantenha ${fmt(kg, 1)} kg e tente 1 repetição a mais por série até chegar a ${alvo.repMax}.` };
}

// Mantém a tela acesa durante o treino, para o aviso do descanso tocar e vibrar.
let travaTela = null;
async function manterTelaAcesa() {
  if (!S.sessaoAtiva || travaTela || !('wakeLock' in navigator) || document.visibilityState !== 'visible') return;
  try { travaTela = await navigator.wakeLock.request('screen'); travaTela.addEventListener('release', () => { travaTela = null; }); } catch { /* sem suporte */ }
}
function soltarTela() { travaTela?.release(); travaTela = null; }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { manterTelaAcesa(); atualizarRelogios(); } });

// ---------- Tela: Início ----------
TELAS.inicio = () => {
  const iso = dataISO(), m = metas(), t = totaisDia(iso);
  const h = new Date().getHours();
  const saud = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
  const ultima = S.sessoes[S.sessoes.length - 1];
  // Próxima ficha: a seguinte à última usada, pulando fichas ainda sem exercícios.
  const prontas = S.fichas.filter(f => f.itens.length);
  let prox = prontas[0];
  if (ultima && prontas.length) {
    const i = prontas.findIndex(f => f.id === ultima.fichaId);
    prox = prontas[(i + 1) % prontas.length];
  }
  const vazia = !prox && S.fichas[0];
  const semana = treinosNaSemana(iso);
  const pedirBackup = S.sessoes.length >= 3 && (!S.ultimoBackup || Date.now() - S.ultimoBackup > 14 * 864e5) && !(S.backupAdiado > Date.now());
  return `<div class="cabeca"><div><p class="suave pequeno" style="margin:0">${new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
    <h1>${saud}${S.perfil.nome ? ', ' + esc(S.perfil.nome) : ''}</h1></div></div>

  <section class="cartao destaque">
    ${S.sessaoAtiva ? `<span class="etiqueta neon">Em andamento</span><h2 style="margin:8px 0 4px">${esc(S.sessaoAtiva.nome)}</h2>
      <p class="suave pequeno" style="margin:0">Começou às ${new Date(S.sessaoAtiva.inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
      <div class="acoes"><button class="btn primario largo" data-acao="ir" data-para="exec">Continuar treino</button></div>`
    : prox ? `<span class="etiqueta neon">Próximo treino</span><h2 style="margin:8px 0 4px">${esc(prox.nome)}</h2>
      <p class="suave pequeno" style="margin:0">${prox.itens.length} exercícios · ${prox.itens.reduce((a, i) => a + i.series, 0)} séries</p>
      <div class="acoes"><button class="btn primario largo" data-acao="iniciar" data-id="${prox.id}">Começar agora</button></div>`
    : vazia ? `<span class="etiqueta neon">Falta pouco</span><h2 style="margin:8px 0 4px">${esc(vazia.nome)} ainda não tem exercícios</h2>
      <p class="suave pequeno" style="margin:0">Adicione os exercícios para poder começar, ou use as fichas prontas A, B, C e D.</p>
      <div class="acoes"><button class="btn primario" data-acao="ir" data-para="ficha/${vazia.id}">Adicionar exercícios</button><button class="btn" data-acao="modelos">Usar modelo</button></div>`
    : `<h2>Vamos montar seu primeiro treino</h2><p class="suave">Monte o treino de hoje pelo tempo que você tem, use um modelo pronto (corpo inteiro ou dividido) ou crie do zero.</p>
      <div class="acoes"><button class="btn primario" data-acao="montar">⏱ Montar pelo tempo</button><button class="btn" data-acao="modelos">Modelos</button><button class="btn" data-acao="nova-ficha">Criar do zero</button></div>`}
    ${(prox || vazia) && !S.sessaoAtiva ? `<button class="btn fantasma largo" data-acao="montar" style="margin-top:8px">⏱ Ou monte pelo tempo disponível</button>` : ''}
  </section>

  ${pedirBackup ? `<section class="cartao aviso-backup"><h2>Faça uma cópia dos seus dados</h2>
    <p class="suave pequeno" style="margin:4px 0 0">Seus treinos ficam só neste celular. ${S.ultimoBackup ? 'A última cópia tem mais de 2 semanas.' : 'Você ainda não fez nenhuma cópia.'} Guarde no WhatsApp, Drive ou e-mail.</p>
    <div class="acoes"><button class="btn primario" data-acao="exportar">Fazer cópia agora</button><button class="btn fantasma" data-acao="adiar-backup">Depois</button></div></section>` : ''}

  <div class="grade2">
    <section class="cartao"><p class="suave pequeno" style="margin:0">Treinos nesta semana</p><div class="numero">${semana}<small>de ${S.perfil.metaSemana}</small></div>
      <div class="barra"><i style="width:${Math.min(semana / (S.perfil.metaSemana || 1) * 100, 100)}%"></i></div></section>
    <section class="cartao"><p class="suave pequeno" style="margin:0">Último treino</p>
      <div style="font-weight:700;margin-top:6px">${ultima ? esc(ultima.nome) : '—'}</div>
      <div class="suave pequeno">${ultima ? nomeDia(dataISO(new Date(ultima.inicio))) : 'nenhum ainda'}</div></section>
  </div>

  <section class="cartao" data-acao="ir" data-para="dieta" style="cursor:pointer">
    <div class="linha"><h2>Nutrição de hoje</h2><span class="suave pequeno">ver dieta ›</span></div>
    <div class="linha" style="margin-top:10px;align-items:center">${anel(t.kcal, m.kcal)}
      <div style="flex:1">${barraMacro('Proteína', t.p, m.prot, 'rosa')}${barraMacro('Carboidrato', t.c, m.carb, 'laranja')}${barraMacro('Gordura', t.g, m.gord, 'azul')}</div></div>
  </section>
  ${cartaoAgua(iso, m)}`;
};

// ---------- Tela: Treinos ----------
TELAS.treinos = () => `
  <div class="cabeca"><h1>Treinos</h1><button class="btn mini" data-acao="nova-ficha">+ Nova ficha</button></div>
  <section class="cartao destaque"><div class="linha"><div><h2>Montar pelo tempo</h2>
    <p class="suave pequeno" style="margin:4px 0 0">Corpo inteiro: diga quantos minutos você tem e o app monta o treino do dia.</p></div></div>
    <div class="acoes"><button class="btn primario" data-acao="montar">⏱ Montar treino de hoje</button><button class="btn" data-acao="modelos">Modelos prontos</button>
      <button class="btn" data-acao="enviar">📤 Enviar fichas</button></div></section>
  ${S.fichas.length ? S.fichas.map(f => {
    const grupos = [...new Set(f.itens.map(i => exPorId(i.exId).grupo))];
    return `<section class="cartao">
      <div class="linha"><h2>${esc(f.nome)}</h2><span class="suave pequeno">${f.itens.length} exercícios</span></div>
      <div class="etiquetas">${grupos.map(g => `<span class="etiqueta">${esc(g)}</span>`).join('')}</div>
      ${f.itens.length ? '' : '<p class="suave pequeno" style="margin:0">Sem exercícios ainda. Toque em Editar para adicionar.</p>'}
      ${f.nota ? `<details class="dicas" style="margin-top:8px"><summary>Orientações desta ficha</summary><p class="suave pequeno" style="margin:0 12px 10px;white-space:pre-line">${esc(f.nota)}</p></details>` : ''}
      <div class="acoes"><button class="btn primario" data-acao="iniciar" data-id="${f.id}" ${f.itens.length ? '' : 'disabled'}>Iniciar</button>
        <button class="btn" data-acao="ir" data-para="ficha/${f.id}">Editar</button></div>
    </section>`;
  }).join('') : `<section class="cartao vazio"><p>Você ainda não tem fichas.</p>
    <div class="acoes" style="justify-content:center"><button class="btn primario" data-acao="modelos">Ver modelos prontos</button></div></section>`}`;

// ---------- Tela: Editar ficha ----------
TELAS.ficha = id => {
  const f = S.fichas.find(x => x.id === id);
  if (!f) return `<p class="vazio">Ficha não encontrada.</p>`;
  return `<div class="cabeca"><button class="btn mini fantasma" data-acao="ir" data-para="treinos">‹ Voltar</button>
      <button class="btn mini perigo" data-acao="apagar-ficha" data-id="${f.id}">Apagar ficha</button></div>
    <label class="campo"><span>Nome da ficha</span><input type="text" value="${esc(f.nome)}" data-campo="ficha-nome" data-id="${f.id}" maxlength="60"></label>
    ${f.itens.map((it, i) => {
      const e = exPorId(it.exId);
      return `<section class="cartao">
        <div class="linha"><div style="display:flex;gap:10px;align-items:center;min-width:0">${miniatura(e)}<div><h3>${i + 1}. ${esc(e.nome)}</h3><span class="suave pequeno">${esc(e.grupo)} · ${esc(e.equip)}</span></div></div>
          <div style="display:flex;gap:4px;flex:none">
            <button class="icone-btn" aria-label="Subir" data-acao="mover" data-id="${f.id}" data-i="${i}" data-d="-1" ${i ? '' : 'disabled'}>↑</button>
            <button class="icone-btn" aria-label="Descer" data-acao="mover" data-id="${f.id}" data-i="${i}" data-d="1" ${i < f.itens.length - 1 ? '' : 'disabled'}>↓</button>
            <button class="icone-btn" aria-label="Remover" data-acao="remover-item" data-id="${f.id}" data-i="${i}" style="color:var(--erro)">×</button></div></div>
        <div class="grade2" style="grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px">
          ${[['series', 'Séries'], ['repMin', 'Rep. mín'], ['repMax', 'Rep. máx'], ['descanso', 'Descanso (s)']].map(([k, r]) =>
            `<label class="campo" style="margin:0"><span>${r}</span><input type="number" inputmode="numeric" min="0" value="${it[k]}" data-campo="item" data-id="${f.id}" data-i="${i}" data-k="${k}"></label>`).join('')}
        </div>
        <label class="campo" style="margin:10px 0 0"><span>Observação</span><input type="text" value="${esc(it.obs)}" placeholder="Ex.: não travar os cotovelos" data-campo="item" data-id="${f.id}" data-i="${i}" data-k="obs"></label>
      </section>`;
    }).join('')}
    <button class="btn largo" data-acao="escolher-ex" data-id="${f.id}">+ Adicionar exercício</button>
    <div class="acoes"><button class="btn primario largo" data-acao="iniciar" data-id="${f.id}" ${f.itens.length ? '' : 'disabled'}>Iniciar este treino</button></div>`;
};

// ---------- Execução do treino ----------
function ultimaVez(exId) {
  for (let i = S.sessoes.length - 1; i >= 0; i--) {
    const e = S.sessoes[i].exercicios.find(x => x.exId === exId);
    const feitas = e && e.series.filter(trabalho);
    if (feitas && feitas.length) return feitas;
  }
  return null;
}
function iniciarTreino(fichaId) {
  if (S.sessaoAtiva) { ir('exec'); return aviso('Termine o treino em andamento primeiro'); }
  const f = S.fichas.find(x => x.id === fichaId);
  if (!f) return aviso('Treino não encontrado');
  if (!f.itens.length) { aviso('Adicione exercícios a este treino primeiro'); return ir('ficha/' + f.id); }
  iniciarComItens(f.nome, f.id, f.itens);
}
// Começa um treino a partir de uma lista de exercícios (de uma ficha ou montado pelo tempo).
function iniciarComItens(nome, fichaId, itens) {
  if (S.sessaoAtiva) { ir('exec'); return aviso('Termine o treino em andamento primeiro'); }
  S.sessaoAtiva = {
    id: uid(), fichaId, nome, inicio: Date.now(), idx: 0,
    exercicios: itens.map(it => {
      const antes = ultimaVez(it.exId), sug = sugestao(it.exId, it);
      return {
        exId: it.exId, alvo: { ...it }, sug: sug && sug.txt, subir: !!(sug && sug.subir),
        series: Array.from({ length: it.series }, (_, k) => {
          if (sug && sug.kg) return { kg: sug.kg, reps: sug.reps, feita: false, tipo: 'n' };
          const ref = antes && (antes[k] || antes[antes.length - 1]);
          return { kg: ref ? ref.kg : '', reps: ref ? ref.reps : it.repMax, feita: false, tipo: 'n' };
        })
      };
    })
  };
  salvar(); ir('exec'); manterTelaAcesa();
}

TELAS.exec = () => {
  const s = S.sessaoAtiva;
  if (!s) return `<section class="cartao vazio"><p>Nenhum treino em andamento.</p><div class="acoes" style="justify-content:center"><button class="btn primario" data-acao="ir" data-para="treinos">Escolher treino</button></div></section>`;
  const ex = s.exercicios[s.idx], e = exPorId(ex.exId), a = ex.alvo, n = s.exercicios.length;
  const antes = ultimaVez(ex.exId);
  const totalSeries = s.exercicios.reduce((t, x) => t + x.series.length, 0);
  const feitas = s.exercicios.reduce((t, x) => t + x.series.filter(y => y.feita).length, 0);
  return `<div class="exec-topo"><div><h2>${esc(s.nome)}</h2><span class="suave pequeno"><span id="cron">0:00</span> · ${feitas}/${totalSeries} séries</span></div>
      <button class="btn mini primario" data-acao="finalizar">Finalizar</button></div>
    <div class="progresso-ex"><i style="width:${feitas / totalSeries * 100}%"></i></div>
    <p class="suave pequeno" style="margin:0 0 6px">Exercício ${s.idx + 1} de ${n} · toque em qualquer um para pular (ex.: aparelho ocupado)</p>
    <div class="lista-ex" role="tablist">${s.exercicios.map((x, i) => {
      const ee = exPorId(x.exId), tot = x.series.filter(y => y.tipo !== 'a').length, ok = x.series.filter(y => y.feita && y.tipo !== 'a').length;
      return `<button class="chip-ex ${i === s.idx ? 'atual' : ''} ${ok >= tot && tot ? 'feito' : ''}" data-acao="ir-ex" data-i="${i}" role="tab" aria-selected="${i === s.idx}">
        ${miniatura(ee)}<span class="chip-nome">${esc(ee.nome)}</span><span class="chip-cont">${ok >= tot && tot ? '✓' : ok + '/' + tot}</span></button>`;
    }).join('')}</div>
    ${figura(e)}
    <h2>${esc(e.nome)}${e.en ? ` <span class="suave" style="font-weight:400">(${esc(e.en)})</span>` : ''}</h2>
    <div class="etiquetas"><span class="etiqueta neon">${a.series} × ${a.repMin === a.repMax ? a.repMax : a.repMin + '–' + a.repMax}</span>
      <span class="etiqueta">descanso ${a.descanso}s</span>${a.obs ? `<span class="etiqueta">${esc(a.obs)}</span>` : ''}</div>
    <p class="suave pequeno" style="margin:0 0 8px">${antes ? 'Última vez: ' + antes.map(x => `${fmt(num(x.kg), 1)} kg × ${x.reps}`).join(' · ') : 'Primeira vez neste exercício: anote a carga.'}</p>
    ${mapaMusculos(e.id)}
    ${blocoDicas(e.id, true)}
    ${ex.sug ? `<div class="sugestao ${ex.subir ? 'subir' : ''}"><b>${ex.subir ? 'Hora de subir a carga' : 'Sugestão de hoje'}</b>${esc(ex.sug)}</div>` : ''}
    <section class="cartao" style="padding:10px 6px">
      <table class="series"><thead><tr><th>Série</th><th>${e.grupo === 'Cardio' ? 'Nível/vel.' : 'Carga (kg)'}</th><th>${e.grupo === 'Cardio' ? 'Minutos' : 'Reps'}</th><th>Feita</th></tr></thead><tbody>
      ${ex.series.map((se, k) => {
        const tipo = se.tipo || 'n';
        const nTrab = ex.series.slice(0, k + 1).filter(x => x.tipo !== 'a').length;
        const rotulo = { n: nTrab, a: 'A', d: 'D', f: 'F' }[tipo];
        const rir = S.perfil.usarRir && se.feita && tipo !== 'a'
          ? `<tr class="linha-rir"><td colspan="4"><span class="suave pequeno">Quantas repetições ainda aguentaria (RIR):</span>
              ${[0, 1, 2, 3, 4].map(v => `<button class="chip-rir" data-acao="rir" data-k="${k}" data-v="${v}" aria-pressed="${se.rir === v}">${v === 4 ? '4+' : v}</button>`).join('')}</td></tr>` : '';
        return `<tr class="${se.feita ? 'feita' : ''}">
        <td><button class="serie-n tipo-${tipo}" data-acao="tipo" data-k="${k}" aria-label="Tipo da série: ${{ n: 'normal', a: 'aquecimento', d: 'drop', f: 'até a falha' }[tipo]}. Toque para trocar">${rotulo}</button></td>
        <td><div class="passo"><button data-acao="passo" data-k="${k}" data-c="kg" data-d="-2.5" aria-label="Menos carga">−</button>
          <input type="number" inputmode="decimal" step="0.5" min="0" value="${se.kg}" data-campo="serie" data-k="${k}" data-c="kg" aria-label="Carga da série ${k + 1}">
          <button data-acao="passo" data-k="${k}" data-c="kg" data-d="2.5" aria-label="Mais carga">+</button></div></td>
        <td><div class="passo"><button data-acao="passo" data-k="${k}" data-c="reps" data-d="-1" aria-label="Menos repetições">−</button>
          <input type="number" inputmode="numeric" min="0" value="${se.reps}" data-campo="serie" data-k="${k}" data-c="reps" aria-label="Repetições da série ${k + 1}">
          <button data-acao="passo" data-k="${k}" data-c="reps" data-d="1" aria-label="Mais repetições">+</button></div></td>
        <td><button class="check" data-acao="check" data-k="${k}" aria-pressed="${se.feita}" aria-label="Marcar série ${k + 1}">${se.feita ? '✓' : ''}</button></td>
      </tr>${rir}`;
      }).join('')}
      </tbody></table>
      <p class="suave" style="font-size:11px;margin:6px 6px 0">Toque no número da série para marcar <b>A</b>quecimento, <b>D</b>rop ou <b>F</b>alha. Aquecimento não conta no volume nem nos recordes.</p>
      <div class="linha" style="padding:6px 6px 0"><button class="btn mini fantasma" data-acao="add-serie">+ Adicionar série</button>
        ${ex.series.length > 1 ? `<button class="btn mini fantasma" data-acao="tirar-serie">− Remover última</button>` : ''}</div>
    </section>
    <div class="linha"><button class="btn" data-acao="nav-ex" data-d="-1" ${s.idx ? '' : 'disabled'}>‹ Anterior</button>
      ${s.idx < n - 1 ? `<button class="btn primario" data-acao="nav-ex" data-d="1">Próximo ›</button>` : `<button class="btn primario" data-acao="finalizar">Finalizar treino</button>`}</div>
    <div style="height:90px"></div>`;
};

// Ao mudar carga ou repetições de uma série, as séries seguintes ainda não feitas copiam o valor
// (menos digitação na academia). Aquecimento não é alterado nem copiado.
function propagarSerie(k, campo, valor) {
  const s = S.sessaoAtiva; if (!s) return;
  const ser = s.exercicios[s.idx].series;
  if (ser[k].tipo === 'a') return;
  for (let j = k + 1; j < ser.length; j++) {
    if (ser[j].feita || ser[j].tipo === 'a') continue;
    ser[j][campo] = valor;
    const inp = document.querySelector(`input[data-campo="serie"][data-k="${j}"][data-c="${campo}"]`);
    if (inp) inp.value = valor;
  }
}

// Cronômetro de descanso
let descanso = null; // { fim, total }
function iniciarDescanso(seg) {
  if (!seg) return;
  descanso = { fim: Date.now() + seg * 1000, total: seg, avisou: false };
  desenharDescanso();
}
function desenharDescanso() {
  let el = $('#descanso');
  if (!descanso) { el && el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'descanso'; el.className = 'descanso'; document.body.append(el); }
  const resta = (descanso.fim - Date.now()) / 1000;
  el.classList.toggle('fim', resta <= 0);
  el.innerHTML = `<span class="tempo">${resta > 0 ? mmss(resta) : 'Já!'}</span>
    <div class="barra"><i style="width:${Math.max(0, resta / descanso.total * 100)}%"></i></div>
    <button class="btn mini" data-acao="descanso" data-d="-15">−15s</button>
    <button class="btn mini" data-acao="descanso" data-d="15">+15s</button>
    <button class="btn mini primario" data-acao="descanso" data-d="pular">${resta > 0 ? 'Pular' : 'OK'}</button>`;
  if (resta <= 0 && !descanso.avisou) { descanso.avisou = true; alertaFim(); }
}
function alertaFim() {
  navigator.vibrate?.([300, 120, 300]);
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.25].forEach(t => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.value = 880; o.connect(g); g.connect(ac.destination);
      g.gain.setValueAtTime(0.2, ac.currentTime + t); g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + t + 0.2);
      o.start(ac.currentTime + t); o.stop(ac.currentTime + t + 0.22);
    });
  } catch { /* sem áudio */ }
}
function atualizarRelogios() {
  const c = $('#cron');
  if (c && S.sessaoAtiva) c.textContent = mmss((Date.now() - S.sessaoAtiva.inicio) / 1000);
  if (descanso) desenharDescanso();
}
setInterval(atualizarRelogios, 1000);

// Fim do treino: se o "Finalizar" foi tocado muito depois da última série (treino esquecido aberto),
// usa a hora da última série + 2 min, para a duração não virar horas.
function fimProvavel(s, esquecido = false) {
  const agora = Date.now();
  if (s.ultimaSerie && (esquecido || agora - s.ultimaSerie > 30 * 6e4)) return Math.min(agora, s.ultimaSerie + 2 * 6e4);
  if (esquecido) return Math.min(agora, s.inicio + 90 * 6e4);
  return agora;
}
// Conserta treinos já salvos com duração absurda (mais de 5 h) usando a última série registrada.
function repararDuracoes() {
  let mudou = false;
  for (const s of S.sessoes) {
    if (s.fim - s.inicio > 5 * 36e5) {
      s.fim = s.ultimaSerie && s.ultimaSerie > s.inicio ? Math.min(s.fim, s.ultimaSerie + 2 * 6e4) : s.inicio + 90 * 6e4;
      mudou = true;
    }
  }
  if (mudou) salvar();
}
function finalizarTreino(semPerguntar = false) {
  const s = S.sessaoAtiva; if (!s) return;
  const feitas = s.exercicios.reduce((t, x) => t + x.series.filter(y => y.feita).length, 0);
  if (!feitas) {
    if (!semPerguntar && !confirm('Nenhuma série foi marcada. Descartar este treino?')) return;
    S.sessaoAtiva = null; salvar(); descanso = null; desenharDescanso(); soltarTela(); return ir('treinos');
  }
  if (!semPerguntar && !confirm(`Finalizar o treino com ${feitas} séries feitas?`)) return;
  // Treino esquecido aberto: a hora de fim vira a da última série marcada, para não contar horas a mais.
  s.fim = fimProvavel(s, semPerguntar);
  // Guarda só o que foi feito (exercícios sem séries marcadas ficam de fora).
  s.exercicios = s.exercicios.map(x => ({
    exId: x.exId,
    series: x.series.filter(y => y.feita).map(y => {
      const se = { kg: num(y.kg), reps: num(y.reps), feita: true, tipo: y.tipo || 'n' };
      if (y.rir != null) se.rir = y.rir;
      return se;
    })
  })).filter(x => x.series.length);
  delete s.idx;
  // Recordes novos: compara o 1RM estimado (ou as repetições, no peso corporal) com o histórico.
  const antes = recordes(), depois = recordes([s]);
  const novos = Object.entries(depois).filter(([id, r]) => {
    const a = antes[id]; if (!a) return false;
    return (r.rm && (!a.rm || r.rm.val > a.rm.val + 0.01)) || (!r.kg && r.reps && (!a.reps || r.reps.reps > a.reps.reps));
  }).map(([id]) => exPorId(id).nome);
  S.sessoes.push(s); S.sessaoAtiva = null; salvar();
  descanso = null; desenharDescanso(); soltarTela();
  aviso(novos.length ? `Recorde novo: ${novos.slice(0, 2).join(', ')}${novos.length > 2 ? ' e mais' : ''}!` : `Treino salvo: ${fmt(volumeSessao(s))} kg de volume`);
  ir('historico');
}

// ---------- Tela: Dieta ----------
TELAS.dieta = () => {
  const iso = diaVisto, m = metas(), t = totaisDia(iso), d = dia(iso);
  const ontem = S.dias[somaDias(iso, -1)];
  const qtdItens = dd => dd ? Object.values(dd.refeicoes).reduce((a, l) => a + l.length, 0) : 0;
  const itensTxt = n => `${n} ${n === 1 ? 'item' : 'itens'}`;
  const podeCopiarDia = !qtdItens(d) && qtdItens(ontem);
  return `<div class="cabeca"><h1>Nutrição</h1>
      <div class="data-nav"><button class="icone-btn" data-acao="dia" data-d="-1" aria-label="Dia anterior">‹</button><b>${nomeDia(iso)}</b>
        <button class="icone-btn" data-acao="dia" data-d="1" aria-label="Próximo dia" ${iso >= dataISO() ? 'disabled' : ''}>›</button></div></div>
    <section class="cartao destaque"><div class="linha" style="align-items:center">${anel(t.kcal, m.kcal)}
      <div style="flex:1">${barraMacro('Proteína', t.p, m.prot, 'rosa')}${barraMacro('Carboidrato', t.c, m.carb, 'laranja')}${barraMacro('Gordura', t.g, m.gord, 'azul')}</div></div>
      <p class="suave pequeno" style="margin:8px 0 0">${t.kcal <= m.kcal ? `Faltam ${fmt(m.kcal - t.kcal)} kcal para a meta.` : `Passou ${fmt(t.kcal - m.kcal)} kcal da meta.`} Meta definida no Perfil.</p>
      ${podeCopiarDia ? `<button class="btn largo" data-acao="copiar-dia" style="margin-top:10px">Repetir tudo de ${nomeDia(somaDias(iso, -1)).toLowerCase()} (${itensTxt(qtdItens(ontem))})</button>` : ''}
    </section>
    ${REFEICOES.map(([k, nome]) => {
      const itens = d.refeicoes[k] || [];
      const deOntem = (ontem && ontem.refeicoes[k]) || [];
      const kc = itens.reduce((a, it) => { const al = S.alimentos.find(x => x.id === it.alimentoId); return a + (al ? al.kcal * it.qtd : 0); }, 0);
      return `<section class="cartao"><div class="linha"><h2>${nome}</h2><span class="suave pequeno">${fmt(kc)} kcal</span></div>
        ${itens.map((it, i) => {
          const al = S.alimentos.find(x => x.id === it.alimentoId) || { nome: 'Alimento removido', porcao: '', kcal: 0, p: 0, c: 0, g: 0 };
          return `<div class="item"><div class="corpo"><div class="titulo">${esc(al.nome)}</div>
            <div class="suave pequeno">${fmt(it.qtd, 2)} × ${esc(al.porcao)} · P ${fmt(al.p * it.qtd)} · C ${fmt(al.c * it.qtd)} · G ${fmt(al.g * it.qtd)}</div></div>
            <b>${fmt(al.kcal * it.qtd)}</b><button class="icone-btn" aria-label="Remover" data-acao="tirar-comida" data-r="${k}" data-i="${i}" style="color:var(--erro)">×</button></div>`;
        }).join('')}
        <div class="acoes" style="margin-top:6px"><button class="btn mini fantasma" data-acao="add-comida" data-r="${k}">+ Adicionar alimento</button>
          ${!itens.length && deOntem.length && !podeCopiarDia ? `<button class="btn mini fantasma" data-acao="repetir-refeicao" data-r="${k}">Repetir de ontem (${deOntem.length})</button>` : ''}</div></section>`;
    }).join('')}
    ${cartaoAgua(iso, m)}`;
};

// ---------- Semana, calendário e volume ----------
// Segunda-feira da semana de uma data (AAAA-MM-DD).
const inicioSemana = iso => { const d = new Date(iso + 'T12:00'); return somaDias(iso, -((d.getDay() + 6) % 7)); };
const diaDaSessao = s => dataISO(new Date(s.inicio));
function treinosNaSemana(iso = dataISO()) {
  const ini = inicioSemana(iso), fim = somaDias(ini, 6);
  return S.sessoes.filter(s => s.fim && diaDaSessao(s) >= ini && diaDaSessao(s) <= fim).length;
}
// Semanas seguidas (contando para trás) em que a meta de treinos foi cumprida. A semana atual conta se já bateu.
function semanasSeguidas() {
  const meta = S.perfil.metaSemana || 1; let ini = inicioSemana(dataISO()), n = 0;
  if (treinosNaSemana(ini) >= meta) n++;
  for (;;) { ini = somaDias(ini, -7); if (treinosNaSemana(ini) >= meta) n++; else break; if (n > 520) break; }
  return n;
}
// Séries de trabalho por grupo muscular nos últimos 7 dias.
function seriesPorGrupo() {
  const desde = somaDias(dataISO(), -6), cont = {};
  for (const s of S.sessoes) {
    if (diaDaSessao(s) < desde) continue;
    for (const e of s.exercicios) { const g = exPorId(e.exId).grupo; if (g === 'Cardio') continue; cont[g] = (cont[g] || 0) + e.series.filter(trabalho).length; }
  }
  return Object.entries(cont).sort((a, b) => b[1] - a[1]);
}
function calendario() {
  const hoje = dataISO(), ini = somaDias(inicioSemana(hoje), -28), dias = new Set(S.sessoes.map(diaDaSessao));
  const cel = Array.from({ length: 35 }, (_, i) => {
    const d = somaDias(ini, i), n = +d.slice(8);
    return `<span class="cal-dia ${dias.has(d) ? 'treinou' : ''} ${d === hoje ? 'hoje' : ''} ${d > hoje ? 'futuro' : ''}" title="${d}">${n}</span>`;
  }).join('');
  return `<div class="cal">${['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(l => `<span class="cal-cab">${l}</span>`).join('')}${cel}</div>`;
}
function registrarPeso(kg) {
  if (!(kg > 0)) return;
  const hoje = dataISO(); S.pesos = S.pesos.filter(p => p.data !== hoje); S.pesos.push({ data: hoje, kg });
  S.pesos.sort((a, b) => a.data.localeCompare(b.data)); S.perfil.peso = kg; salvar();
}
function graficoBarras(pontos, rotulo) {
  if (!pontos.length) return '';
  const max = Math.max(...pontos.map(p => p.v), 1), min = Math.min(...pontos.map(p => p.v));
  const base = min > max * 0.6 ? min * 0.9 : 0; // aproxima a escala quando os valores são parecidos (ex.: peso)
  return `<div class="grafico">${pontos.map(p => `<div><div class="pequeno">${fmt(p.v, 1)}</div>
    <i style="height:${Math.max(4, (p.v - base) / (max - base) * 90)}px"></i><span>${rotulo(p)}</span></div>`).join('')}</div>`;
}
const ddmm = d => new Date(typeof d === 'string' ? d + 'T12:00' : d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });

// ---------- Tela: Evolução ----------
TELAS.historico = arg => {
  const sess = [...S.sessoes].reverse();
  const rec = recordes();
  const exSel = arg && rec[arg] ? arg : null;
  let grafico = '';
  if (exSel) {
    const usaRm = !!rec[exSel].rm;
    const pontos = S.sessoes.map(s => {
      const e = s.exercicios.find(x => x.exId === exSel); if (!e) return null;
      const ser = e.series.filter(trabalho); if (!ser.length) return null;
      const v = usaRm ? Math.max(...ser.map(x => rm1(num(x.kg), num(x.reps)))) : Math.max(...ser.map(x => num(x.reps)));
      return v ? { d: s.inicio, v } : null;
    }).filter(Boolean).slice(-12);
    grafico = `<section class="cartao"><div class="linha"><h2>${esc(exPorId(exSel).nome)}</h2><button class="btn mini fantasma" data-acao="ir" data-para="historico">Fechar</button></div>
      <p class="suave pequeno">${usaRm ? '1RM estimado (kg) por treino, fórmula de Epley' : 'Mais repetições por treino'} · últimos ${pontos.length}</p>
      ${graficoBarras(pontos, p => ddmm(p.d))}</section>`;
  }
  const grupos = seriesPorGrupo(), maxG = Math.max(20, ...grupos.map(g => g[1]));
  const pesos = S.pesos.slice(-10), dif = S.pesos.length > 1 ? S.pesos[S.pesos.length - 1].kg - S.pesos[0].kg : 0;
  return `<div class="cabeca"><h1>Evolução</h1></div>${grafico}

    <section class="cartao"><div class="linha"><h2>Constância</h2><span class="etiqueta neon">${semanasSeguidas()} semana(s) seguida(s)</span></div>
      <p class="suave pequeno" style="margin:4px 0 8px">Meta: ${S.perfil.metaSemana} treinos por semana (muda no Perfil). Esta semana: ${treinosNaSemana()}.</p>
      ${calendario()}</section>

    <section class="cartao"><h2>Séries por músculo (últimos 7 dias)</h2>
      <p class="suave pequeno" style="margin:4px 0 10px">Estudos associam cerca de 10 a 20 séries por semana, por músculo, a mais ganho de massa. A faixa verde marca esse intervalo. Aquecimento não conta.</p>
      ${grupos.length ? grupos.map(([g, n]) => `<div class="vol-linha"><span>${esc(g)}</span>
        <div class="vol-barra"><em style="left:${10 / maxG * 100}%;width:${10 / maxG * 100}%"></em><i style="width:${n / maxG * 100}%"></i></div><b>${n}</b></div>`).join('')
        : '<p class="vazio">Aparece depois do primeiro treino da semana.</p>'}</section>

    <section class="cartao"><div class="linha"><h2>Peso do corpo</h2>${S.pesos.length > 1 ? `<span class="suave pequeno">${dif > 0 ? '+' : ''}${fmt(dif, 1)} kg desde ${ddmm(S.pesos[0].data)}</span>` : ''}</div>
      ${graficoBarras(pesos.map(p => ({ v: p.kg, d: p.data })), p => ddmm(p.d))}
      <form data-form="peso" class="linha" style="margin-top:10px;gap:8px">
        <input type="number" name="kg" inputmode="decimal" step="0.1" min="20" max="400" placeholder="Peso de hoje (kg)" required aria-label="Peso de hoje em kg">
        <button class="btn primario">Registrar</button></form>
      <p class="suave pequeno" style="margin:6px 0 0">Ao registrar, as metas de dieta são recalculadas com o peso novo.</p></section>

    <section class="cartao"><h2>Recordes</h2><p class="suave pequeno" style="margin:4px 0 0">O número à direita é o <b>1RM estimado</b>: quanto você levantaria em 1 repetição máxima, calculado a partir da carga e das repetições (fórmula de Epley). Serve para comparar sua evolução mesmo mudando as repetições. Toque para ver o gráfico.</p>
      ${Object.keys(rec).length ? Object.entries(rec).map(([id, r]) => `<div class="item" data-acao="ir" data-para="historico/${id}" style="cursor:pointer">
        <div class="corpo"><div class="titulo">${esc(exPorId(id).nome)}</div>
          <div class="suave pequeno">${r.kg ? `Maior carga ${fmt(r.kg.kg, 1)} kg × ${r.kg.reps}` : 'Peso do corpo'} · mais reps: ${r.reps ? r.reps.reps : '—'}</div></div>
        <div style="text-align:right"><b>${r.rm ? fmt(r.rm.val, 1) + ' kg' : (r.reps ? r.reps.reps + ' reps' : '—')}</b><div class="suave" style="font-size:11px">${r.rm ? '1RM estimado' : 'recorde'}</div></div></div>`).join('') : `<p class="vazio">Os recordes aparecem depois do primeiro treino.</p>`}</section>

    <section class="cartao"><h2>Treinos feitos</h2>
      ${sess.length ? sess.map(s => `<div class="item"><div class="corpo"><div class="titulo">${esc(s.nome)}</div>
        <div class="suave pequeno">${nomeDia(diaDaSessao(s))} · ${Math.round((s.fim - s.inicio) / 60000)} min · ${s.exercicios.length} exercícios</div></div>
        <div style="text-align:right"><b>${fmt(volumeSessao(s))} kg</b><div class="suave" style="font-size:11px">volume total</div></div></div>`).join('') : `<p class="vazio">Nenhum treino finalizado ainda.</p>`}</section>`;
};

// ---------- Tela: Perfil ----------
TELAS.perfil = () => {
  const p = S.perfil, m = metas();
  const campo = (k, rot, tipo = 'number', extra = '') => `<label class="campo"><span>${rot}</span><input type="${tipo}" ${tipo === 'number' ? 'inputmode="decimal"' : ''} value="${esc(p[k] ?? '')}" data-campo="perfil" data-k="${k}" ${extra}></label>`;
  return `<div class="cabeca"><h1>Perfil e metas</h1></div>
    <section class="cartao">${campo('nome', 'Seu nome (opcional)', 'text', 'maxlength="30"')}
      <div class="grade2">
        <label class="campo"><span>Sexo</span><select data-campo="perfil" data-k="sexo"><option value="m" ${p.sexo === 'm' ? 'selected' : ''}>Masculino</option><option value="f" ${p.sexo === 'f' ? 'selected' : ''}>Feminino</option></select></label>
        ${campo('idade', 'Idade')}${campo('peso', 'Peso (kg)')}${campo('altura', 'Altura (cm)')}</div>
      <label class="campo"><span>Nível de atividade</span><select data-campo="perfil" data-k="atividade">${ATIVIDADES.map(([v, r]) => `<option value="${v}" ${p.atividade == v ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
      <label class="campo"><span>Objetivo</span><select data-campo="perfil" data-k="objetivo">${Object.entries(OBJETIVOS).map(([v, [r]]) => `<option value="${v}" ${p.objetivo === v ? 'selected' : ''}>${r}</option>`).join('')}</select></label>
    </section>
    <section class="cartao"><h2>Treino</h2>
      <div class="grade2" style="margin-top:10px">${campo('metaSemana', 'Meta de treinos por semana', 'number', 'min="1" max="7"')}
        <label class="campo"><span>Anotar RIR nas séries</span><select data-campo="perfil" data-k="usarRir">
          <option value="nao" ${p.usarRir ? '' : 'selected'}>Não</option><option value="sim" ${p.usarRir ? 'selected' : ''}>Sim</option></select></label></div>
      <p class="suave pequeno" style="margin:0">A ACSM recomenda 2 a 3 treinos por semana para iniciantes e 3 a 4 para intermediários.
        RIR é quantas repetições você ainda aguentaria ao terminar a série. É opcional.</p></section>
    <section class="cartao destaque"><h2>Suas metas</h2>
      <p class="suave pequeno">Gasto em repouso estimado: ${fmt(m.tmb)} kcal (fórmula de Mifflin-St Jeor). Meta calculada: ${fmt(m.calculada)} kcal.</p>
      <div class="grade2">${campo('metaKcal', 'Meta própria de kcal (vazio = calculada)', 'number', 'placeholder="' + m.calculada + '"')}
        ${campo('proteinaGkg', 'Proteína (g por kg)', 'number', 'step="0.1"')}${campo('gorduraPct', 'Gordura (% das kcal)')}</div>
      <p style="margin:4px 0 0"><b>${fmt(m.kcal)} kcal</b> · P ${m.prot} g · C ${m.carb} g · G ${m.gord} g · Água ${fmt(m.agua / 1000, 2)} L</p>
      <p class="suave pequeno">Estimativa geral, não substitui orientação de nutricionista.</p></section>
    <section class="cartao"><h2>Meus alimentos</h2><p class="suave pequeno">${S.alimentos.length} cadastrados.</p>
      ${S.alimentos.map(a => `<div class="item"><div class="corpo"><div class="titulo">${esc(a.nome)}</div><div class="suave pequeno">${esc(a.porcao)} · ${fmt(a.kcal)} kcal · P ${fmt(a.p, 1)} · C ${fmt(a.c, 1)} · G ${fmt(a.g, 1)}</div></div>
        <button class="icone-btn" aria-label="Apagar" data-acao="apagar-alimento" data-id="${a.id}" style="color:var(--erro)">×</button></div>`).join('')}
      <button class="btn mini" data-acao="novo-alimento" style="margin-top:6px">+ Novo alimento</button></section>
    <section class="cartao"><h2>Seus dados</h2><p class="suave pequeno">Ficam só neste aparelho. Faça uma cópia de vez em quando.</p>
      <div class="acoes"><button class="btn" data-acao="exportar">Baixar cópia</button>
        <label class="btn">Restaurar cópia<input type="file" accept="application/json" data-campo="importar" hidden></label>
        <button class="btn perigo" data-acao="apagar-tudo">Apagar tudo</button></div></section>`;
};

// ---------- Modais ----------
function abrirModal(html) { const m = $('#modal'); m.innerHTML = `<div class="folha" role="dialog" aria-modal="true">${html}</div>`; m.hidden = false; m.querySelector('input,button')?.focus(); }
function fecharModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; }
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') fecharModal(); });

let filtro = { fichaId: null, busca: '', grupo: '' };
function modalExercicios() {
  const grupos = [...new Set(todosEx().map(e => e.grupo))];
  const b = filtro.busca.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const lista = todosEx().filter(e => (!filtro.grupo || e.grupo === filtro.grupo) &&
    (!b || (e.nome + ' ' + e.en).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').includes(b)));
  abrirModal(`<div class="linha"><h2>Adicionar exercício</h2><button class="icone-btn" data-acao="fechar" aria-label="Fechar">×</button></div>
    <input type="search" placeholder="Buscar (ex.: supino, remada)" value="${esc(filtro.busca)}" data-campo="busca-ex">
    <div class="etiquetas"><button class="etiqueta ${!filtro.grupo ? 'neon' : ''}" data-acao="grupo" data-g="">Todos</button>
      ${grupos.map(g => `<button class="etiqueta ${filtro.grupo === g ? 'neon' : ''}" data-acao="grupo" data-g="${esc(g)}">${esc(g)}</button>`).join('')}</div>
    <div id="lista-ex">${lista.map(e => `<div class="item">${miniatura(e)}<div class="corpo"><div class="titulo">${esc(e.nome)}</div><div class="suave pequeno">${esc(e.grupo)} · ${esc(e.equip)}</div></div>
      <button class="btn mini primario" data-acao="pegar-ex" data-ex="${e.id}">Adicionar</button></div>`).join('') || '<p class="vazio">Nada encontrado.</p>'}</div>
    <button class="btn largo" data-acao="criar-ex" style="margin-top:10px">Criar exercício novo</button>`);
  const inp = $('[data-campo="busca-ex"]'); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
}

let refeicaoAlvo = null;
function modalComida(busca = '') {
  const b = busca.toLowerCase();
  // Os mais usados recentemente aparecem primeiro.
  const lista = S.alimentos.filter(a => !b || a.nome.toLowerCase().includes(b))
    .sort((x, y) => (y.ultimoUso || 0) - (x.ultimoUso || 0) || x.nome.localeCompare(y.nome, 'pt-BR'));
  abrirModal(`<div class="linha"><h2>${REFEICOES.find(r => r[0] === refeicaoAlvo)[1]}</h2><button class="icone-btn" data-acao="fechar" aria-label="Fechar">×</button></div>
    ${S.alimentos.length ? `<input type="search" placeholder="Buscar nos seus alimentos" value="${esc(busca)}" data-campo="busca-comida">` : ''}
    <div>${lista.map(a => `<div class="item"><div class="corpo"><div class="titulo">${esc(a.nome)}</div><div class="suave pequeno">${esc(a.porcao)} · ${fmt(a.kcal)} kcal</div></div>
      <input type="number" inputmode="decimal" value="1" min="0.1" step="0.5" style="width:70px" id="q-${a.id}" aria-label="Quantidade de porções">
      <button class="btn mini primario" data-acao="pegar-comida" data-id="${a.id}">+</button></div>`).join('') ||
      `<p class="vazio">${S.alimentos.length ? 'Nada encontrado.' : 'Cadastre os alimentos que você come com os valores do rótulo ou da tabela nutricional. Depois é só reutilizar.'}</p>`}</div>
    <button class="btn largo" data-acao="novo-alimento" style="margin-top:10px">+ Cadastrar alimento</button>`);
}
function modalNovoAlimento() {
  abrirModal(`<div class="linha"><h2>Novo alimento</h2><button class="icone-btn" data-acao="fechar" aria-label="Fechar">×</button></div>
    <form data-form="alimento">
      <label class="campo"><span>Nome</span><input type="text" name="nome" required maxlength="60" placeholder="Ex.: Arroz branco cozido"></label>
      <label class="campo"><span>Porção</span><input type="text" name="porcao" required maxlength="30" value="100 g"></label>
      <div class="grade2">${[['kcal', 'Calorias (kcal)'], ['p', 'Proteína (g)'], ['c', 'Carboidrato (g)'], ['g', 'Gordura (g)']].map(([k, r]) =>
        `<label class="campo"><span>${r}</span><input type="number" inputmode="decimal" step="0.1" min="0" name="${k}" required></label>`).join('')}</div>
      <p class="suave pequeno">Use os valores do rótulo ou de uma tabela como a TACO, para a porção informada.</p>
      <button class="btn primario largo">Salvar alimento</button></form>`);
}
function modalCriarEx() {
  const grupos = [...new Set(todosEx().map(e => e.grupo))];
  abrirModal(`<div class="linha"><h2>Novo exercício</h2><button class="icone-btn" data-acao="fechar" aria-label="Fechar">×</button></div>
    <form data-form="exercicio">
      <label class="campo"><span>Nome</span><input type="text" name="nome" required maxlength="60"></label>
      <div class="grade2"><label class="campo"><span>Grupo</span><select name="grupo">${grupos.map(g => `<option>${esc(g)}</option>`).join('')}</select></label>
        <label class="campo"><span>Equipamento</span><select name="equip">${['Halteres', 'Barra', 'Máquina', 'Polia', 'Peso corporal', 'Outro'].map(g => `<option>${g}</option>`).join('')}</select></label></div>
      <button class="btn primario largo">Criar e adicionar</button></form>`);
}

// ---------- Treino de corpo inteiro e montagem pelo tempo ----------
// Tempo estimado de um exercício: ~40 s por série + descanso + 1 min para preparar o aparelho.
const SEG_SERIE = 40, SEG_PREPARO = 60, SEG_AQUECIMENTO = 300;
const tempoItem = it => it.series * (SEG_SERIE + it.descanso) + SEG_PREPARO;
function itensDoDia(dia) {
  return window.CORPO_INTEIRO[dia].itens.map(([exId, prioridade, series, repMin, repMax, descanso, par]) =>
    ({ exId, prioridade, series, repMin, repMax, descanso, par: par || null, obs: '' }));
}
// Monta o treino que cabe nos minutos informados: principais primeiro; se faltar tempo, corta séries
// dos principais (mínimo 2) e deixa de fora os acessórios. Bi-set: dois exercícios seguidos e um só descanso
// (Iversen et al. 2021: reduz bastante o tempo mantendo o volume).
function montarPorTempo(dia, minutos, combinar) {
  const disp = minutos * 60 - SEG_AQUECIMENTO;
  const lista = itensDoDia(dia);
  if (combinar) for (const it of lista) {
    const par = it.par && lista.find(x => x.exId === it.par);
    if (par) { it.descanso = 0; it.obs = `Bi-set: logo em seguida faça ${exPorId(par.exId).nome} e só então descanse`; par.obs = `Bi-set com ${exPorId(it.exId).nome}`; }
  }
  // 1) Principais sempre entram, com 2 séries no mínimo.
  const principais = lista.filter(it => it.prioridade === 1);
  const alvo = new Map(principais.map(it => [it, it.series]));
  for (const it of principais) it.series = 2;
  const escolhidos = [...principais];
  let total = principais.reduce((t, it) => t + tempoItem(it), 0);
  const umaSerie = it => SEG_SERIE + it.descanso;
  // 2) Devolve as séries previstas aos principais, um de cada vez, enquanto couber.
  for (let mudou = true; mudou;) {
    mudou = false;
    for (const it of principais) if (it.series < alvo.get(it) && total + umaSerie(it) <= disp) { it.series++; total += umaSerie(it); mudou = true; }
  }
  // 3) Acessórios na ordem de prioridade; bi-set entra junto com o par ou não entra.
  for (const it of lista) {
    if (it.prioridade === 1 || it._ok) continue;
    if (combinar && it.descanso === 0) {
      const par = lista.find(x => x.exId === it.par);
      const t = tempoItem(it) + tempoItem(par);
      if (total + t <= disp) { escolhidos.push(it, par); total += t; par._ok = true; }
      else par.obs = ''; // o par ainda pode entrar sozinho
      continue;
    }
    const t = tempoItem(it);
    if (total + t <= disp) { escolhidos.push(it); total += t; }
  }
  // 4) Ainda sobrou tempo? até 4 séries nos principais.
  for (let mudou = true; mudou;) {
    mudou = false;
    for (const it of principais) if (it.series < 4 && total + umaSerie(it) <= disp) { it.series++; total += umaSerie(it); mudou = true; }
  }
  escolhidos.sort((a, b) => lista.indexOf(a) - lista.indexOf(b)); // mantém a ordem do treino
  const itens = escolhidos.map(({ _ok, prioridade, par, ...resto }) => resto);
  return { itens, minutos: Math.round((total + SEG_AQUECIMENTO) / 60), fora: lista.length - escolhidos.length };
}
// Próximo dia (A → B → C) com base no último treino de corpo inteiro feito.
function proximoDiaCI() {
  for (let i = S.sessoes.length - 1; i >= 0; i--) {
    const m = /Corpo inteiro ([ABC])/.exec(S.sessoes[i].nome);
    if (m) return { A: 'B', B: 'C', C: 'A' }[m[1]];
  }
  return 'A';
}
let montagem = { dia: null, minutos: 60, combinar: false };
function modalMontar() {
  if (!montagem.dia) montagem.dia = proximoDiaCI();
  const r = montarPorTempo(montagem.dia, montagem.minutos, montagem.combinar);
  abrirModal(`<div class="linha"><h2>Montar treino pelo tempo</h2><button class="icone-btn" data-acao="fechar" aria-label="Fechar">×</button></div>
    <p class="suave pequeno" style="margin:0 0 10px">Corpo inteiro em 3 dias (A, B, C). Os exercícios principais vêm primeiro; com pouco tempo, os acessórios saem.</p>
    <div class="etiquetas">${['A', 'B', 'C'].map(d => `<button class="etiqueta ${montagem.dia === d ? 'neon' : ''}" data-acao="mont-dia" data-d="${d}">Dia ${d}${d === proximoDiaCI() ? ' (próximo)' : ''}</button>`).join('')}</div>
    <p class="suave pequeno" style="margin:10px 0 4px">Tempo disponível</p>
    <div class="etiquetas">${[30, 45, 60, 75, 90].map(m => `<button class="etiqueta ${montagem.minutos === m ? 'neon' : ''}" data-acao="mont-min" data-m="${m}">${m} min</button>`).join('')}</div>
    <label class="linha" style="justify-content:flex-start;gap:8px;margin:10px 0"><input type="checkbox" data-campo="mont-comb" ${montagem.combinar ? 'checked' : ''} style="width:20px;height:20px">
      <span>Economizar tempo com bi-sets (dois exercícios seguidos, um descanso)</span></label>
    <section class="cartao" style="margin:0">
      <div class="linha"><b>Corpo inteiro ${montagem.dia}</b><span class="etiqueta neon">≈ ${r.minutos} min</span></div>
      ${r.itens.map(it => `<div class="item">${miniatura(exPorId(it.exId))}<div class="corpo"><div class="titulo">${esc(exPorId(it.exId).nome)}</div>
        <div class="suave pequeno">${it.series} × ${it.repMin}–${it.repMax} · ${it.descanso ? 'descanso ' + it.descanso + 's' : 'bi-set'}</div></div></div>`).join('')}
      ${r.fora ? `<p class="suave pequeno" style="margin:8px 0 0">${r.fora} acessório(s) ficaram de fora para caber no tempo.</p>` : ''}
      <p class="suave pequeno" style="margin:6px 0 0">Inclui 5 min de aquecimento. Estimativa: ~40 s por série + descanso.</p></section>
    <div class="acoes"><button class="btn primario" data-acao="mont-comecar">Começar agora</button><button class="btn" data-acao="mont-salvar">Salvar como ficha</button></div>`);
}
function modalModelos() {
  abrirModal(`<div class="linha"><h2>Programas prontos</h2><button class="icone-btn" data-acao="fechar" aria-label="Fechar">×</button></div>
    <p class="suave pequeno" style="margin:0 0 10px">Escolha pelo seu objetivo. Todos são de corpo inteiro, 3 dias por semana (A, B, C), montados com base nas recomendações da ACSM e da OMS e em estudos recentes. As fichas criadas podem ser editadas.</p>
    ${window.PROGRAMAS.map(p => `<section class="cartao ${p.id === 'massa' ? 'destaque' : ''}"><h3 style="margin:0 0 4px">${esc(p.nome)}</h3>
      <p class="suave pequeno" style="margin:0">${esc(p.resumo)}</p>
      <div class="acoes"><button class="btn ${p.id === 'massa' ? 'primario' : ''}" data-acao="criar-modelo" data-t="${p.id}">Criar ${esc(p.prefixo)} A, B e C</button></div></section>`).join('')}
    <section class="cartao"><h3 style="margin:0 0 4px">Dividido A, B, C, D</h3>
      <p class="suave pequeno" style="margin:0">Peito/tríceps, costas/bíceps, pernas e ombros. Para quem treina 4 vezes ou mais.</p>
      <div class="acoes"><button class="btn" data-acao="criar-modelo" data-t="div">Criar A, B, C e D</button></div></section>`);
}

// ---------- Modelos de ficha ----------
function criarModelos(tipo = 'div') {
  const prog = (window.PROGRAMAS || []).find(p => p.id === tipo);
  if (tipo === 'ci' || (prog && prog.fichas === 'CORPO_INTEIRO')) {
    const pre = prog ? prog.prefixo + ' ·' : 'Corpo inteiro';
    for (const d of ['A', 'B', 'C']) S.fichas.push({ id: uid(), nome: `${pre} ${d}`, nota: prog ? prog.resumo : '', itens: itensDoDia(d).map(({ prioridade, par, ...it }) => it) });
    salvar(); fecharModal(); aviso('Fichas A, B e C criadas'); return ir('treinos');
  }
  if (prog) {
    for (const [nome, itens] of prog.fichas) S.fichas.push({ id: uid(), nome, nota: prog.resumo,
      itens: itens.map(([exId, series, repMin, repMax, descanso, obs]) => ({ exId, series, repMin, repMax, descanso, obs: obs || '' })) });
    salvar(); fecharModal(); aviso(`Fichas ${prog.prefixo} A, B e C criadas`); return ir('treinos');
  }
  const m = (nome, ids) => ({ id: uid(), nome, itens: ids.map(([exId, series, repMin, repMax, descanso]) => ({ exId, series, repMin, repMax, descanso, obs: '' })) });
  S.fichas.push(
    m('Treino A — Peito + Tríceps', [['supino-reto-barra', 4, 8, 10, 90], ['supino-inclinado-halter', 3, 8, 12, 90], ['crucifixo-halter', 3, 10, 12, 60], ['triceps-pulley', 3, 10, 12, 60], ['triceps-frances', 3, 10, 12, 60]]),
    m('Treino B — Costas + Bíceps', [['puxada-frente', 4, 8, 10, 90], ['remada-curvada', 4, 8, 10, 90], ['remada-baixa', 3, 10, 12, 60], ['rosca-direta', 3, 8, 12, 60], ['rosca-martelo', 3, 10, 12, 60]]),
    m('Treino C — Pernas', [['agachamento-livre', 4, 6, 10, 120], ['leg-press', 4, 10, 12, 90], ['cadeira-extensora', 3, 10, 15, 60], ['mesa-flexora', 3, 10, 12, 60], ['panturrilha-pe', 4, 12, 15, 45]]),
    m('Treino D — Ombros + Trapézio', [['desenv-halter', 4, 8, 10, 90], ['elevacao-lateral', 4, 10, 15, 60], ['crucifixo-inverso', 3, 12, 15, 60], ['encolhimento', 4, 10, 12, 60], ['abdominal-polia', 3, 12, 15, 45]])
  );
  salvar(); fecharModal(); aviso('4 fichas criadas'); ir('treinos');
}

// ---------- Eventos (cliques) ----------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-acao]'); if (!b || b.disabled) return;
  const d = b.dataset, s = S.sessaoAtiva;
  switch (d.acao) {
    case 'ir': fecharModal(); ir(d.para); break;
    case 'fechar': fecharModal(); break;
    case 'importar-ok': {
      if (!pacotePendente) break;
      for (const f of pacotePendente.fichas) {
        const existente = S.fichas.find(x => x.nome === f.nome);
        if (existente) Object.assign(existente, { itens: f.itens, nota: f.nota });
        else S.fichas.push({ id: uid(), ...f });
      }
      const n = pacotePendente.fichas.length; pacotePendente = null;
      salvar(); fecharModal(); render(); aviso(`${n} ficha(s) adicionada(s)`); break;
    }
    case 'enviar': envioSel = new Set(); modalEnviar(); break;
    case 'enviar-ok': enviarFichas(); break;
    case 'colar-ok': { const t = $('[data-campo="colar-link"]')?.value; fecharModal(); importarDoLink(t); break; }
    case 'modelos': modalModelos(); break;
    case 'criar-modelo': criarModelos(d.t); break;
    case 'montar': montagem.dia = null; modalMontar(); break;
    case 'mont-dia': montagem.dia = d.d; modalMontar(); break;
    case 'mont-min': montagem.minutos = +d.m; modalMontar(); break;
    case 'mont-comecar': case 'mont-salvar': {
      const r = montarPorTempo(montagem.dia, montagem.minutos, montagem.combinar);
      const nome = `Corpo inteiro ${montagem.dia} · ${montagem.minutos} min`;
      fecharModal();
      if (d.acao === 'mont-salvar') { S.fichas.push({ id: uid(), nome, itens: r.itens }); salvar(); aviso('Ficha salva'); ir('treinos'); }
      else iniciarComItens(nome, null, r.itens);
      break;
    }
    case 'nova-ficha': { const f = { id: uid(), nome: `Treino ${String.fromCharCode(65 + S.fichas.length)}`, itens: [] }; S.fichas.push(f); salvar(); ir('ficha/' + f.id); break; }
    case 'apagar-ficha': if (confirm('Apagar esta ficha? O histórico de treinos continua salvo.')) { S.fichas = S.fichas.filter(f => f.id !== d.id); salvar(); ir('treinos'); } break;
    case 'mover': { const f = S.fichas.find(x => x.id === d.id), i = +d.i, j = i + +d.d; [f.itens[i], f.itens[j]] = [f.itens[j], f.itens[i]]; salvar(); render(); break; }
    case 'remover-item': { const f = S.fichas.find(x => x.id === d.id); f.itens.splice(+d.i, 1); salvar(); render(); break; }
    case 'escolher-ex': filtro = { fichaId: d.id, busca: '', grupo: '' }; modalExercicios(); break;
    case 'grupo': filtro.grupo = d.g; modalExercicios(); break;
    case 'pegar-ex': adicionarEx(d.ex); break;
    case 'criar-ex': modalCriarEx(); break;
    case 'iniciar': iniciarTreino(d.id); break;
    case 'check': {
      const se = s.exercicios[s.idx].series[+d.k]; se.feita = !se.feita; if (se.feita) s.ultimaSerie = Date.now(); salvar();
      if (se.feita) iniciarDescanso(s.exercicios[s.idx].alvo.descanso);
      const y = window.scrollY; render(); window.scrollTo(0, y); break;
    }
    case 'passo': {
      const se = s.exercicios[s.idx].series[+d.k];
      se[d.c] = Math.max(0, num(se[d.c]) + num(d.d));
      b.parentElement.querySelector('input').value = se[d.c];
      propagarSerie(+d.k, d.c, se[d.c]); salvar(); break;
    }
    case 'ir-ex': s.idx = +d.i; salvar(); render(); break;
    case 'add-serie': { const ser = s.exercicios[s.idx].series, ult = ser[ser.length - 1]; ser.push({ kg: ult.kg, reps: ult.reps, feita: false, tipo: 'n' }); salvar(); render(); break; }
    case 'tipo': {
      const se = s.exercicios[s.idx].series[+d.k], ordem = ['n', 'a', 'd', 'f'];
      se.tipo = ordem[(ordem.indexOf(se.tipo || 'n') + 1) % ordem.length]; salvar();
      const y = window.scrollY; render(); window.scrollTo(0, y); break;
    }
    case 'rir': {
      const se = s.exercicios[s.idx].series[+d.k], v = +d.v; se.rir = se.rir === v ? null : v; salvar();
      const y = window.scrollY; render(); window.scrollTo(0, y); break;
    }
    case 'tirar-serie': s.exercicios[s.idx].series.pop(); salvar(); render(); break;
    case 'nav-ex': s.idx = Math.min(Math.max(0, s.idx + +d.d), s.exercicios.length - 1); salvar(); render(); break;
    case 'finalizar': finalizarTreino(); break;
    case 'antigo-finalizar': fecharModal(); finalizarTreino(true); break;
    case 'antigo-continuar': S.sessaoAtiva.ignorarAte = Date.now() + 3 * 36e5; salvar(); fecharModal(); ir('exec'); break;
    case 'descanso':
      if (d.d === 'pular') descanso = null;
      else { descanso.fim += num(d.d) * 1000; descanso.total = Math.max(descanso.total, (descanso.fim - Date.now()) / 1000); descanso.avisou = descanso.fim <= Date.now(); }
      desenharDescanso(); break;
    case 'dia': diaVisto = somaDias(diaVisto, +d.d); if (diaVisto > dataISO()) diaVisto = dataISO(); render(); break;
    case 'agua': { const dd = dia(d.dia); dd.aguaMl = Math.max(0, dd.aguaMl + +d.ml); salvar(); const y = window.scrollY; render(); window.scrollTo(0, y); break; }
    case 'add-comida': refeicaoAlvo = d.r; modalComida(); break;
    case 'pegar-comida': {
      const q = num($('#q-' + d.id)?.value, 1); if (q <= 0) return;
      const dd = dia(diaVisto); (dd.refeicoes[refeicaoAlvo] ||= []).push({ alimentoId: d.id, qtd: q });
      const al = S.alimentos.find(a => a.id === d.id); if (al) { al.usos = (al.usos || 0) + 1; al.ultimoUso = Date.now(); }
      salvar();
      fecharModal(); render(); aviso('Adicionado'); break;
    }
    case 'tirar-comida': dia(diaVisto).refeicoes[d.r].splice(+d.i, 1); salvar(); render(); break;
    case 'repetir-refeicao': case 'copiar-dia': {
      const ontem = S.dias[somaDias(diaVisto, -1)], hoje = dia(diaVisto); if (!ontem) break;
      const chaves = d.acao === 'copiar-dia' ? Object.keys(ontem.refeicoes) : [d.r];
      let n = 0;
      for (const k of chaves) for (const it of ontem.refeicoes[k] || []) {
        if (!S.alimentos.some(a => a.id === it.alimentoId)) continue;
        (hoje.refeicoes[k] ||= []).push({ ...it }); n++;
      }
      salvar(); const y = window.scrollY; render(); window.scrollTo(0, y); aviso(n === 1 ? '1 item copiado' : `${n} itens copiados`); break;
    }
    case 'novo-alimento': modalNovoAlimento(); break;
    case 'apagar-alimento': if (confirm('Apagar este alimento? Ele some também dos dias em que foi registrado.')) { S.alimentos = S.alimentos.filter(a => a.id !== d.id); salvar(); render(); } break;
    case 'exportar': exportarCopia(); break;
    case 'adiar-backup': S.backupAdiado = Date.now() + 7 * 864e5; salvar(); render(); break;
    case 'apagar-tudo': if (confirm('Apagar TODOS os dados deste aparelho? Não dá para desfazer.')) { S = PADRAO(); salvar(); descanso = null; desenharDescanso(); ir('inicio'); } break;
  }
});

// Cópia de segurança: no celular abre o "compartilhar" (WhatsApp, Drive, e-mail); no computador baixa o arquivo.
async function exportarCopia() {
  const nome = `treino-dieta-${dataISO()}.json`;
  const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
  const arquivo = new File([blob], nome, { type: 'application/json' });
  try {
    if (navigator.canShare?.({ files: [arquivo] })) await navigator.share({ files: [arquivo], title: 'Cópia do Treino & Dieta' });
    else {
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: nome });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    }
    S.ultimoBackup = Date.now(); salvar(); aviso('Cópia feita'); if (rota.aba === 'inicio') render();
  } catch { /* o usuário cancelou o compartilhamento */ }
}

function adicionarEx(exId) {
  const f = S.fichas.find(x => x.id === filtro.fichaId); if (!f) return;
  f.itens.push({ exId, series: 3, repMin: 8, repMax: 12, descanso: 90, obs: '' }); salvar();
  fecharModal(); render(); aviso('Exercício adicionado');
}

// ---------- Eventos (campos) ----------
document.addEventListener('input', e => {
  const t = e.target, d = t.dataset;
  if (d.campo === 'busca-ex') { filtro.busca = t.value; modalExercicios(); }
  if (d.campo === 'busca-comida') { modalComida(t.value); const i = $('[data-campo="busca-comida"]'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  if (d.campo === 'serie' && S.sessaoAtiva) { S.sessaoAtiva.exercicios[S.sessaoAtiva.idx].series[+d.k][d.c] = t.value; propagarSerie(+d.k, d.c, t.value); salvar(); }
});
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.campo === 'mont-comb') { montagem.combinar = t.checked; modalMontar(); return; }
  if (d.campo === 'envio') { if (t.checked) envioSel.add(d.id); else envioSel.delete(d.id); return; }
  if (d.campo === 'ficha-nome') { const f = S.fichas.find(x => x.id === d.id); f.nome = t.value.trim() || f.nome; salvar(); }
  if (d.campo === 'item') { const it = S.fichas.find(x => x.id === d.id).itens[+d.i]; it[d.k] = d.k === 'obs' ? t.value.trim() : Math.max(0, Math.round(num(t.value, it[d.k]))); if (d.k === 'series') it.series = Math.max(1, it.series); salvar(); }
  if (d.campo === 'perfil') {
    const k = d.k, txt = ['nome', 'sexo', 'objetivo'].includes(k);
    if (k === 'peso') registrarPeso(num(t.value, S.perfil.peso));
    else if (k === 'usarRir') S.perfil.usarRir = t.value === 'sim';
    else if (k === 'metaSemana') S.perfil.metaSemana = Math.min(7, Math.max(1, Math.round(num(t.value, 3))));
    else S.perfil[k] = txt ? t.value.trim() : (k === 'metaKcal' ? (num(t.value) || null) : num(t.value, S.perfil[k]));
    salvar(); const y = window.scrollY; render(); window.scrollTo(0, y);
  }
  if (d.campo === 'importar' && t.files[0]) {
    t.files[0].text().then(txt => {
      const dados = JSON.parse(txt);
      if (!dados || !Array.isArray(dados.fichas) || !dados.perfil) throw new Error('formato');
      if (!confirm('Substituir os dados atuais pela cópia?')) return;
      S = mesclar(dados); salvar(); aviso('Cópia restaurada'); ir('inicio');
    }).catch(() => aviso('Arquivo inválido'));
  }
});
document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  const v = Object.fromEntries(new FormData(f));
  if (f.dataset.form === 'alimento') {
    S.alimentos.push({ id: uid(), nome: v.nome.trim(), porcao: v.porcao.trim(), kcal: num(v.kcal), p: num(v.p), c: num(v.c), g: num(v.g) });
    S.alimentos.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')); salvar();
    if (refeicaoAlvo && rota.aba === 'dieta') modalComida(); else { fecharModal(); render(); }
    aviso('Alimento salvo');
  }
  if (f.dataset.form === 'peso') { registrarPeso(num(v.kg)); aviso('Peso registrado'); const y = window.scrollY; render(); window.scrollTo(0, y); }
  if (f.dataset.form === 'exercicio') {
    const ex = { id: 'x-' + uid(), nome: v.nome.trim(), en: '', grupo: v.grupo, equip: v.equip };
    S.exerciciosExtra.push(ex); salvar(); adicionarEx(ex.id);
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) fecharModal(); });
document.querySelectorAll('.abas button').forEach(b => b.addEventListener('click', () => { fecharModal(); ir(b.dataset.aba); }));

// ---------- Início ----------
// Treino aberto há mais de 3 horas (provavelmente esquecido): pergunta o que fazer ao abrir o app.
function verificarTreinoAntigo() {
  const s = S.sessaoAtiva;
  if (!s || Date.now() - s.inicio < 3 * 36e5 || (s.ignorarAte && Date.now() < s.ignorarAte) || !$('#modal').hidden) return;
  const feitas = s.exercicios.reduce((t, x) => t + x.series.filter(y => y.feita).length, 0);
  const desde = new Date(s.inicio);
  const quando = (dataISO(desde) === dataISO() ? 'hoje' : nomeDia(dataISO(desde)).toLowerCase()) + ' às ' + desde.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  abrirModal(`<div class="linha"><h2>Treino ainda aberto</h2></div>
    <p><b>${esc(s.nome)}</b> começou ${quando} e não foi finalizado.</p>
    <p class="suave pequeno">${feitas ? `Você marcou ${feitas === 1 ? '1 série' : feitas + ' séries'}. Dá para salvar o que foi feito; o horário de término será o da última série.` : 'Nenhuma série foi marcada.'}</p>
    <div class="acoes">
      <button class="btn primario" data-acao="antigo-finalizar">${feitas ? (feitas === 1 ? 'Salvar a série e fechar' : `Salvar as ${feitas} séries e fechar`) : 'Descartar este treino'}</button>
      <button class="btn" data-acao="antigo-continuar">Continuar treinando</button></div>`);
}

repararDuracoes();
lerRota();
verificarTreinoAntigo();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') verificarTreinoAntigo(); });
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
// Pede ao navegador para não apagar os dados do app quando faltar espaço.
navigator.storage?.persist?.().catch(() => {});
