// Biblioteca inicial de exercícios. O usuário pode criar outros pelo app.
// Campo "img" fica reservado para ligar a um banco de imagens/animações depois.
window.EXERCICIOS = [
  // Peito
  { id: 'supino-reto-barra', nome: 'Supino Reto com Barra', en: 'Barbell Bench Press', grupo: 'Peito', equip: 'Barra' },
  { id: 'supino-inclinado-halter', nome: 'Supino Inclinado com Halteres', en: 'Incline Dumbbell Press', grupo: 'Peito', equip: 'Halteres' },
  { id: 'supino-reto-halter', nome: 'Supino Reto com Halteres', en: 'Dumbbell Bench Press', grupo: 'Peito', equip: 'Halteres' },
  { id: 'crucifixo-halter', nome: 'Crucifixo com Halteres', en: 'Dumbbell Fly', grupo: 'Peito', equip: 'Halteres' },
  { id: 'crossover', nome: 'Crossover na Polia', en: 'Cable Crossover', grupo: 'Peito', equip: 'Polia' },
  { id: 'peck-deck', nome: 'Voador (Peck Deck)', en: 'Pec Deck Fly', grupo: 'Peito', equip: 'Máquina' },
  { id: 'flexao', nome: 'Flexão de Braço', en: 'Push-up', grupo: 'Peito', equip: 'Peso corporal' },
  // Costas
  { id: 'puxada-frente', nome: 'Puxada Frontal', en: 'Lat Pulldown', grupo: 'Costas', equip: 'Polia' },
  { id: 'barra-fixa', nome: 'Barra Fixa', en: 'Pull-up', grupo: 'Costas', equip: 'Peso corporal' },
  { id: 'remada-curvada', nome: 'Remada Curvada com Barra', en: 'Barbell Bent-over Row', grupo: 'Costas', equip: 'Barra' },
  { id: 'remada-unilateral', nome: 'Remada Unilateral com Halter', en: 'One-arm Dumbbell Row', grupo: 'Costas', equip: 'Halteres' },
  { id: 'remada-baixa', nome: 'Remada Baixa na Polia', en: 'Seated Cable Row', grupo: 'Costas', equip: 'Polia' },
  { id: 'pulldown-braco-reto', nome: 'Pulldown com Braço Estendido', en: 'Straight-arm Pulldown', grupo: 'Costas', equip: 'Polia' },
  { id: 'levantamento-terra', nome: 'Levantamento Terra', en: 'Deadlift', grupo: 'Costas', equip: 'Barra' },
  // Ombros
  { id: 'desenv-halter', nome: 'Desenvolvimento Sentado com Halteres', en: 'Seated Dumbbell Shoulder Press', grupo: 'Ombros', equip: 'Halteres' },
  { id: 'desenv-barra', nome: 'Desenvolvimento com Barra', en: 'Barbell Overhead Press', grupo: 'Ombros', equip: 'Barra' },
  { id: 'elevacao-lateral', nome: 'Elevação Lateral com Halteres', en: 'Dumbbell Lateral Raise', grupo: 'Ombros', equip: 'Halteres' },
  { id: 'elevacao-frontal', nome: 'Elevação Frontal com Halteres', en: 'Dumbbell Front Raise', grupo: 'Ombros', equip: 'Halteres' },
  { id: 'crucifixo-inverso', nome: 'Crucifixo Inverso', en: 'Reverse Fly', grupo: 'Ombros', equip: 'Halteres' },
  { id: 'face-pull', nome: 'Face Pull na Polia', en: 'Cable Face Pull', grupo: 'Ombros', equip: 'Polia' },
  { id: 'encolhimento', nome: 'Encolhimento com Halteres', en: 'Dumbbell Shrug', grupo: 'Trapézio', equip: 'Halteres' },
  { id: 'remada-alta', nome: 'Remada Alta com Barra', en: 'Barbell Upright Row', grupo: 'Trapézio', equip: 'Barra' },
  // Bíceps
  { id: 'rosca-direta', nome: 'Rosca Direta com Barra', en: 'Barbell Curl', grupo: 'Bíceps', equip: 'Barra' },
  { id: 'rosca-alternada', nome: 'Rosca Alternada com Halteres', en: 'Alternating Dumbbell Curl', grupo: 'Bíceps', equip: 'Halteres' },
  { id: 'rosca-martelo', nome: 'Rosca Martelo', en: 'Hammer Curl', grupo: 'Bíceps', equip: 'Halteres' },
  { id: 'rosca-scott', nome: 'Rosca Scott', en: 'Preacher Curl', grupo: 'Bíceps', equip: 'Máquina' },
  { id: 'rosca-polia', nome: 'Rosca na Polia', en: 'Cable Curl', grupo: 'Bíceps', equip: 'Polia' },
  // Tríceps
  { id: 'triceps-pulley', nome: 'Tríceps Pulley', en: 'Triceps Pushdown', grupo: 'Tríceps', equip: 'Polia' },
  { id: 'triceps-corda', nome: 'Tríceps na Corda', en: 'Rope Pushdown', grupo: 'Tríceps', equip: 'Polia' },
  { id: 'triceps-testa', nome: 'Tríceps Testa', en: 'Skull Crusher', grupo: 'Tríceps', equip: 'Barra' },
  { id: 'triceps-frances', nome: 'Tríceps Francês com Halter', en: 'Overhead Dumbbell Extension', grupo: 'Tríceps', equip: 'Halteres' },
  { id: 'mergulho', nome: 'Mergulho nas Paralelas', en: 'Dips', grupo: 'Tríceps', equip: 'Peso corporal' },
  // Pernas
  { id: 'agachamento-livre', nome: 'Agachamento Livre', en: 'Barbell Back Squat', grupo: 'Quadríceps', equip: 'Barra' },
  { id: 'leg-press', nome: 'Leg Press 45°', en: 'Leg Press', grupo: 'Quadríceps', equip: 'Máquina' },
  { id: 'cadeira-extensora', nome: 'Cadeira Extensora', en: 'Leg Extension', grupo: 'Quadríceps', equip: 'Máquina' },
  { id: 'hack', nome: 'Agachamento Hack', en: 'Hack Squat', grupo: 'Quadríceps', equip: 'Máquina' },
  { id: 'afundo', nome: 'Afundo com Halteres', en: 'Dumbbell Lunge', grupo: 'Quadríceps', equip: 'Halteres' },
  { id: 'bulgaro', nome: 'Agachamento Búlgaro', en: 'Bulgarian Split Squat', grupo: 'Quadríceps', equip: 'Halteres' },
  { id: 'mesa-flexora', nome: 'Mesa Flexora', en: 'Lying Leg Curl', grupo: 'Posterior', equip: 'Máquina' },
  { id: 'cadeira-flexora', nome: 'Cadeira Flexora', en: 'Seated Leg Curl', grupo: 'Posterior', equip: 'Máquina' },
  { id: 'stiff', nome: 'Stiff com Barra', en: 'Stiff-leg Deadlift', grupo: 'Posterior', equip: 'Barra' },
  { id: 'elevacao-pelvica', nome: 'Elevação Pélvica', en: 'Hip Thrust', grupo: 'Glúteos', equip: 'Barra' },
  { id: 'abducao', nome: 'Cadeira Abdutora', en: 'Hip Abduction Machine', grupo: 'Glúteos', equip: 'Máquina' },
  { id: 'gluteo-polia', nome: 'Glúteo na Polia', en: 'Cable Kickback', grupo: 'Glúteos', equip: 'Polia' },
  { id: 'panturrilha-pe', nome: 'Panturrilha em Pé', en: 'Standing Calf Raise', grupo: 'Panturrilha', equip: 'Máquina' },
  { id: 'panturrilha-sentado', nome: 'Panturrilha Sentado', en: 'Seated Calf Raise', grupo: 'Panturrilha', equip: 'Máquina' },
  // Abdômen
  { id: 'abdominal-crunch', nome: 'Abdominal Crunch', en: 'Crunch', grupo: 'Abdômen', equip: 'Peso corporal' },
  { id: 'prancha', nome: 'Prancha', en: 'Plank', grupo: 'Abdômen', equip: 'Peso corporal' },
  { id: 'elevacao-pernas', nome: 'Elevação de Pernas', en: 'Hanging Leg Raise', grupo: 'Abdômen', equip: 'Peso corporal' },
  { id: 'abdominal-polia', nome: 'Abdominal na Polia', en: 'Cable Crunch', grupo: 'Abdômen', equip: 'Polia' }
];

