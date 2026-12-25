const icons = {
  play: '<path d="M5 4.8a1.6 1.6 0 0 1 2.4-1.38l12.5 7.2a1.6 1.6 0 0 1 0 2.76l-12.5 7.2A1.6 1.6 0 0 1 5 19.2Z" fill="currentColor" stroke="none"/>',
  book: '<path d="M12 6.3C9 4.4 5.5 4.1 2 5v14c3.6-1 7-.6 10 1.2C15 18.4 18.4 18 22 19V5c-3.5-.9-7-.6-10 1.3Zm0 0v13.9"/>',
  audio: '<path d="M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4"/>',
  muted: '<path d="M3 9v6h4l5 4V5L7 9zm13 1 5 5m0-5-5 5"/>',
  timer: '<circle cx="12" cy="12" r="9.25"/><path d="M12 6.6V12l3.8 2.3"/>',
  stages: '<path d="M3 7h4l10 10h4M3 17h4l3-3M14 10l3-3h4m-3-3 3 3-3 3m0 4 3 3-3 3"/>',
  layers: '<path d="m12 3 10 5-10 5L2 8zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
  gem: '<path d="m2 9 4-5h12l4 5-10 12L2 9Zm0 0h20M9.5 4 8 9l4 12 4-12-1.5-5"/>',
  help: '<circle cx="12" cy="12" r="9.25"/><path d="M9.2 9a2.85 2.85 0 1 1 4.6 2.2c-1.35 1-1.8 1.25-1.8 2.6M12 17v-.3"/>',
  right: '<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>',
  arrow: '<path d="M2 12h20m-7-7 7 7-7 7"/>',
  left: '<path d="M21 12H3m7-7-7 7 7 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  tick: '<path d="m4 12 5 5L20 6"/>',
  history: '<path d="M3 10a9 9 0 1 1 2 8M3 5v5h5m4-3v5l4 2"/>',
  repeat: '<path d="M20 9a8.3 8.3 0 0 0-14.6-3L3 9m5.5 0H3V3m1 12a8.3 8.3 0 0 0 14.6 3l2.4-3m-5.5 0H21v6"/>',
  save: '<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  share: '<path d="M8 10 16 6M8 14l8 4"/><circle cx="5" cy="12" r="3"/><circle cx="18.5" cy="5" r="3"/><circle cx="18.5" cy="19" r="3"/>',
  home: '<path d="m3 10 9-7 9 7v11h-7v-7h-4v7H3z"/>',
  star: '<path d="M12 1q.5 10.5 11 11-10.5.5-11 11Q11.5 12.5 1 12 11.5 11.5 12 1Z"/>'
}
export function icon(name, size = 20) {
  return '<svg class="icon" aria-hidden="true" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + icons[name] + '</svg>'
}
