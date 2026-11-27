'use strict';
/* Treino & Dieta — PWA sem servidor. Tudo fica no localStorage do aparelho. */

// ---------- Estado ----------
const CHAVE = 'td-v1';
const PADRAO = () => ({
  perfil: { nome: '', sexo: 'm', idade: 30, peso: 75, altura: 175, atividade: 1.55, objetivo: 'manter', metaKcal: null, proteinaGkg: 1.8, gorduraPct: 25 },
  exerciciosExtra: [],
  fichas: [],
  sessoes: [],
  sessaoAtiva: null,
  alimentos: [],
  dias: {}
});
let S = carregar();

function carregar() {
  try { return Object.assign(PADRAO(), JSON.parse(localStorage.getItem(CHAVE)) || {}); }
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
  const calculada = Math.round(tmb * p.atividade * OBJETIVOS[p.objetivo][1] / 10) * 10;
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
  rota = { aba, arg: arg ? decodeURIComponent(arg) : null };
  render();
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
function miniatura(e) {
  return e.img ? `<img class="mini-img" src="${imgUrl(e, 0)}" alt="" loading="lazy" decoding="async">`
    : `<span class="mini-img vazia">${esc(e.grupo.slice(0, 1))}</span>`;
}
function volumeSessao(s) {
  let v = 0; for (const e of s.exercicios) for (const se of e.series) if (se.feita) v += num(se.kg) * num(se.reps);
  return v;
}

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
  const semana = S.sessoes.filter(s => s.fim && dataISO(new Date(s.inicio)) >= somaDias(iso, -6)).length;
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
    : `<h2>Vamos montar seu primeiro treino</h2><p class="suave">Crie uma ficha do zero ou comece por um modelo pronto (A, B, C e D).</p>
      <div class="acoes"><button class="btn primario" data-acao="modelos">Usar modelo</button><button class="btn" data-acao="nova-ficha">Criar do zero</button></div>`}
  </section>

  <div class="grade2">
    <section class="cartao"><p class="suave pequeno" style="margin:0">Treinos nos últimos 7 dias</p><div class="numero">${semana}</div></section>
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
  <div class="cabeca"><h1>Treinos</h1><button class="btn mini primario" data-acao="nova-ficha">+ Nova ficha</button></div>
  ${S.fichas.length ? S.fichas.map(f => {
    const grupos = [...new Set(f.itens.map(i => exPorId(i.exId).grupo))];
    return `<section class="cartao">
      <div class="linha"><h2>${esc(f.nome)}</h2><span class="suave pequeno">${f.itens.length} exercícios</span></div>
      <div class="etiquetas">${grupos.map(g => `<span class="etiqueta">${esc(g)}</span>`).join('')}</div>
      ${f.itens.length ? '' : '<p class="suave pequeno" style="margin:0">Sem exercícios ainda. Toque em Editar para adicionar.</p>'}
      <div class="acoes"><button class="btn primario" data-acao="iniciar" data-id="${f.id}" ${f.itens.length ? '' : 'disabled'}>Iniciar</button>
        <button class="btn" data-acao="ir" data-para="ficha/${f.id}">Editar</button></div>
    </section>`;
  }).join('') : `<section class="cartao vazio"><p>Você ainda não tem fichas.</p>
    <div class="acoes" style="justify-content:center"><button class="btn primario" data-acao="modelos">Usar modelo A/B/C/D</button></div></section>`}`;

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
    const feitas = e && e.series.filter(s => s.feita);
    if (feitas && feitas.length) return feitas;
  }
  return null;
}
function iniciarTreino(fichaId) {
  if (S.sessaoAtiva) { ir('exec'); return aviso('Termine o treino em andamento primeiro'); }
  const f = S.fichas.find(x => x.id === fichaId);
  if (!f) return aviso('Treino não encontrado');
  if (!f.itens.length) { aviso('Adicione exercícios a este treino primeiro'); return ir('ficha/' + f.id); }
  S.sessaoAtiva = {
    id: uid(), fichaId: f.id, nome: f.nome, inicio: Date.now(), idx: 0,
    exercicios: f.itens.map(it => {
      const antes = ultimaVez(it.exId);
      return {
        exId: it.exId, alvo: { ...it },
        series: Array.from({ length: it.series }, (_, k) => {
          const ref = antes && (antes[k] || antes[antes.length - 1]);
          return { kg: ref ? ref.kg : '', reps: ref ? ref.reps : it.repMax, feita: false };
        })
      };
    })
  };
  salvar(); ir('exec');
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
    <p class="suave pequeno" style="margin:0 0 6px">Exercício ${s.idx + 1} de ${n}</p>
    ${figura(e)}
    <h2>${esc(e.nome)}${e.en ? ` <span class="suave" style="font-weight:400">(${esc(e.en)})</span>` : ''}</h2>
    <div class="etiquetas"><span class="etiqueta neon">${a.series} × ${a.repMin === a.repMax ? a.repMax : a.repMin + '–' + a.repMax}</span>
      <span class="etiqueta">descanso ${a.descanso}s</span>${a.obs ? `<span class="etiqueta">${esc(a.obs)}</span>` : ''}</div>
    <p class="suave pequeno" style="margin:0 0 8px">${antes ? 'Última vez: ' + antes.map(x => `${fmt(num(x.kg), 1)} kg × ${x.reps}`).join(' · ') : 'Primeira vez neste exercício: anote a carga.'}</p>
    <section class="cartao" style="padding:10px 6px">
      <table class="series"><thead><tr><th>Série</th><th>Carga (kg)</th><th>Reps</th><th>Feita</th></tr></thead><tbody>
      ${ex.series.map((se, k) => `<tr class="${se.feita ? 'feita' : ''}">
        <td><span class="serie-n">${k + 1}</span></td>
        <td><div class="passo"><button data-acao="passo" data-k="${k}" data-c="kg" data-d="-2.5" aria-label="Menos carga">−</button>
          <input type="number" inputmode="decimal" step="0.5" min="0" value="${se.kg}" data-campo="serie" data-k="${k}" data-c="kg" aria-label="Carga da série ${k + 1}">
          <button data-acao="passo" data-k="${k}" data-c="kg" data-d="2.5" aria-label="Mais carga">+</button></div></td>
        <td><div class="passo"><button data-acao="passo" data-k="${k}" data-c="reps" data-d="-1" aria-label="Menos repetições">−</button>
          <input type="number" inputmode="numeric" min="0" value="${se.reps}" data-campo="serie" data-k="${k}" data-c="reps" aria-label="Repetições da série ${k + 1}">
          <button data-acao="passo" data-k="${k}" data-c="reps" data-d="1" aria-label="Mais repetições">+</button></div></td>
        <td><button class="check" data-acao="check" data-k="${k}" aria-pressed="${se.feita}" aria-label="Marcar série ${k + 1}">${se.feita ? '✓' : ''}</button></td>
      </tr>`).join('')}
      </tbody></table>
      <div class="linha" style="padding:6px 6px 0"><button class="btn mini fantasma" data-acao="add-serie">+ Adicionar série</button>
        ${ex.series.length > 1 ? `<button class="btn mini fantasma" data-acao="tirar-serie">− Remover última</button>` : ''}</div>
    </section>
    <div class="linha"><button class="btn" data-acao="nav-ex" data-d="-1" ${s.idx ? '' : 'disabled'}>‹ Anterior</button>
      ${s.idx < n - 1 ? `<button class="btn primario" data-acao="nav-ex" data-d="1">Próximo ›</button>` : `<button class="btn primario" data-acao="finalizar">Finalizar treino</button>`}</div>
    <div style="height:90px"></div>`;
};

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

