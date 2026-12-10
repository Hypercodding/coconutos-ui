import { describe, expect, it } from 'vitest';
import { color, colorVar, kebab, palette, tokens } from '../src/tokens';

describe('tokens', () => {
  it('keeps the brand rules', () => {
    // Brand book v1: ink, paper, chartreuse signal. Chartreuse fills carry ink text.
    expect(palette.ink).toBe('#0B0B0A');
    expect(palette.paper).toBe('#FAFAF7');
    expect(palette.signal).toBe('#C8F04A');
    expect(color.primary).toBe(palette.signal);
    expect(color.primaryText).toBe(palette.ink);
    expect(color.text).toBe(palette.ink);
    expect(color.bgPage).toBe(palette.paper);
    // Chartreuse is never text: no text token may use it.
    for (const [k, v] of Object.entries(color)) if (k.startsWith('text')) expect(v).not.toBe(palette.signal);
    // Violet stays reserved for AI.
    expect(color.ai).toBe(palette.violet700);
    expect(tokens.font.sans.startsWith('Geist')).toBe(true);
    expect(tokens.font.mono.startsWith("'Geist Mono'")).toBe(true);
    expect(tokens.size.sidebar).toBe('240px');
    expect(tokens.size.content).toBe('1280px');
  });
  it('maps names to CSS variables', () => {
    expect(kebab('textMuted')).toBe('text-muted');
    expect(colorVar('accentSoft')).toBe('var(--cos-color-accent-soft)');
  });
  it('uses valid hex colours in the palette', () => {
    for (const v of Object.values(palette)) expect(v).toMatch(/^#[0-9A-F]{6}$/);
  });
  it('orders layers', () => {
    const z = tokens.zIndex;
    expect(z.dropdown).toBeLessThan(z.drawer);
    expect(z.drawer).toBeLessThan(z.dialog);
    expect(z.dialog).toBeLessThan(z.toast);
    expect(z.toast).toBeLessThan(z.tooltip);
  });
});
