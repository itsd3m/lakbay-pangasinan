/**
 * Colour tokens, mirrored from src/styles/tokens.css so they can be listed in the design-system page.
 * In components, always use the CSS variable (e.g. `var(--color-primary)`), never the hex value.
 */
export interface ColorToken {
  name: string;
  cssVar: string;
  hex: string;
  usage: string;
}

export const colorGroups: { title: string; tokens: ColorToken[] }[] = [
  {
    title: 'Brand',
    tokens: [
      { name: 'Primary', cssVar: '--color-primary', hex: '#1E3A64', usage: 'Buttons, links, active navigation' },
      { name: 'Primary hover', cssVar: '--color-primary-hover', hex: '#172E50', usage: 'Hover state of primary controls' },
      { name: 'Primary soft', cssVar: '--color-primary-soft', hex: '#E3E9F3', usage: 'Hover backgrounds, selected chips' },
      { name: 'Accent', cssVar: '--color-accent', hex: '#C8962E', usage: 'Decorative lines and icons only' },
      { name: 'Accent text', cssVar: '--color-accent-text', hex: '#8A5F0C', usage: 'Gold text on light backgrounds (passes AA)' },
      { name: 'Accent soft', cssVar: '--color-accent-soft', hex: '#F7EBD3', usage: 'Highlight panels' },
    ],
  },
  {
    title: 'Neutrals',
    tokens: [
      { name: 'Ink', cssVar: '--color-ink', hex: '#121C2E', usage: 'Headings' },
      { name: 'Body', cssVar: '--color-body', hex: '#4A5568', usage: 'Paragraph text' },
      { name: 'Muted', cssVar: '--color-muted', hex: '#5F6B80', usage: 'Captions, metadata' },
      { name: 'Border', cssVar: '--color-border', hex: '#DFE5EE', usage: 'Card and input borders' },
      { name: 'Background', cssVar: '--color-background', hex: '#F5F7FB', usage: 'Page background' },
      { name: 'Surface', cssVar: '--color-surface', hex: '#FFFFFF', usage: 'Cards, header, inputs' },
    ],
  },
  {
    title: 'Categories',
    tokens: [
      { name: 'Natural', cssVar: '--color-natural', hex: '#1F7A4F', usage: 'Natural sites badge' },
      { name: 'Historical', cssVar: '--color-historical', hex: '#1E3A64', usage: 'Historical sites badge' },
      { name: 'Religious', cssVar: '--color-religious', hex: '#8A5F0C', usage: 'Religious sites badge' },
    ],
  },
];