function finalizarTreino() {
  const s = S.sessaoAtiva; if (!s) return;
  const feitas = s.exercicios.reduce((t, x) => t + x.series.filter(y => y.feita).length, 0);
  if (!feitas) {
    if (!confirm('Nenhuma série foi marcada. Descartar este treino?')) return;
    S.sessaoAtiva = null; salvar(); descanso = null; desenharDescanso(); return ir('treinos');
  }
  if (!confirm(`Finalizar o treino com ${feitas} séries feitas?`)) return;
  s.fim = Date.now();
  // Guarda só o que foi feito (exercícios sem séries marcadas ficam de fora).
  s.exercicios = s.exercicios.map(x => ({ exId: x.exId, series: x.series.filter(y => y.feita).map(y => ({ kg: num(y.kg), reps: num(y.reps), feita: true })) })).filter(x => x.series.length);
  delete s.idx;
  S.sessoes.push(s); S.sessaoAtiva = null; salvar();
  descanso = null; desenharDescanso();
  aviso(`Treino salvo: ${fmt(volumeSessao(s))} kg de volume`);
  ir('historico');
}

// ---------- Tela: Dieta ----------
TELAS.dieta = () => {
  const iso = diaVisto, m = metas(), t = totaisDia(iso), d = dia(iso);
  return `<div class="cabeca"><h1>Nutrição</h1>
      <div class="data-nav"><button class="icone-btn" data-acao="dia" data-d="-1" aria-label="Dia anterior">‹</button><b>${nomeDia(iso)}</b>
        <button class="icone-btn" data-acao="dia" data-d="1" aria-label="Próximo dia" ${iso >= dataISO() ? 'disabled' : ''}>›</button></div></div>
    <section class="cartao destaque"><div class="linha" style="align-items:center">${anel(t.kcal, m.kcal)}
      <div style="flex:1">${barraMacro('Proteína', t.p, m.prot, 'rosa')}${barraMacro('Carboidrato', t.c, m.carb, 'laranja')}${barraMacro('Gordura', t.g, m.gord, 'azul')}</div></div>
      <p class="suave pequeno" style="margin:8px 0 0">${t.kcal <= m.kcal ? `Faltam ${fmt(m.kcal - t.kcal)} kcal para a meta.` : `Passou ${fmt(t.kcal - m.kcal)} kcal da meta.`} Meta definida no Perfil.</p>
    </section>
    ${REFEICOES.map(([k, nome]) => {
      const itens = d.refeicoes[k] || [];
      const kc = itens.reduce((a, it) => { const al = S.alimentos.find(x => x.id === it.alimentoId); return a + (al ? al.kcal * it.qtd : 0); }, 0);
      return `<section class="cartao"><div class="linha"><h2>${nome}</h2><span class="suave pequeno">${fmt(kc)} kcal</span></div>
        ${itens.map((it, i) => {
          const al = S.alimentos.find(x => x.id === it.alimentoId) || { nome: 'Alimento removido', porcao: '', kcal: 0, p: 0, c: 0, g: 0 };
          return `<div class="item"><div class="corpo"><div class="titulo">${esc(al.nome)}</div>
            <div class="suave pequeno">${fmt(it.qtd, 2)} × ${esc(al.porcao)} · P ${fmt(al.p * it.qtd)} · C ${fmt(al.c * it.qtd)} · G ${fmt(al.g * it.qtd)}</div></div>
            <b>${fmt(al.kcal * it.qtd)}</b><button class="icone-btn" aria-label="Remover" data-acao="tirar-comida" data-r="${k}" data-i="${i}" style="color:var(--erro)">×</button></div>`;
        }).join('')}
        <button class="btn mini fantasma" data-acao="add-comida" data-r="${k}" style="margin-top:6px">+ Adicionar alimento</button></section>`;
    }).join('')}
    ${cartaoAgua(iso, m)}`;
};