// Imagens: banco aberto free-exercise-db (github.com/yuhonas/free-exercise-db), licença Unlicense
// (domínio público). Cada exercício tem 2 fotos: posição inicial (0.jpg) e final (1.jpg).
window.IMG_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
const IMAGENS = {
  'supino-reto-barra': 'Barbell_Bench_Press_-_Medium_Grip', 'supino-inclinado-halter': 'Incline_Dumbbell_Press',
  'supino-reto-halter': 'Dumbbell_Bench_Press', 'crucifixo-halter': 'Dumbbell_Flyes', 'crossover': 'Cable_Crossover',
  'peck-deck': 'Butterfly', 'flexao': 'Pushups', 'puxada-frente': 'Wide-Grip_Lat_Pulldown', 'barra-fixa': 'Pullups',
  'remada-curvada': 'Bent_Over_Barbell_Row', 'remada-unilateral': 'One-Arm_Dumbbell_Row', 'remada-baixa': 'Seated_Cable_Rows',
  'pulldown-braco-reto': 'Straight-Arm_Pulldown', 'levantamento-terra': 'Barbell_Deadlift', 'desenv-halter': 'Seated_Dumbbell_Press',
  'desenv-barra': 'Standing_Military_Press', 'elevacao-lateral': 'Side_Lateral_Raise', 'elevacao-frontal': 'Front_Dumbbell_Raise',
  'crucifixo-inverso': 'Reverse_Flyes', 'face-pull': 'Face_Pull', 'encolhimento': 'Dumbbell_Shrug', 'remada-alta': 'Upright_Barbell_Row',
  'rosca-direta': 'Barbell_Curl', 'rosca-alternada': 'Dumbbell_Alternate_Bicep_Curl', 'rosca-martelo': 'Hammer_Curls',
  'rosca-scott': 'Preacher_Curl', 'rosca-polia': 'Standing_Biceps_Cable_Curl', 'triceps-pulley': 'Triceps_Pushdown',
  'triceps-corda': 'Triceps_Pushdown_-_Rope_Attachment', 'triceps-testa': 'Lying_Triceps_Press',
  'triceps-frances': 'Standing_Dumbbell_Triceps_Extension', 'mergulho': 'Dips_-_Triceps_Version',
  'agachamento-livre': 'Barbell_Full_Squat', 'leg-press': 'Leg_Press', 'cadeira-extensora': 'Leg_Extensions', 'hack': 'Hack_Squat',
  'afundo': 'Dumbbell_Lunges', 'bulgaro': 'Split_Squat_with_Dumbbells', 'mesa-flexora': 'Lying_Leg_Curls',
  'cadeira-flexora': 'Seated_Leg_Curl', 'stiff': 'Stiff-Legged_Barbell_Deadlift', 'elevacao-pelvica': 'Barbell_Hip_Thrust',
  'abducao': 'Thigh_Abductor', 'gluteo-polia': 'Glute_Kickback', 'panturrilha-pe': 'Standing_Calf_Raises',
  'panturrilha-sentado': 'Seated_Calf_Raise', 'abdominal-crunch': 'Crunches', 'prancha': 'Plank',
  'elevacao-pernas': 'Hanging_Leg_Raise', 'abdominal-polia': 'Cable_Crunch'
};
for (const e of window.EXERCICIOS) if (IMAGENS[e.id]) e.img = IMAGENS[e.id];

