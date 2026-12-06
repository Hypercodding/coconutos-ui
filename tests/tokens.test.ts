import { describe, expect, it } from 'vitest';
import { color, colorVar, kebab, palette, tokens } from '../src/tokens';

describe('tokens', () => {
  it('keeps the brand rules', () => {
    expect(color.primary).toBe('#121A16');
    expect(color.accent).toBe('#3F6212');
    expect(color.ai).toBe(palette.violet700);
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
