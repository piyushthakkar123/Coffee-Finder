// Colours live in styles.css ([data-theme="..."]); swatch = [background, accent, highlight] for the picker.
export const THEMES = [
  { id: 'matcha',   name: 'Matcha',        swatch: ['#eef2e3', '#3f7d3a', '#d8e86a'] },
  { id: 'espresso', name: 'Espresso',      swatch: ['#17100d', '#e0a458', '#8c3b2a'] },
  { id: 'berry',    name: 'Berry cold brew', swatch: ['#f6edf3', '#b1306e', '#3f2a8c'] },
  { id: 'ocean',    name: 'Iced ocean',    swatch: ['#e6f1f5', '#0f7c9d', '#ff8a5b'] },
  { id: 'dusk',     name: 'Dusk latte',    swatch: ['#2b1636', '#ff7a59', '#ffd166'] },
];

export const TAGS = ['specialty', 'wifi', 'vegan', 'outdoor seating', 'pet friendly', 'roastery', 'cold brew', 'filter coffee', 'breakfast', 'takeaway'];
export const PRICE = ['', '₹', '₹₹', '₹₹₹'];

// Gives each shop its own cup colour, so the list never looks like one repeated block.
export const chipHue = (name) => [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);