// Exercícios acrescentados após a análise de vídeos e da literatura (dez/2026).
window.EXERCICIOS.push(
  { id: 'crucifixo-inclinado', nome: 'Crucifixo Inclinado com Halteres', en: 'Incline Dumbbell Fly', grupo: 'Peito', equip: 'Halteres', img: 'Incline_Dumbbell_Flyes' },
  { id: 'remada-apoiada', nome: 'Remada Apoiada no Banco Inclinado', en: 'Chest-Supported Dumbbell Row', grupo: 'Costas', equip: 'Halteres', img: 'Incline_Bench_Pull' },
  { id: 'remada-cavalinho', nome: 'Remada Cavalinho', en: 'T-Bar Row', grupo: 'Costas', equip: 'Barra', img: 'T-Bar_Row_with_Handle' },
  { id: 'puxada-neutra', nome: 'Puxada com Triângulo', en: 'V-Bar Pulldown', grupo: 'Costas', equip: 'Polia', img: 'V-Bar_Pulldown' },
  { id: 'elevacao-lateral-polia', nome: 'Elevação Lateral na Polia', en: 'Cable Lateral Raise', grupo: 'Ombros', equip: 'Polia', img: 'Cable_Seated_Lateral_Raise' },
  { id: 'serie-ombro-3em1', nome: 'Série Combinada de Ombro (posterior + lateral + desenvolvimento)', en: 'Seated Dumbbell Shoulder Giant Set', grupo: 'Ombros', equip: 'Halteres', img: 'Seated_Dumbbell_Press' },
  { id: 'rosca-inclinada', nome: 'Rosca Inclinada com Halteres', en: 'Incline Dumbbell Curl', grupo: 'Bíceps', equip: 'Halteres', img: 'Incline_Dumbbell_Curl' },
  { id: 'rosca-drop-mecanico', nome: 'Rosca em Drop Set Mecânico', en: 'Mechanical Drop Set Curl', grupo: 'Bíceps', equip: 'Halteres', img: 'Incline_Dumbbell_Curl' },
  { id: 'triceps-acima-polia', nome: 'Tríceps Acima da Cabeça na Polia', en: 'Cable Overhead Triceps Extension', grupo: 'Tríceps', equip: 'Polia', img: 'Cable_Rope_Overhead_Triceps_Extension' },
  { id: 'agachamento-goblet', nome: 'Agachamento Goblet', en: 'Goblet Squat', grupo: 'Quadríceps', equip: 'Halteres', img: 'Goblet_Squat' },
  { id: 'agachamento-smith', nome: 'Agachamento no Smith', en: 'Smith Machine Squat', grupo: 'Quadríceps', equip: 'Máquina', img: 'Smith_Machine_Squat' },
  { id: 'terra-romeno', nome: 'Levantamento Terra Romeno', en: 'Romanian Deadlift', grupo: 'Posterior', equip: 'Barra', img: 'Romanian_Deadlift' },
  { id: 'panturrilha-legpress', nome: 'Panturrilha no Leg Press', en: 'Leg Press Calf Raise', grupo: 'Panturrilha', equip: 'Máquina', img: 'Calf_Press_On_The_Leg_Press_Machine' },
  { id: 'dead-bug', nome: 'Dead Bug', en: 'Dead Bug', grupo: 'Abdômen', equip: 'Peso corporal', img: 'Dead_Bug' },
  { id: 'pallof', nome: 'Pallof Press (antirrotação)', en: 'Pallof Press', grupo: 'Abdômen', equip: 'Polia', img: 'Pallof_Press' },
  { id: 'agachamento-banco', nome: 'Agachamento até o Banco', en: 'Box Squat', grupo: 'Quadríceps', equip: 'Halteres', img: 'Box_Squat' },
  { id: 'supino-inclinado-maquina', nome: 'Supino Inclinado na Máquina', en: 'Incline Chest Press Machine', grupo: 'Peito', equip: 'Máquina', img: 'Leverage_Incline_Chest_Press' },
  { id: 'ponte-gluteo', nome: 'Ponte de Glúteos no Chão', en: 'Glute Bridge', grupo: 'Glúteos', equip: 'Peso corporal', img: 'Butt_Lift_Bridge' },
  { id: 'cadeira-adutora', nome: 'Cadeira Adutora', en: 'Hip Adduction Machine', grupo: 'Adutores', equip: 'Máquina', img: 'Thigh_Adductor' },
  { id: 'prancha-lateral', nome: 'Prancha Lateral', en: 'Side Plank', grupo: 'Abdômen', equip: 'Peso corporal', img: 'Side_Bridge' },
  { id: 'supino-maquina', nome: 'Supino na Máquina', en: 'Chest Press Machine', grupo: 'Peito', equip: 'Máquina', img: 'Leverage_Chest_Press' },
  { id: 'desenv-maquina', nome: 'Desenvolvimento na Máquina', en: 'Shoulder Press Machine', grupo: 'Ombros', equip: 'Máquina', img: 'Leverage_Shoulder_Press' },
  { id: 'remada-articulada', nome: 'Remada Articulada com Apoio no Peito', en: 'Plate-Loaded Iso-Lateral Row', grupo: 'Costas', equip: 'Máquina', img: 'Leverage_Iso_Row' },
  { id: 'cardio-esteira', nome: 'Esteira (caminhada rápida ou trote)', en: 'Treadmill', grupo: 'Cardio', equip: 'Máquina', img: 'Walking_Treadmill' },
  { id: 'cardio-bike', nome: 'Bicicleta Ergométrica', en: 'Stationary Bike', grupo: 'Cardio', equip: 'Máquina', img: 'Bicycling_Stationary' },
  { id: 'cardio-eliptico', nome: 'Elíptico', en: 'Elliptical Trainer', grupo: 'Cardio', equip: 'Máquina', img: 'Elliptical_Trainer' },
  { id: 'cardio-remo', nome: 'Remo Ergômetro', en: 'Rowing Machine', grupo: 'Cardio', equip: 'Máquina', img: 'Rowing_Stationary' }
);

