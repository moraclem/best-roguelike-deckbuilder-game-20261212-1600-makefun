// map.js — the branching stair: 14 floors of rooms ending at the Tide Maw.
// Each node links upward to 1-2 rooms on the next floor, so the road ahead is
// a real choice between fights, elites, rest, shops and strange events.

export const NODE_INFO = {
  fight: { icon: '⚔', label: 'Fight', colour: '#e07a5f' },
  elite: { icon: '☠', label: 'Elite', colour: '#d64545' },
  rest:  { icon: '☾', label: 'Rest', colour: '#81b29a' },
  shop:  { icon: '⚖', label: 'Shop', colour: '#f2cc8f' },
  event: { icon: '?', label: 'Event', colour: '#9b8cd9' },
  boss:  { icon: '♆', label: 'THE TIDE MAW', colour: '#ff5964' },
  start: { icon: '☀', label: 'The Landing', colour: '#ffd166' },
};

export const MAP_FLOORS = 14;

/** Build one run's map. Nodes carry x/y for drawing; edges point upward. */
export function buildMap(rng) {
  const floors = [];
  for (let floor = 0; floor < MAP_FLOORS; floor++) {
    const width = floor === MAP_FLOORS - 1 ? 1 : rng.int(2, 4);
    const row = [];
    for (let col = 0; col < width; col++) {
      row.push({
        id: `${floor}-${col}`, floor, col,
        x: 0.5 + (col - (width - 1) / 2) * 0.25 + (rng.next() - 0.5) * 0.045,
        type: 'fight', next: [], visited: false,
      });
    }
    floors.push(row);
  }
  // Link each node to the nearest one or two nodes above it.
  for (let floor = 0; floor < MAP_FLOORS - 1; floor++) {
    for (const node of floors[floor]) {
      const above = floors[floor + 1].slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(above[0].id);
      if (above[1] && rng.chance(0.45)) node.next.push(above[1].id);
    }
    // No orphan rooms: every node above needs at least one road into it.
    for (const target of floors[floor + 1]) {
      if (!floors[floor].some(n => n.next.includes(target.id))) {
        const nearest = floors[floor].slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  // Room types: gentle first floors, a rest before the boss, elites pay relics.
  for (let floor = 0; floor < MAP_FLOORS; floor++) {
    for (const node of floors[floor]) {
      if (floor === MAP_FLOORS - 1) node.type = 'boss';
      else if (floor === MAP_FLOORS - 2) node.type = 'rest';
      else if (floor === 0) node.type = 'fight';
      else {
        const roll = rng.next();
        node.type = roll < 0.52 ? 'fight' : roll < 0.64 ? 'event' : roll < 0.76 ? 'elite'
          : roll < 0.88 ? 'rest' : 'shop';
        if (floor < 3 && node.type === 'elite') node.type = 'fight';
      }
    }
  }
  return { floors, byId: Object.fromEntries(floors.flat().map(n => [n.id, n])) };
}

/** The three reaches of the tower, named on the map so progress reads at a glance. */
export function reachName(floor) {
  return floor < 5 ? 'I · The Flooded Steps' : floor < 10 ? 'II · The Gull Galleries' : 'III · The Dark Above';
}
