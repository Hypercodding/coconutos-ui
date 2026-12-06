/**
 * Tiny syntax highlighter for TSX, CSS and shell snippets. Runs at build time on the server,
 * so the site ships no highlighting library. Good enough for docs; not a full parser.
 */
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const KEYWORDS = new Set(
  'import from export default function return const let var if else for of in new type interface extends as async await use client true false null undefined typeof keyof'.split(' '),
);

const TOKEN = new RegExp(
  [
    String.raw`(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/|(?<=^|\s)#[^\n]*)`,
    String.raw`(?<string>'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|\`(?:[^\`\\]|\\.)*\`)`,
    String.raw`(?<tag></?[A-Za-z][\w.]*)`,
    String.raw`(?<number>\b\d[\d_.]*\b)`,
    String.raw`(?<word>[A-Za-z_$][\w$]*)`,
  ].join('|'),
  'gm',
);

export function highlight(code: string, lang: string = 'tsx'): string {
  if (lang === 'text' || lang === 'txt') return esc(code);
  let out = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const i = m.index ?? 0;
    out += esc(code.slice(last, i));
    last = i + m[0].length;
    const g = m.groups!;
    const t = m[0];
    if (g.comment) {
      // '#' starts a comment only in shell / CSS hex would break it, so limit to shell.
      if (t.startsWith('#') && lang !== 'bash' && lang !== 'sh') out += esc(t);
      else out += `<span class="tk-c">${esc(t)}</span>`;
    } else if (g.string) out += `<span class="tk-s">${esc(t)}</span>`;
    else if (g.tag) out += `${esc(t.startsWith('</') ? '</' : '<')}<span class="tk-t">${esc(t.replace(/^<\/?/, ''))}</span>`;
    else if (g.number) out += `<span class="tk-n">${esc(t)}</span>`;
    else if (KEYWORDS.has(t)) out += `<span class="tk-k">${esc(t)}</span>`;
    else if (lang !== 'bash' && /^[A-Z]/.test(t)) out += `<span class="tk-t">${esc(t)}</span>`;
    else out += esc(t);
  }
  return out + esc(code.slice(last));
}