// Dicas de execução (texto próprio, baseado em técnica consensual e na literatura citada no app).
// Cada item: lista de dicas e, se houver, um alerta.
window.DICAS = {
  'supino-reto-barra': ['Escápulas juntas e para baixo, pés firmes no chão.', 'Desça a barra até a parte de baixo do peito, cotovelos a ~45–70° do tronco.', 'Empurre sem tirar o quadril do banco.'],
  'supino-inclinado-halter': ['Banco a 30–45°: mais inclinado que isso vira exercício de ombro.', 'Desça até sentir o peito alongar, halteres ao lado do peito.', 'Suba aproximando os halteres sem bater um no outro.'],
  'supino-reto-halter': ['Halteres descem até a altura do peito, com alongamento confortável.', 'Antebraços na vertical durante todo o movimento.', 'Ombros encaixados para trás, sem projetar para a frente no topo.'],
  'crucifixo-halter': ['Cotovelos levemente dobrados e fixos: o braço abre como um abraço.', 'Desça até sentir o peito alongar, sem forçar o ombro.', 'Faça deitado no banco, nunca sentado com o tronco reto.'],
  'crucifixo-inclinado': ['Banco a 30°, cotovelos levemente dobrados e fixos.', 'Abra até o peito alongar bem; é a parte que mais estimula o crescimento.', 'Suba até os halteres ficarem acima do peito, sem encostá-los.'],
  'crossover': ['Dê um passo à frente e incline levemente o tronco.', 'Leve as mãos para a frente e um pouco para baixo, cruzando à frente do corpo.', 'Volte devagar até sentir o peito alongar.'],
  'peck-deck': ['Ajuste o banco para os cotovelos ficarem na altura dos ombros, levemente dobrados.', 'Costas apoiadas, peito alto e pés firmes no chão. Se a máquina deixar, pegada com o polegar para cima.', 'Junte as alças devagar, sem bater, e controle a volta até alongar o peito: não deixe o peso puxar seus braços.'],
  'flexao': ['Corpo reto da cabeça aos calcanhares, abdômen firme.', 'Mãos um pouco mais abertas que os ombros, cotovelos a ~45°.', 'Desça até o peito quase tocar o chão.'],
  'puxada-frente': ['Puxe a barra até a parte de cima do peito, nunca atrás da nuca.', 'Leve os cotovelos para baixo e para trás, peito aberto.', 'Suba até os braços quase estenderem e sinta as costas alongarem.'],
  'puxada-neutra': ['Tronco levemente inclinado para trás, peito aberto.', 'Puxe o triângulo em direção ao peito levando os cotovelos para baixo.', 'Na volta, deixe os ombros subirem para alongar as costas.'],
  'barra-fixa': ['Comece com os braços estendidos e ombros ativos.', 'Suba até o queixo passar a barra, sem balançar.', 'Se não conseguir 6 repetições, use o graviton ou um elástico.'],
  'remada-curvada': ['Quadril para trás, tronco a ~45° e coluna neutra.', 'Puxe a barra em direção ao umbigo, cotovelos perto do corpo.', 'Não use o impulso do tronco para subir a barra.'],
  'remada-unilateral': ['Apoie mão e joelho no banco, costas retas.', 'Puxe o halter em direção ao quadril, não ao ombro.', 'Na descida, deixe o ombro descer para alongar as costas.'],
  'remada-apoiada': ['Peito apoiado no banco inclinado: tira a carga da lombar.', 'Puxe os halteres até o lado do tronco, juntando as escápulas.', 'Desça até os braços estenderem por completo.'],
  'remada-cavalinho': ['Joelhos levemente dobrados, coluna neutra.', 'Puxe a pegada em direção ao abdômen.', 'Não estenda o tronco para ajudar a subir.'],
  'remada-baixa': ['Tronco parado e reto: quem trabalha são as costas.', 'Puxe até a barriga, levando os cotovelos para trás.', 'Na volta, estenda os braços e deixe as escápulas se afastarem.'],
  'pulldown-braco-reto': ['Braços quase estendidos, tronco levemente inclinado.', 'Leve a barra até as coxas fazendo um arco.', 'Sinta o latíssimo; evite dobrar os cotovelos.'],
  'levantamento-terra': ['Barra encostada na canela, coluna neutra e peito aberto.', 'Empurre o chão com os pés, a barra sobe rente ao corpo.', 'Termine em pé com o quadril estendido, sem jogar o tronco para trás.'],
  'terra-romeno': ['Joelhos levemente dobrados e fixos; o movimento vem do quadril.', 'Leve o quadril para trás até sentir o posterior da coxa alongar.', 'Barra rente às pernas e coluna neutra o tempo todo.'],
  'stiff': ['Joelhos quase estendidos, quadril indo para trás.', 'Desça só até onde mantiver a coluna neutra.', 'Suba contraindo glúteos e posterior.'],
  'desenv-halter': ['Banco quase vertical, costas apoiadas.', 'Halteres descem até a altura das orelhas, cotovelos levemente à frente.', 'Suba sem bater os halteres e sem arquear a lombar.'],
  'desenv-barra': ['Abdômen e glúteos contraídos para não arquear a lombar.', 'A barra sobe em linha reta passando perto do rosto.', 'No topo, a cabeça "entra" entre os braços.'],
  'elevacao-lateral': ['Cotovelos levemente dobrados, tronco parado.', 'Suba até a altura dos ombros, braços um pouco à frente do corpo.', 'Desça devagar; se precisar balançar, o peso está alto.'],
  'elevacao-lateral-polia': ['Fique de lado para a polia, cabo passando à frente do corpo.', 'A polia mantém tensão também embaixo, onde o halter "alivia".', 'Suba até a altura do ombro e desça controlando.'],
  'elevacao-frontal': ['Tronco parado, suba até a altura dos ombros.', 'O peito e o desenvolvimento já trabalham bem a frente do ombro; use com moderação.', 'Desça devagar.'],
  'crucifixo-inverso': ['Tronco inclinado à frente ou peito apoiado no banco.', 'Abra os braços para os lados, cotovelos levemente dobrados.', 'Pense em levar os cotovelos para longe, sem juntar demais as escápulas.'],
  'face-pull': ['Polia na altura do rosto, corda com as duas mãos.', 'Puxe em direção à testa abrindo as mãos e girando para fora.', 'Ótimo para a parte de trás do ombro e para a postura.'],
  'serie-ombro-3em1': ['Sentado, mesmo par de halteres, sem descanso entre as partes.', '1) inclinado à frente: elevação para trás; 2) tronco reto: elevação lateral; 3) desenvolvimento. 10 repetições de cada.', 'Vai do mais fraco para o mais forte. Escolha o peso pela elevação lateral. Use 1 vez por semana, no fim do treino.'],
  'encolhimento': ['Braços estendidos, suba os ombros em direção às orelhas.', 'Segure 1 segundo em cima.', 'Não gire os ombros: é só subir e descer.'],
  'remada-alta': ['Pegada na largura dos ombros, cotovelos sobem à frente da barra.', 'Suba só até a altura do peito.', 'Se sentir o ombro pinçar, troque pela elevação lateral.'],
  'rosca-direta': ['Cotovelos colados ao corpo e parados.', 'Suba sem jogar o tronco para trás e desça até estender os braços por completo.', 'Pegada na largura dos ombros. Variar a largura só muda um pouco a sensação; o que faz crescer é progredir a carga.'],
  'rosca-alternada': ['Gire a palma para cima enquanto sobe.', 'Cotovelo parado ao lado do corpo.', 'Desça devagar e estenda o braço.'],
  'rosca-martelo': ['Pegada neutra (palmas viradas uma para a outra).', 'Trabalha também o braquiorradial, no antebraço.', 'Cotovelos parados, sem balanço.'],
  'rosca-inclinada': ['Banco a 45–60°, costas apoiadas e braços pendurados para trás do tronco.', 'Essa posição alonga o bíceps: estímulo forte para crescer.', 'Desça devagar até alongar bem, suba controlando e segure 1 segundo no topo. Use carga menor que na rosca em pé e não tire os ombros do banco.'],
  'rosca-drop-mecanico': ['Mesmo par de halteres, sem descanso: 8 repetições de cada posição.', '1) sentado com palmas para baixo; 2) inclinado com palmas para cima; 3) martelo sentado; 4) em pé com palmas para cima.', 'Troca da posição mais difícil para a mais fácil. Use como finalização, 1 a 2 séries.'],
  'rosca-scott': ['Axilas apoiadas no topo do banco.', 'Desça até quase estender o braço, sem soltar o peso embaixo.', 'Suba sem tirar os cotovelos do apoio.'],
  'rosca-polia': ['Cotovelos parados ao lado do corpo.', 'A polia mantém tensão no movimento todo.', 'Desça controlando até estender os braços.'],
  'triceps-pulley': ['Cotovelos colados ao corpo e parados.', 'Estenda os braços por completo e segure 1 segundo.', 'Suba só até o antebraço passar da horizontal.'],
  'triceps-corda': ['Cotovelos colados ao lado do corpo e parados: só o antebraço se move (é o erro mais comum).', 'Embaixo, abra a corda para os lados.', 'Volte devagar até o antebraço passar da horizontal.'],
  'triceps-acima-polia': ['De costas para a polia, braços acima da cabeça.', 'Com o braço acima da cabeça o tríceps cresceu cerca de 40% mais num estudo do que no pulley tradicional.', 'Cotovelos apontando para a frente; desça até alongar bem.'],
  'triceps-testa': ['Cotovelos apontando para o teto, sem abrir.', 'Desça a barra em direção à testa ou um pouco atrás da cabeça.', 'Use carga moderada para poupar os cotovelos.'],
  'triceps-frances': ['Halter atrás da cabeça, cotovelos apontando para cima.', 'Desça até alongar bem o tríceps.', 'Estenda os braços sem arquear a lombar.'],
  'mergulho': ['Tronco reto para focar no tríceps.', 'Desça até o braço ficar paralelo ao chão.', 'Se doer o ombro, troque pelo tríceps na polia.'],
  'agachamento-livre': ['Pés na largura dos ombros, pontas levemente para fora.', 'Joelhos acompanham a direção dos pés; desça até a coxa ficar paralela ou abaixo.', 'Peito aberto e coluna neutra; suba empurrando o chão.'],
  'agachamento-smith': ['Pés um pouco à frente da barra.', 'Desça fundo com o tronco mais reto que no agachamento livre.', 'Boa opção para treinar perto da falha com mais segurança.'],
  'agachamento-goblet': ['Segure o halter junto ao peito.', 'Desça entre as pernas, mantendo o tronco reto.', 'Ótimo para aprender o agachamento ou para treino curto.'],
  'leg-press': ['Lombar e quadril sempre apoiados no encosto.', 'Desça até onde o quadril não sair do banco.', 'Não trave os joelhos no topo.'],
  'cadeira-extensora': ['Ajuste o encosto para o joelho alinhar com o eixo da máquina.', 'A parte inicial (joelho dobrado) é a mais importante: não corte a descida.', 'Suba até quase estender e desça controlando.'],
  'hack': ['Costas apoiadas e pés no meio da plataforma.', 'Desça fundo controlando.', 'Empurre com o pé inteiro.'],
  'afundo': ['Passo longo, tronco reto.', 'Desça até o joelho de trás quase tocar o chão.', 'O joelho da frente acompanha a ponta do pé.'],
  'bulgaro': ['Pé de trás apoiado no banco, pé da frente bem à frente.', 'Tronco um pouco inclinado puxa mais glúteo; reto, mais quadríceps.', 'Desça devagar, uma perna por vez.'],
  'mesa-flexora': ['Quadril colado no banco.', 'Suba até o calcanhar chegar perto do glúteo.', 'Desça devagar até quase estender.'],
  'cadeira-flexora': ['Prefira à mesa flexora: sentado, o posterior trabalha mais alongado.', 'Num estudo, cresceu mais que na flexora deitada (cerca de 14% contra 9%).', 'Encosto bem ajustado e descida controlada.'],
  'elevacao-pelvica': ['Borda do banco na altura das escápulas; pés afastados de modo que, no topo, a canela fique na vertical.', 'Suba até o quadril ficar alinhado com o tronco, contraindo os glúteos e segurando 1 segundo.', 'Queixo para baixo e costelas fechadas, sem arquear a lombar.'],
  'abducao': ['Tronco levemente inclinado à frente para pegar mais glúteo.', 'Abra as pernas controlando.', 'Volte devagar.'],
  'gluteo-polia': ['Tronco apoiado, quadril estável.', 'Leve a perna para trás contraindo o glúteo.', 'Não arqueie a lombar no fim do movimento.'],
  'panturrilha-pe': ['Desça o calcanhar o máximo possível e segure 1 a 2 segundos embaixo.', 'A parte alongada é a que mais estimula a panturrilha.', 'Suba até a ponta dos pés.'],
  'panturrilha-sentado': ['Trabalha mais o sóleo (joelho dobrado).', 'Desça bem e segure embaixo.', 'Faça junto com a panturrilha em pé.'],
  'panturrilha-legpress': ['Só a ponta dos pés na plataforma.', 'Alongue bem embaixo e segure 1 a 2 segundos.', 'Não dobre os joelhos para ajudar.'],
  'abdominal-crunch': ['Enrole a coluna aproximando as costelas do quadril.', 'Não puxe o pescoço com as mãos.', 'Expire ao subir.'],
  'prancha': ['Corpo reto, glúteos e abdômen contraídos.', 'Não deixe o quadril cair nem subir.', 'Melhor 3 x 30 s bem feitos que 1 minuto torto.'],
  'elevacao-pernas': ['Pendurado, suba as pernas enrolando o quadril.', 'Sem balanço.', 'Se for difícil, faça com os joelhos dobrados.'],
  'abdominal-polia': ['Ajoelhado, corda junto à cabeça.', 'Enrole o tronco levando os cotovelos aos joelhos.', 'Quem dobra é a coluna, não o quadril.'],
  'dead-bug': ['Lombar colada no chão o tempo todo.', 'Estenda braço e perna opostos devagar.', 'Bom para o core com pouco risco.'],
  'pallof': ['De lado para a polia, segure o cabo junto ao peito.', 'Estique os braços à frente sem deixar o tronco girar.', 'Treina o abdômen para resistir à rotação.'],
  'agachamento-banco': ['Sente de leve no banco e levante, sem "desabar" sobre ele.', 'A altura do banco controla a profundidade: abaixe aos poucos se o joelho tolerar.', 'Comece sem peso; depois segure um halter junto ao peito.'],
  'supino-inclinado-maquina': ['Ajuste o banco para as alças ficarem na altura da parte de cima do peito.', 'Costas e escápulas apoiadas, sem tirar o quadril do banco.', 'Volte até sentir o peito alongar, sem bater o peso.'],
  'ponte-gluteo': ['Deitado, pés apoiados perto do quadril.', 'Suba o quadril contraindo os glúteos, sem arquear a lombar.', 'Quando ficar fácil, evolua para a elevação pélvica no banco.'],
  'cadeira-adutora': ['Costas apoiadas, abertura confortável.', 'Feche as pernas contra a resistência e volte devagar.', 'Não force a abertura além do que é confortável na virilha.'],
  'prancha-lateral': ['Antebraço sob o ombro, corpo em linha reta.', 'Iniciante: apoie os joelhos; avançado: apoie os pés.', 'Não deixe o quadril cair; conte o tempo de cada lado.'],
  'supino-maquina': ['Ajuste o banco para as alças ficarem na altura do meio do peito.', 'Costas apoiadas, empurre sem travar os cotovelos.', 'Volte devagar até sentir o peito alongar.'],
  'desenv-maquina': ['Ajuste o banco para as alças ficarem na altura dos ombros.', 'Costas apoiadas, empurre para cima sem arquear a lombar.', 'Desça controlando até a altura das orelhas.'],
  'remada-articulada': ['Peito apoiado no encosto: tira a carga da lombar e impede o "balanço" do tronco.', 'Puxe levando os cotovelos para trás e juntando as escápulas; na volta, deixe os braços estenderem e os ombros irem à frente para alongar as costas.', 'Pode puxar os dois lados juntos ou alternado. Alternado ajuda a corrigir diferença de força entre os lados. Anote a carga de um lado (anilhas por lado).'],
  'cardio-esteira': ['Intensidade moderada: dá para falar, mas não cantar.', 'Inclinação de 3 a 8% deixa a caminhada mais forte sem impacto de corrida.', 'Repetições = minutos. Na coluna da carga, anote a velocidade.'],
  'cardio-bike': ['Banco na altura do quadril; o joelho fica levemente dobrado embaixo.', 'Ritmo moderado e constante: dá para falar, mas não cantar.', 'Repetições = minutos. Na coluna da carga, anote o nível.'],
  'cardio-eliptico': ['Postura ereta, segure as alças sem se apoiar nelas.', 'Pouco impacto nos joelhos: boa opção para quem tem dor.', 'Repetições = minutos. Na coluna da carga, anote o nível.'],
  'cardio-remo': ['Empurre primeiro com as pernas, depois puxe com os braços.', 'Na volta, braços primeiro e depois as pernas.', 'Repetições = minutos. Na coluna da carga, anote o nível.']
};

