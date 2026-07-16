export const EXERCISE_CATEGORIES = [
  {
    name: 'Peito',
    exercises: ['Supino Reto', 'Supino Inclinado', 'Supino com Halteres', 'Peck Deck', 'Cross Over', 'Flexão de Braço', 'Crucifixo Reto', 'Dips (Paralelas)', 'Supino Declinado']
  },
  {
    name: 'Costas',
    exercises: ['Puxada Frontal', 'Remada Curvada', 'Remada Baixa', 'Pull Down', 'Barra Fixa', 'Pullover', 'Levantamento Terra', 'Remada Serrote (Unilateral)', 'Remada Cavalinho']
  },
  {
    name: 'Pernas',
    exercises: ['Agachamento Livre', 'Leg Press', 'Cadeira Extensora', 'Mesa Flexora', 'Cadeira Flexora', 'Agachamento Búlgaro', 'Elevação Pélvica', 'Stiff', 'Passada (Afundo)', 'Agachamento Hack', 'Cadeira Abdutora', 'Cadeira Adutora', 'Panturrilha Sentado', 'Panturrilha em Pé']
  },
  {
    name: 'Ombros',
    exercises: ['Desenvolvimento com Halteres', 'Desenvolvimento Barra', 'Elevação Lateral', 'Elevação Frontal', 'Crucifixo Inverso', 'Face Pull', 'Elevação Lateral Polia', 'Arnold Press', 'Encolhimento']
  },
  {
    name: 'Bíceps',
    exercises: ['Rosca Direta', 'Rosca Alternada', 'Rosca Scott', 'Rosca Concentrada', 'Rosca Martelo', 'Rosca Inclinada Halteres', 'Rosca Spider', 'Rosca Inversa']
  },
  {
    name: 'Tríceps',
    exercises: ['Tríceps Pulley', 'Tríceps Corda', 'Tríceps Testa', 'Tríceps Francês', 'Mergulho', 'Tríceps Coice', 'Tríceps Banco', 'Tríceps Unilateral Polia']
  },
  {
    name: 'Abdômen',
    exercises: ['Abdominal Supra', 'Abdominal Infra', 'Prancha', 'Abdominal Oblíquo', 'Russian Twist', 'Abdominal na Polia', 'Elevação de Pernas Suspenso', 'Abdominal Roda']
  }
];

export const PREDEFINED_WORKOUTS = [
  {
    name: 'Treino A (Push)',
    description: 'Foco em Peito, Ombros e Tríceps',
    exercises: [
      { name: 'Supino Reto', sets: 4, reps: 10 },
      { name: 'Supino Inclinado', sets: 3, reps: 12 },
      { name: 'Desenvolvimento com Halteres', sets: 3, reps: 12 },
      { name: 'Elevação Lateral', sets: 4, reps: 15 },
      { name: 'Tríceps Pulley', sets: 3, reps: 15 },
      { name: 'Tríceps Corda', sets: 3, reps: 15 }
    ]
  },
  {
    name: 'Treino B (Pull)',
    description: 'Foco em Costas e Bíceps',
    exercises: [
      { name: 'Puxada Frontal', sets: 4, reps: 12 },
      { name: 'Remada Curvada', sets: 4, reps: 10 },
      { name: 'Pull Down', sets: 3, reps: 15 },
      { name: 'Crucifixo Inverso', sets: 3, reps: 15 },
      { name: 'Rosca Direta', sets: 4, reps: 12 },
      { name: 'Rosca Alternada', sets: 3, reps: 12 }
    ]
  },
  {
    name: 'Treino C (Legs)',
    description: 'Foco em Pernas e Abdômen',
    exercises: [
      { name: 'Agachamento Livre', sets: 4, reps: 10 },
      { name: 'Leg Press', sets: 4, reps: 12 },
      { name: 'Cadeira Extensora', sets: 3, reps: 15 },
      { name: 'Mesa Flexora', sets: 3, reps: 15 },
      { name: 'Panturrilha em Pé', sets: 4, reps: 20 },
      { name: 'Prancha', sets: 3, reps: 60 }
    ]
  }
];
