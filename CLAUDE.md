# Treino & Dieta — instruções para o Claude

Responda sempre em português do Brasil. O dono não é programador: explique em linguagem simples,
sem jargão, e diga o que ele precisa fazer (se algo) para ver a mudança.

## O que é
PWA de treino e dieta para uso pessoal: fichas de treino, execução com carga/reps/check por série,
cronômetro de descanso, evolução (recordes e gráfico por exercício), nutrição (kcal e macros por
refeição), água e perfil com metas. Sem cadastro e sem servidor: tudo fica no `localStorage` do aparelho.

## Publicação
- GitHub Pages na branch `main`, raiz do repositório:
  https://viniciusjardimcosta-beep.github.io/treino-dieta/
- O que entra na `main` vai para o ar em ~1 minuto. Se você trabalhar numa branch separada,
  avise o dono que a mudança só aparece depois do merge na `main` (e ofereça fazer o merge).

## Estrutura (HTML, CSS e JS puros, sem build, sem dependências)
- `index.html`: casca da página e barra de navegação inferior (Início, Treinos, Dieta, Evolução, Perfil).
- `app.js`: toda a lógica. Rotas por hash (`#inicio`, `#treinos`, `#ficha/<id>`, `#exec`, `#dieta`,
  `#historico`, `#perfil`). Cada tela é uma função em `TELAS` que devolve HTML; os cliques usam
  delegação por `data-acao`, os campos por `data-campo`. Estado em `S`, salvo com `salvar()`
  na chave `td-v1` do localStorage.
- `exercicios.js`: biblioteca de 50 exercícios (nome em PT e EN, grupo, equipamento) e o mapa de imagens.
- `app.css`: tema escuro com verde neon (`--neon: #b6f24a`), pensado primeiro para celular.
- `sw.js`: service worker (offline). Arquivos do app: rede primeiro. Fotos: cache primeiro.
- `manifest.webmanifest`, `icon.svg`: instalação na tela inicial.

## Regras obrigatórias
1. **A cada mudança em qualquer arquivo, suba `VERSAO` em `sw.js`** (ex.: `treino-v2` → `treino-v3`).
   Se um arquivo novo precisar funcionar offline, inclua-o também em `ARQUIVOS`.
2. **Todo texto vindo do usuário passa por `esc()`** antes de entrar no HTML.
3. **Não mude o formato dos dados salvos sem migração.** O dono já tem treinos e refeições no celular;
   ao adicionar campos, trate a falta deles (`mesclar()` junta os dados salvos com `PADRAO()`, inclusive `perfil`).
   Série salva: `{ kg, reps, feita, tipo: 'n'|'a'|'d'|'f', rir? }`. Aquecimento (`tipo 'a'`) fica fora de volume,
   recordes, sugestões e séries por músculo: use sempre o helper `trabalho(se)`.
   Outros campos: `S.pesos` (peso do corpo), `S.ultimoBackup`, `S.backupAdiado`, `perfil.metaSemana`, `perfil.usarRir`,
   e em alimentos `usos`/`ultimoUso`.
   Base científica já usada (não trocar sem fonte): sugestão de carga por dupla progressão com aumento dentro de
   2–10% (ACSM 2009), 1RM estimado por Epley (até 12 reps), faixa de 10–20 séries/semana por músculo.
4. **Não inventar valores nutricionais.** Alimentos são cadastrados pelo usuário (rótulo ou Tabela TACO).
   Só importe uma tabela se vier de fonte oficial e com a fonte citada.
5. **Imagens dos exercícios:** banco free-exercise-db (github.com/yuhonas/free-exercise-db,
   licença Unlicense), carregadas de `raw.githubusercontent.com`. Não usar imagens/animações de apps
   ou bibliotecas comerciais. Exercício novo com foto: confira se o id existe nesse banco.
6. **Leve em qualquer celular:** nada de frameworks, fontes externas ou bibliotecas grandes.
   Teste em largura de 375 px.
7. A meta de calorias (fórmula de Mifflin-St Jeor) é estimativa; manter o aviso de que não substitui
   nutricionista.

## Treino de corpo inteiro e montagem por tempo
- O dono treina corpo inteiro 3x/semana. Modelos A/B/C ficam em `window.CORPO_INTEIRO` (exercicios.js):
  `[exId, prioridade (1 principal, 2, 3 acessório), séries, repMin, repMax, descanso, par para bi-set]`.
- `montarPorTempo()` (app.js): 2 séries mínimas nos principais → séries previstas → acessórios → até 4 séries.
  Estimativa: 40 s por série + descanso + 60 s de preparo + 5 min de aquecimento. Teste com 30/45/60/90 min ao mudar.
- Todo exercício precisa de dicas em `window.DICAS` (texto próprio, nunca copiado de vídeos).

## Mapa dos músculos
- `window.MUSCULOS` (fim do exercicios.js): `{ exId: [principais, secundários] }` em inglês do free-exercise-db.
  Exercício novo com foto → acrescentar os músculos dele aqui. O boneco (frente/costas) é desenho próprio em SVG
  (`REGIOES` em app.js); não usar modelos/animações de apps comerciais (ex.: DEMIC).
- Duração do treino: `fimProvavel()` usa a última série quando o Finalizar vem >30 min depois; `repararDuracoes()`
  conserta sessões salvas com mais de 5 h.

## Programas por objetivo
- `window.PROGRAMAS` (exercicios.js): Ganhar massa (usa CORPO_INTEIRO), Perder gordura (musculação + cardio),
  Ganhar resistência (15–20 reps, 30–45 s). Cardio = grupo "Cardio": repetições = minutos, carga = nível/velocidade;
  fica fora de recordes, sugestões e séries por músculo.
- Meta de "Perder gordura" no Perfil: déficit de 20% limitado a 500 kcal/dia (Murphy et al. 2021).

## Fichas pessoais por link
- Treinos de pessoas específicas NUNCA entram no código (o repositório é público). Vão por link `#importar/...`
  (a parte depois do # não é enviada ao servidor). Formato atual: `z` + base64url(deflate-raw(JSON compacto)),
  gerado por `codificarFichas()`; `decodificarFichas()` também lê o formato antigo (base64 de JSON) e ignora espaços.
- No app: Treinos → "📤 Enviar fichas" gera o link e abre o compartilhar; lá também dá para colar um link recebido.

## Testar localmente
`python -m http.server 8765` na raiz e abrir http://localhost:8765 (com o service worker, recarregue
duas vezes ou use aba anônima para ver mudanças). Não há testes automatizados: confira as telas
no navegador em tamanho de celular e veja se o console não mostra erros.

## Commits
Mensagens em português, curtas, dizendo o que mudou para o usuário.