// Programas prontos por objetivo. Cada item: [exId, séries, repMin, repMax, descanso, observação].
// Bases: ACSM 2009 (progressão; hipertrofia 6–12 RM com 1–2 min; resistência >15 reps com <90 s),
// ACSM 2009 sobre perda de peso (>250 min/sem de atividade moderada para perda relevante),
// OMS 2020 (150–300 min/sem de aeróbico moderado + força), Murphy et al. 2021 (déficit ≤ ~500 kcal/dia
// preserva mais massa magra), Schoenfeld et al. (volume semanal) e os estudos de comprimento muscular.
window.PROGRAMAS = [
  { id: 'massa', nome: 'Ganhar massa muscular', prefixo: 'Massa',
    resumo: 'Corpo inteiro 3x/semana, 6–12 repetições, 1–2 min de descanso, perto da falha (1–3 repetições de reserva). Cada músculo recebe ~9–12 séries por semana.',
    fichas: 'CORPO_INTEIRO' },
  { id: 'emagrecer', nome: 'Perder gordura', prefixo: 'Emagrecer',
    resumo: 'Musculação 3x/semana para manter a massa muscular + 20–30 min de cardio no fim. Complete 150–300 min de cardio moderado na semana (caminhada nos outros dias conta). Na dieta, um déficit de até ~500 kcal/dia preserva mais músculo.',
    fichas: [
      ['Emagrecer · A', [['leg-press', 3, 10, 12, 90], ['supino-maquina', 3, 10, 12, 75], ['puxada-frente', 3, 10, 12, 75], ['cadeira-flexora', 2, 12, 15, 60],
        ['elevacao-lateral', 2, 12, 15, 60], ['prancha', 2, 30, 45, 45, 'Repetições = segundos'], ['cardio-esteira', 1, 20, 30, 0, 'Repetições = minutos; ritmo moderado']]],
      ['Emagrecer · B', [['agachamento-goblet', 3, 10, 12, 90], ['remada-baixa', 3, 10, 12, 75], ['desenv-maquina', 3, 10, 12, 75], ['elevacao-pelvica', 3, 10, 12, 75],
        ['peck-deck', 2, 12, 15, 60], ['dead-bug', 2, 8, 10, 45, 'Por lado'], ['cardio-bike', 1, 20, 30, 0, 'Repetições = minutos; ritmo moderado']]],
      ['Emagrecer · C', [['agachamento-smith', 3, 10, 12, 90], ['terra-romeno', 3, 10, 12, 90, 'Comece leve'], ['supino-inclinado-halter', 3, 10, 12, 75], ['remada-unilateral', 3, 10, 12, 75, 'Por lado'],
        ['triceps-corda', 2, 12, 15, 60], ['rosca-martelo', 2, 12, 15, 60], ['cardio-eliptico', 1, 20, 30, 0, 'Repetições = minutos; ritmo moderado']]]
    ] },
  { id: 'resistencia', nome: 'Ganhar resistência', prefixo: 'Resistência',
    resumo: 'Cargas leves a moderadas (cerca de 40–60% do máximo), 15–20 repetições, descansos curtos (30–45 s), em sequência quase sem parar + 10–15 min de cardio. Melhora o fôlego muscular.',
    fichas: [
      ['Resistência · A', [['leg-press', 3, 15, 20, 45], ['supino-maquina', 3, 15, 20, 45], ['puxada-frente', 3, 15, 20, 45], ['cadeira-extensora', 2, 15, 20, 30],
        ['cadeira-flexora', 2, 15, 20, 30], ['elevacao-lateral', 2, 15, 20, 30], ['abdominal-crunch', 2, 15, 20, 30], ['cardio-remo', 1, 10, 15, 0, 'Repetições = minutos']]],
      ['Resistência · B', [['agachamento-goblet', 3, 15, 20, 45], ['remada-baixa', 3, 15, 20, 45], ['desenv-halter', 3, 15, 20, 45], ['elevacao-pelvica', 2, 15, 20, 30],
        ['triceps-corda', 2, 15, 20, 30], ['rosca-polia', 2, 15, 20, 30], ['prancha', 2, 30, 60, 30, 'Repetições = segundos'], ['cardio-bike', 1, 10, 15, 0, 'Repetições = minutos']]],
      ['Resistência · C', [['afundo', 3, 12, 15, 45, 'Por perna'], ['supino-reto-halter', 3, 15, 20, 45], ['puxada-neutra', 3, 15, 20, 45], ['cadeira-flexora', 2, 15, 20, 30],
        ['panturrilha-pe', 2, 15, 25, 30], ['pallof', 2, 12, 15, 30, 'Por lado'], ['face-pull', 2, 15, 20, 30], ['cardio-eliptico', 1, 10, 15, 0, 'Repetições = minutos']]]
    ] }
];

