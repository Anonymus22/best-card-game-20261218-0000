// Card definitions for MOONPETAL DUEL: elements, creatures and spells.
// Every name, rule and picture below is original to this game.

// Four elements, told apart by colour AND shape, never by text alone:
// sun is a gold disc, moon a violet crescent, rain a blue droplet,
// leaf a green leaf. The shape is drawn as inline SVG by render.js.
export const ELEMENTS = {
  sun:  { label: 'SUN',  color: '#ffb02e', deep: '#8a4d00', shape: 'disc' },
  moon: { label: 'MOON', color: '#9b7bff', deep: '#3d2a7a', shape: 'crescent' },
  rain: { label: 'RAIN', color: '#38b6e8', deep: '#0d4d6e', shape: 'drop' },
  leaf: { label: 'LEAF', color: '#57c84d', deep: '#1e5c1a', shape: 'leaf' },
};

// kind: 'spirit' enters a lane and can attack; 'spell' resolves at once.
// target: 'none' | 'enemy' (spirit or rival hero) | 'ally' (own spirit)
export const CARD_LIBRARY = [
  { id: 'sun-sprite',  name: 'Sun Sprite',   element: 'sun',  kind: 'spirit', cost: 1, atk: 2, hp: 1,
    text: 'A spark with wings. Stings first, asks later.', art: 'sprite' },
  { id: 'dawn-fox',    name: 'Dawn Fox',     element: 'sun',  kind: 'spirit', cost: 3, atk: 4, hp: 3,
    text: 'Runs the first light across the garden wall.', art: 'fox' },
  { id: 'ember-turtle', name: 'Ember Turtle', element: 'sun', kind: 'spirit', cost: 4, atk: 3, hp: 7,
    text: 'Slow, warm, and very hard to argue with.', art: 'turtle' },
  { id: 'moon-moth',   name: 'Moon Moth',    element: 'moon', kind: 'spirit', cost: 2, atk: 3, hp: 2,
    text: 'Follows a light only it can see.', art: 'moth' },
  { id: 'night-owl',   name: 'Night Owl',    element: 'moon', kind: 'spirit', cost: 3, atk: 3, hp: 4,
    text: 'Counts every petal. Twice.', art: 'owl' },
  { id: 'star-whale',  name: 'Star Whale',   element: 'moon', kind: 'spirit', cost: 6, atk: 7, hp: 7,
    text: 'It swims the sky and hums in low notes.', art: 'whale' },
  { id: 'rain-frog',   name: 'Rain Frog',    element: 'rain', kind: 'spirit', cost: 1, atk: 1, hp: 3,
    text: 'Croaks exactly when thunder would.', art: 'frog' },
  { id: 'brook-serpent', name: 'Brook Serpent', element: 'rain', kind: 'spirit', cost: 4, atk: 5, hp: 4,
    text: 'The stream, deciding to have opinions.', art: 'serpent' },
  { id: 'mist-heron',  name: 'Mist Heron',   element: 'rain', kind: 'spirit', cost: 3, atk: 4, hp: 2,
    text: 'Stands still until the moment is ripe.', art: 'heron' },
  { id: 'sprout-bear', name: 'Sprout Bear',  element: 'leaf', kind: 'spirit', cost: 2, atk: 2, hp: 4,
    text: 'A nap, a snack, then a small earthquake.', art: 'bear' },
  { id: 'vine-deer',   name: 'Vine Deer',    element: 'leaf', kind: 'spirit', cost: 4, atk: 4, hp: 5,
    text: 'Antlers in full bloom, temper in full leaf.', art: 'deer' },
  { id: 'old-gardener', name: 'Old Gardener', element: 'leaf', kind: 'spirit', cost: 5, atk: 5, hp: 6,
    text: 'Has pruned a thousand duels. Yours is next.', art: 'gardener' },
  { id: 'petal-bolt',  name: 'Petal Bolt',   element: 'sun',  kind: 'spell', cost: 2, target: 'enemy', amount: 3,
    text: 'Deal 3 damage to a spirit or the rival.', art: 'bolt' },
  { id: 'moon-veil',   name: 'Moon Veil',    element: 'moon', kind: 'spell', cost: 2, target: 'ally', amount: 3,
    text: 'Give a spirit +0/+3 and a moon shield.', art: 'veil' },
  { id: 'rain-shower', name: 'Rain Shower',  element: 'rain', kind: 'spell', cost: 2, target: 'none', amount: 4,
    text: 'Heal your hero for 4. Draw a card.', art: 'shower' },
  { id: 'vine-surge',  name: 'Vine Surge',   element: 'leaf', kind: 'spell', cost: 2, target: 'ally', amount: 2,
    text: 'Give a spirit +2/+2.', art: 'surge' },
  { id: 'starfall',    name: 'Starfall',     element: 'moon', kind: 'spell', cost: 4, target: 'enemy', amount: 5,
    text: 'Deal 5 damage to a spirit or the rival.', art: 'starfall' },
  { id: 'seed-drift',  name: 'Seed Drift',   element: 'leaf', kind: 'spell', cost: 1, target: 'none', amount: 2,
    text: 'Draw 2 cards.', art: 'seeds' },
];

export function cardById(id) {
  for (const card of CARD_LIBRARY) if (card.id === id) return card;
  return CARD_LIBRARY[0];
}

// A 24-card deck: two copies of the cheap spirits and spells, one of the rest.
export function buildDeckRecipe() {
  const recipe = [];
  for (const card of CARD_LIBRARY) {
    recipe.push(card.id);
    if (card.cost <= 3) recipe.push(card.id);
  }
  return recipe;
}

export function elementBeats(attackerElement, defenderElement) {
  // The garden wheel: sun dries rain, rain feeds leaf, leaf shades moon,
  // moon eclipses sun. A spirit striking its prey deals +1 damage.
  const prey = { sun: 'rain', rain: 'leaf', leaf: 'moon', moon: 'sun' };
  return prey[attackerElement] === defenderElement;
}
