export function h(tag, atr = {}, ...dz) {
  const [t, ...kl] = tag.split('.'); const e = document.createElement(t || 'div'); if (kl.length) e.className = kl.join(' ');
  for (const [k, v] of Object.entries(atr || {})) {
    if (k.startsWith('aria-') && typeof v === 'boolean') { e.setAttribute(k, String(v)); continue; }
    if (v == null || v === false) continue;
    if (k === 'html') e.innerHTML = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value') e.value = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const d of dz.flat(3)) if (d != null && d !== false) e.append(d.nodeType ? d : String(d));
  return e;
}
export const $ = (s, w = document) => w.querySelector(s);
const SUB = '₀₁₂₃₄₅₆₇₈₉', SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '+': '⁺', '−': '⁻', '-': '⁻' };
export const tekst = html => { const d = document.createElement('div'); d.innerHTML = html.replace(/<sub>(.*?)<\/sub>/g, (_, x) => x.replace(/\d/g, c => SUB[c])).replace(/<sup>(.*?)<\/sup>/g, (_, x) => [...x].map(c => SUP[c] || c).join('')); return d.textContent; };
let zg = 0;
export function powiadom(t, akcja) { const p = $('#powiadomienie'); p.replaceChildren(h('span', {}, t), akcja ? h('button', { onclick: akcja[1] }, akcja[0]) : ''); p.classList.add('jest'); clearTimeout(zg); if (!akcja) zg = setTimeout(() => p.classList.remove('jest'), 3200); }
export const pkt = n => { const a = Math.abs(n), d = a % 10, s = a % 100; return n + (a === 1 ? ' punkt' : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? ' punkty' : ' punktów'); };
export const odm = (n, j, k, w) => { const a = Math.abs(n), d = a % 10, s = a % 100; return `${n} ${a === 1 ? j : d >= 2 && d <= 4 && !(s >= 12 && s <= 14) ? k : w}`; };
// t: tekst albo obietnica tekstu (Safari pozwala kopiować tylko w odpowiedzi na dotknięcie, więc nie wolno na nią czekać przed zapisem)
export async function kopiuj(t) {
  const p = Promise.resolve(t);
  try {
    if (typeof t !== 'string' && globalThis.ClipboardItem) await navigator.clipboard.write([new ClipboardItem({ 'text/plain': p.then(x => new Blob([x], { type: 'text/plain' })) })]);
    else await navigator.clipboard.writeText(await p);
    powiadom('Skopiowano');
  } catch {
    const a = h('textarea', { value: await p, readonly: true, style: 'min-height:160px', 'aria-label': 'Tekst do skopiowania' });
    const d = h('dialog', {}, h('div.dt', { style: 'padding:22px' }, h('h2', { style: 'margin-top:0' }, 'Skopiuj tekst'), h('p', {}, 'Przeglądarka nie pozwoliła skopiować automatycznie. Zaznacz całość i skopiuj.'), a, h('div.rzad', {}, h('button.btn', { onclick: () => { d.close(); d.remove(); } }, 'Zamknij'))));
    document.body.append(d); d.showModal(); a.focus(); a.select();
  }
}