// Padrão de movimento e se o exercício é principal (composto). Usado para montar o treino por tempo.
window.CORPO_INTEIRO = {
  A: { nome: 'Corpo inteiro A', itens: [
    ['agachamento-livre', 1, 3, 6, 10, 120], ['supino-reto-barra', 1, 3, 6, 10, 120], ['puxada-frente', 1, 3, 8, 12, 90],
    ['terra-romeno', 1, 3, 8, 10, 120], ['elevacao-lateral', 2, 3, 12, 15, 60, 'panturrilha-pe'], ['panturrilha-pe', 3, 2, 10, 15, 45],
    ['triceps-acima-polia', 3, 2, 10, 15, 60, 'rosca-inclinada'], ['rosca-inclinada', 3, 2, 10, 15, 60]] },
  B: { nome: 'Corpo inteiro B', itens: [
    ['leg-press', 1, 3, 8, 12, 120], ['supino-inclinado-halter', 1, 3, 8, 12, 90], ['remada-apoiada', 1, 3, 8, 12, 90],
    ['cadeira-flexora', 1, 3, 10, 12, 90], ['desenv-halter', 2, 2, 8, 12, 90, 'crucifixo-inverso'], ['crucifixo-inverso', 2, 2, 12, 15, 60],
    ['rosca-martelo', 3, 2, 10, 12, 60, 'triceps-corda'], ['triceps-corda', 3, 2, 10, 15, 60]] },
  C: { nome: 'Corpo inteiro C', itens: [
    ['bulgaro', 1, 3, 8, 12, 90], ['elevacao-pelvica', 1, 3, 8, 12, 90], ['remada-baixa', 1, 3, 8, 12, 90],
    ['crucifixo-inclinado', 2, 3, 10, 15, 60, 'puxada-neutra'], ['puxada-neutra', 2, 2, 10, 12, 90],
    ['serie-ombro-3em1', 3, 2, 10, 10, 90, 'abdominal-polia'], ['abdominal-polia', 3, 2, 10, 15, 60], ['panturrilha-legpress', 3, 2, 10, 15, 45]] }
};

