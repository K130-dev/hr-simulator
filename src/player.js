// Store plain text per game. Old saves predate check-in and use the original player.
export const nameLimit=12
const segmenter=typeof Intl.Segmenter==='function'
  ?new Intl.Segmenter('zh',{granularity:'grapheme'}):null
export function cleanName(raw='') {
  return raw.normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b\u200e\u200f\u202a-\u202e\u2060-\u206f\ufeff]/g,'')
    .replace(/\s+/gu,' ').trim()
}
export function letters(name) {
  return segmenter?Array.from(segmenter.segment(name),entry=>entry.segment):[...name]
}
export const playerName=game=>game?.player || 'Jamie Lin'

export function escapeText(value) {
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
    .replaceAll('"','&quot;').replaceAll("'",'&#39;')
}

// Keep a long nickname on a single line in both sizes of the ID card.
export function nameScale(name) {
  const units=letters(name).reduce((n,letter)=>n+(/^[\x20-\x7e]$/.test(letter)?.67:1.07),0)
  return Math.min(1,5.8/units)
}
