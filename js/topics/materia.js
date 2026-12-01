// All child-facing content for this topic. To match the school notebook, edit
// `name` (what is shown); `aliases` lists other names used for the same change.
window.TOPICS = window.TOPICS || {};
window.TOPICS.materia = {
  id: 'materia',
  title: 'La materia',
  states: {
    solido: { name: 'Sólido', emoji: '🧊', rule: 'Tiene forma propia.',
      examples: [['hielo', 'El hielo', '🧊'], ['piedra', 'La piedra', '🪨'], ['lapiz', 'El lápiz', '✏️']] },
    liquido: { name: 'Líquido', emoji: '💧', rule: 'Toma la forma del recipiente.',
      examples: [['agua', 'El agua', '💧'], ['leche', 'La leche', '🥛'], ['jugo', 'El jugo', '🧃']] },
    gas: { name: 'Gaseoso', emoji: '💨', rule: 'Llena todo el espacio.',
      examples: [['aire', 'El aire', '🌬️'], ['vapor', 'El vapor de agua', '♨️'], ['helio', 'El helio de un globo', '🎈']] }
  },
  changes: [
    { id: 'fusion', name: 'Fusión', aliases: [], from: 'solido', to: 'liquido', heat: 'gana',
      emoji: '🍦', example: 'Un helado se derrite.' },
    { id: 'solidificacion', name: 'Solidificación', aliases: [], from: 'liquido', to: 'solido', heat: 'pierde',
      emoji: '🧊', example: 'El agua se congela.' },
    { id: 'evaporacion', name: 'Evaporación', aliases: [], from: 'liquido', to: 'gas', heat: 'gana',
      emoji: '☀️', example: 'Un charco se seca al sol.' },
    { id: 'condensacion', name: 'Condensación', aliases: [], from: 'gas', to: 'liquido', heat: 'pierde',
      emoji: '🥤', example: 'Salen gotitas en un vaso frío.' },
    { id: 'sublimacion', name: 'Sublimación', aliases: [], from: 'solido', to: 'gas', heat: 'gana',
      emoji: '🌫️', example: 'El hielo seco se vuelve gas.' },
    { id: 'deposicion', name: 'Deposición', aliases: ['Sublimación inversa'], from: 'gas', to: 'solido', heat: 'pierde',
      emoji: '❄️', example: 'El vapor se vuelve escarcha.' }
  ],
  heat: { gana: ['🔥', 'Gana calor'], pierde: ['❄️', 'Pierde calor'] },
  steamNote: 'La nube blanca son gotitas. El vapor no se ve.'
};