// Músculos trabalhados por exercício: [principais, secundários], do free-exercise-db (Unlicense).
// Gerado a partir das fotos de cada exercício; ao criar exercício novo com foto, acrescente aqui.
window.MUSCULOS = {"supino-reto-barra":[["chest"],["shoulders","triceps"]],"supino-inclinado-halter":[["chest"],["shoulders","triceps"]],"supino-reto-halter":[["chest"],["shoulders","triceps"]],"crucifixo-halter":[["chest"],[]],"crossover":[["chest"],["shoulders"]],"peck-deck":[["chest"],[]],"flexao":[["chest"],["shoulders","triceps"]],"puxada-frente":[["lats"],["biceps","middle back","shoulders"]],"barra-fixa":[["lats"],["biceps","middle back"]],"remada-curvada":[["middle back"],["biceps","lats","shoulders"]],"remada-unilateral":[["middle back"],["biceps","lats","shoulders"]],"remada-baixa":[["middle back"],["biceps","lats","shoulders"]],"pulldown-braco-reto":[["lats"],[]],"levantamento-terra":[["lower back"],["calves","forearms","glutes","hamstrings","lats","middle back","quadriceps","traps"]],"desenv-halter":[["shoulders"],["triceps"]],"desenv-barra":[["shoulders"],["triceps"]],"elevacao-lateral":[["shoulders"],[]],"elevacao-frontal":[["shoulders"],[]],"crucifixo-inverso":[["shoulders"],[]],"face-pull":[["shoulders"],["middle back"]],"encolhimento":[["traps"],[]],"remada-alta":[["shoulders"],["traps"]],"rosca-direta":[["biceps"],["forearms"]],"rosca-alternada":[["biceps"],["forearms"]],"rosca-martelo":[["biceps"],[]],"rosca-scott":[["biceps"],[]],"rosca-polia":[["biceps"],[]],"triceps-pulley":[["triceps"],[]],"triceps-corda":[["triceps"],[]],"triceps-testa":[["triceps"],[]],"triceps-frances":[["triceps"],[]],"mergulho":[["triceps"],["chest","shoulders"]],"agachamento-livre":[["quadriceps"],["calves","glutes","hamstrings","lower back"]],"leg-press":[["quadriceps"],["calves","glutes","hamstrings"]],"cadeira-extensora":[["quadriceps"],[]],"hack":[["quadriceps"],["calves","glutes","hamstrings"]],"afundo":[["quadriceps"],["calves","glutes","hamstrings"]],"bulgaro":[["quadriceps"],["glutes","hamstrings"]],"mesa-flexora":[["hamstrings"],[]],"cadeira-flexora":[["hamstrings"],[]],"stiff":[["hamstrings"],["glutes","lower back"]],"elevacao-pelvica":[["glutes"],["calves","hamstrings"]],"abducao":[["abductors"],["glutes"]],"gluteo-polia":[["glutes"],["hamstrings"]],"panturrilha-pe":[["calves"],[]],"panturrilha-sentado":[["calves"],[]],"abdominal-crunch":[["abdominals"],[]],"prancha":[["abdominals"],[]],"elevacao-pernas":[["abdominals"],[]],"abdominal-polia":[["abdominals"],[]],"crucifixo-inclinado":[["chest"],["shoulders"]],"remada-apoiada":[["middle back"],["lats","shoulders"]],"remada-cavalinho":[["middle back"],["biceps","lats"]],"puxada-neutra":[["lats"],["biceps","middle back","shoulders"]],"elevacao-lateral-polia":[["shoulders"],["middle back","traps"]],"serie-ombro-3em1":[["shoulders"],["triceps"]],"rosca-inclinada":[["biceps"],[]],"rosca-drop-mecanico":[["biceps"],[]],"triceps-acima-polia":[["triceps"],[]],"agachamento-goblet":[["quadriceps"],["calves","glutes","hamstrings","shoulders"]],"agachamento-smith":[["quadriceps"],["calves","glutes","hamstrings","lower back"]],"terra-romeno":[["hamstrings"],["calves","glutes","lower back"]],"panturrilha-legpress":[["calves"],[]],"dead-bug":[["abdominals"],[]],"pallof":[["abdominals"],["chest","shoulders","triceps"]],"agachamento-banco":[["quadriceps"],["adductors","calves","glutes","hamstrings","lower back"]],"supino-inclinado-maquina":[["chest"],["shoulders","triceps"]],"ponte-gluteo":[["glutes"],["hamstrings"]],"cadeira-adutora":[["adductors"],["glutes","hamstrings"]],"prancha-lateral":[["abdominals"],["shoulders"]],"supino-maquina":[["chest"],["shoulders","triceps"]],"desenv-maquina":[["shoulders"],["triceps"]],"remada-articulada":[["lats"],["biceps","middle back"]],"cardio-esteira":[["quadriceps"],["calves","glutes","hamstrings"]],"cardio-bike":[["quadriceps"],["calves","glutes","hamstrings"]],"cardio-eliptico":[["quadriceps"],["calves","glutes","hamstrings"]],"cardio-remo":[["quadriceps"],["biceps","calves","glutes","hamstrings","lower back","middle back"]]};