// ---------- Tela: Evolução ----------
TELAS.historico = arg => {
  const sess = [...S.sessoes].reverse();
  // Recorde (maior carga com pelo menos 1 rep) por exercício
  const rec = {};
  for (const s of S.sessoes) for (const e of s.exercicios) for (const se of e.series)
    if (num(se.kg) > (rec[e.exId]?.kg || 0)) rec[e.exId] = { kg: num(se.kg), reps: se.reps, data: s.inicio };
  const exSel = arg && rec[arg] ? arg : null;
  let grafico = '';
  if (exSel) {
    const pontos = S.sessoes.map(s => { const e = s.exercicios.find(x => x.exId === exSel); return e ? { d: s.inicio, kg: Math.max(...e.series.map(x => num(x.kg))) } : null; }).filter(Boolean).slice(-12);
    const max = Math.max(...pontos.map(p => p.kg), 1);
    grafico = `<section class="cartao"><div class="linha"><h2>${esc(exPorId(exSel).nome)}</h2><button class="btn mini fantasma" data-acao="ir" data-para="historico">Fechar</button></div>
      <p class="suave pequeno">Maior carga por treino (últimos ${pontos.length})</p>
      <div style="display:flex;align-items:flex-end;gap:6px;height:130px;margin-top:8px">${pontos.map(p => `<div style="flex:1;text-align:center">
        <div class="pequeno">${fmt(p.kg, 1)}</div><div style="height:${p.kg / max * 90}px;background:var(--neon);border-radius:6px 6px 2px 2px;min-height:4px"></div>
        <div class="suave" style="font-size:10px">${new Date(p.d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</div></div>`).join('')}</div></section>`;
  }
  return `<div class="cabeca"><h1>Evolução</h1></div>${grafico}
    <section class="cartao"><h2>Recordes de carga</h2><p class="suave pequeno" style="margin:4px 0 0">Toque para ver a evolução.</p>
      ${Object.keys(rec).length ? Object.entries(rec).map(([id, r]) => `<div class="item" data-acao="ir" data-para="historico/${id}" style="cursor:pointer">
        <div class="corpo"><div class="titulo">${esc(exPorId(id).nome)}</div><div class="suave pequeno">${nomeDia(dataISO(new Date(r.data)))}</div></div>
        <b>${fmt(r.kg, 1)} kg × ${r.reps}</b></div>`).join('') : `<p class="vazio">Os recordes aparecem depois do primeiro treino.</p>`}</section>
    <section class="cartao"><h2>Treinos feitos</h2>
      ${sess.length ? sess.map(s => `<div class="item"><div class="corpo"><div class="titulo">${esc(s.nome)}</div>
        <div class="suave pequeno">${nomeDia(dataISO(new Date(s.inicio)))} · ${Math.round((s.fim - s.inicio) / 60000)} min · ${s.exercicios.length} exercícios</div></div>
        <b>${fmt(volumeSessao(s))} kg</b></div>`).join('') : `<p class="vazio">Nenhum treino finalizado ainda.</p>`}</section>`;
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
  const lista = S.alimentos.filter(a => !b || a.nome.toLowerCase().includes(b));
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

// ---------- Modelos de ficha ----------
function criarModelos() {
  const m = (nome, ids) => ({ id: uid(), nome, itens: ids.map(([exId, series, repMin, repMax, descanso]) => ({ exId, series, repMin, repMax, descanso, obs: '' })) });
  S.fichas.push(
    m('Treino A — Peito + Tríceps', [['supino-reto-barra', 4, 8, 10, 90], ['supino-inclinado-halter', 3, 8, 12, 90], ['crucifixo-halter', 3, 10, 12, 60], ['triceps-pulley', 3, 10, 12, 60], ['triceps-frances', 3, 10, 12, 60]]),
    m('Treino B — Costas + Bíceps', [['puxada-frente', 4, 8, 10, 90], ['remada-curvada', 4, 8, 10, 90], ['remada-baixa', 3, 10, 12, 60], ['rosca-direta', 3, 8, 12, 60], ['rosca-martelo', 3, 10, 12, 60]]),
    m('Treino C — Pernas', [['agachamento-livre', 4, 6, 10, 120], ['leg-press', 4, 10, 12, 90], ['cadeira-extensora', 3, 10, 15, 60], ['mesa-flexora', 3, 10, 12, 60], ['panturrilha-pe', 4, 12, 15, 45]]),
    m('Treino D — Ombros + Trapézio', [['desenv-halter', 4, 8, 10, 90], ['elevacao-lateral', 4, 10, 15, 60], ['crucifixo-inverso', 3, 12, 15, 60], ['encolhimento', 4, 10, 12, 60], ['abdominal-polia', 3, 12, 15, 45]])
  );
  salvar(); aviso('4 fichas criadas'); ir('treinos');
}

// ---------- Eventos (cliques) ----------
document.addEventListener('click', e => {
  const b = e.target.closest('[data-acao]'); if (!b || b.disabled) return;
  const d = b.dataset, s = S.sessaoAtiva;
  switch (d.acao) {
    case 'ir': fecharModal(); ir(d.para); break;
    case 'fechar': fecharModal(); break;
    case 'modelos': criarModelos(); break;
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
      const se = s.exercicios[s.idx].series[+d.k]; se.feita = !se.feita; salvar();
      if (se.feita) iniciarDescanso(s.exercicios[s.idx].alvo.descanso);
      const y = window.scrollY; render(); window.scrollTo(0, y); break;
    }
    case 'passo': {
      const se = s.exercicios[s.idx].series[+d.k];
      se[d.c] = Math.max(0, num(se[d.c]) + num(d.d)); salvar();
      b.parentElement.querySelector('input').value = se[d.c]; break;
    }
    case 'add-serie': { const ser = s.exercicios[s.idx].series, ult = ser[ser.length - 1]; ser.push({ kg: ult.kg, reps: ult.reps, feita: false }); salvar(); render(); break; }
    case 'tirar-serie': s.exercicios[s.idx].series.pop(); salvar(); render(); break;
    case 'nav-ex': s.idx = Math.min(Math.max(0, s.idx + +d.d), s.exercicios.length - 1); salvar(); render(); break;
    case 'finalizar': finalizarTreino(); break;
    case 'descanso':
      if (d.d === 'pular') descanso = null;
      else { descanso.fim += num(d.d) * 1000; descanso.total = Math.max(descanso.total, (descanso.fim - Date.now()) / 1000); descanso.avisou = descanso.fim <= Date.now(); }
      desenharDescanso(); break;
    case 'dia': diaVisto = somaDias(diaVisto, +d.d); if (diaVisto > dataISO()) diaVisto = dataISO(); render(); break;
    case 'agua': { const dd = dia(d.dia); dd.aguaMl = Math.max(0, dd.aguaMl + +d.ml); salvar(); const y = window.scrollY; render(); window.scrollTo(0, y); break; }
    case 'add-comida': refeicaoAlvo = d.r; modalComida(); break;
    case 'pegar-comida': {
      const q = num($('#q-' + d.id)?.value, 1); if (q <= 0) return;
      const dd = dia(diaVisto); (dd.refeicoes[refeicaoAlvo] ||= []).push({ alimentoId: d.id, qtd: q }); salvar();
      fecharModal(); render(); aviso('Adicionado'); break;
    }
    case 'tirar-comida': dia(diaVisto).refeicoes[d.r].splice(+d.i, 1); salvar(); render(); break;
    case 'novo-alimento': modalNovoAlimento(); break;
    case 'apagar-alimento': if (confirm('Apagar este alimento? Ele some também dos dias em que foi registrado.')) { S.alimentos = S.alimentos.filter(a => a.id !== d.id); salvar(); render(); } break;
    case 'exportar': {
      const blob = new Blob([JSON.stringify(S, null, 1)], { type: 'application/json' });
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `treino-dieta-${dataISO()}.json` });
      a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); break;
    }
    case 'apagar-tudo': if (confirm('Apagar TODOS os dados deste aparelho? Não dá para desfazer.')) { S = PADRAO(); salvar(); descanso = null; desenharDescanso(); ir('inicio'); } break;
  }
});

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
  if (d.campo === 'serie' && S.sessaoAtiva) { S.sessaoAtiva.exercicios[S.sessaoAtiva.idx].series[+d.k][d.c] = t.value; salvar(); }
});
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  if (d.campo === 'ficha-nome') { const f = S.fichas.find(x => x.id === d.id); f.nome = t.value.trim() || f.nome; salvar(); }
  if (d.campo === 'item') { const it = S.fichas.find(x => x.id === d.id).itens[+d.i]; it[d.k] = d.k === 'obs' ? t.value.trim() : Math.max(0, Math.round(num(t.value, it[d.k]))); if (d.k === 'series') it.series = Math.max(1, it.series); salvar(); }
  if (d.campo === 'perfil') {
    const k = d.k, txt = ['nome', 'sexo', 'objetivo'].includes(k);
    S.perfil[k] = txt ? t.value.trim() : (k === 'metaKcal' ? (num(t.value) || null) : num(t.value, S.perfil[k]));
    salvar(); const y = window.scrollY; render(); window.scrollTo(0, y);
  }
  if (d.campo === 'importar' && t.files[0]) {
    t.files[0].text().then(txt => {
      const dados = JSON.parse(txt);
      if (!dados || !Array.isArray(dados.fichas) || !dados.perfil) throw new Error('formato');
      if (!confirm('Substituir os dados atuais pela cópia?')) return;
      S = Object.assign(PADRAO(), dados); salvar(); aviso('Cópia restaurada'); ir('inicio');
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
  if (f.dataset.form === 'exercicio') {
    const ex = { id: 'x-' + uid(), nome: v.nome.trim(), en: '', grupo: v.grupo, equip: v.equip };
    S.exerciciosExtra.push(ex); salvar(); adicionarEx(ex.id);
  }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#modal').hidden) fecharModal(); });
document.querySelectorAll('.abas button').forEach(b => b.addEventListener('click', () => { fecharModal(); ir(b.dataset.aba); }));

// ---------- Início ----------
lerRota();
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js');
