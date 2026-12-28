export const categories = [
  'Flirty', 'Spicy', 'Hot', 'Hardcore – Wünsche & Nähe', 'Wahrheit – Spicy',
  'Action Mode – Positionen', 'Action Mode – Positions-Challenges',
  'Action Mode – Intensität & Spiel', 'Action Mode – Zusatz-Challenges'
];

export const levels = ['Zärtlich', 'Flirty', 'Hot', 'Sehr intensiv'];

// Tasks are deliberately kept separate from the interface so they can be extended.
export const tasks = [
  { id: 'f1', title: 'Kompliment', description: 'Schenke einer Person ein ehrliches Kompliment.', category: categories[0], level: 1, type: 'pflicht' },
  { id: 'f2', title: 'Augenblick', description: 'Haltet für zehn Sekunden Blickkontakt, wenn ihr beide möchtet.', category: categories[0], level: 2, type: 'pflicht' },
  { id: 's1', title: 'Wunschkonzert', description: 'Verrate, welche Art von Date du besonders aufregend findest.', category: categories[1], level: 2, type: 'wahrheit' },
  { id: 's2', title: 'Ein kleiner Tanz', description: 'Tanze zu einem Lied deiner Wahl. Alle dürfen mitmachen.', category: categories[1], level: 2, type: 'pflicht' },
  { id: 'h1', title: 'Knistern', description: 'Erzähle von einem Moment, in dem es zwischen zwei Menschen geknistert hat.', category: categories[2], level: 3, type: 'wahrheit' },
  { id: 'h2', title: 'Nähe wählen', description: 'Frage nach einer Umarmung. Ein Nein ist immer willkommen.', category: categories[2], level: 3, type: 'pflicht' },
  { id: 'n1', title: 'Deine Grenzen', description: 'Teile eine Grenze oder ein Bedürfnis, das dir wichtig ist – nur wenn du möchtest.', category: categories[3], level: 4, type: 'wahrheit' },
  { id: 'n2', title: 'Wunsch für später', description: 'Beschreibe eine Form von Nähe, die du dir wünschen würdest.', category: categories[3], level: 4, type: 'wahrheit' },
  { id: 'w1', title: 'Erster Eindruck', description: 'Was ist dir an einer Person hier zuerst aufgefallen?', category: categories[4], level: 1, type: 'wahrheit' },
  { id: 'w2', title: 'Geheimes Talent', description: 'Welche unerwartete Eigenschaft findest du besonders anziehend?', category: categories[4], level: 3, type: 'wahrheit' },
  { id: 'a1', title: 'Seite an Seite', description: 'Setzt euch nebeneinander und genießt einen ruhigen Moment, sofern alle einverstanden sind.', category: categories[5], level: 1, type: 'action' },
  { id: 'a2', title: 'Gegenüber', description: 'Setzt euch bequem gegenüber und tauscht einen freundlichen Blick aus.', category: categories[5], level: 2, type: 'action' },
  { id: 'p1', title: 'Platzwechsel', description: 'Wechselt freiwillig die Plätze und erzählt, was euch an der neuen Perspektive gefällt.', category: categories[6], level: 2, type: 'action' },
  { id: 'p2', title: 'Spiegelbild', description: 'Spiegelt abwechselnd für eine halbe Minute die Bewegungen der anderen Person.', category: categories[6], level: 3, type: 'action' },
  { id: 'i1', title: 'Tempo wechseln', description: 'Bewegt euch zu einem Lied erst langsam und dann etwas schneller – ganz wie es angenehm ist.', category: categories[7], level: 2, type: 'action' },
  { id: 'i2', title: 'Rollenwechsel', description: 'Eine Person wählt ein Lied, dann übernimmt die nächste Person.', category: categories[7], level: 3, type: 'action' },
  { id: 'z1', title: 'Wohlfühl-Check-in', description: 'Fragt einander, ob sich gerade alle wohlfühlen und etwas ändern möchten.', category: categories[8], level: 1, type: 'action' },
  { id: 'z2', title: 'Gemeinsamer Moment', description: 'Findet eine freiwillige Geste, mit der sich alle Beteiligten wohlfühlen.', category: categories[8], level: 4, type: 'action' }
];

export function eligibleTasks(allTasks, selectedCategories, selectedLevels, type = 'zufall') {
  return allTasks.filter(task => selectedCategories.includes(task.category) &&
    selectedLevels.includes(task.level) && (type === 'zufall' || task.type === type));
}

export function drawTask(pool, previousId, random = Math.random) {
  if (!pool.length) return null;
  const alternatives = pool.filter(task => task.id !== previousId);
  const choices = alternatives.length ? alternatives : pool;
  return choices[Math.floor(random() * choices.length)];
}

export function drawPlayer(players, random = Math.random) {
  return players.length ? players[Math.floor(random() * players.length)] : '';
}
