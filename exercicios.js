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
