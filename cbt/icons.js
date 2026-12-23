const paths = {
  Mathematics: '<rect x="4" y="2" width="16" height="20" rx="3"/><path d="M8 6h8M8 11h.2m3.8 0h.2m3.8 0h.2M8 15h.2m3.8 0h.2m3.8 0h.2M8 18.5h.2m3.8 0h4.2"/>',
  English: '<path d="M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14"/>',
  Biology: '<path d="M5 18C-1 6 14 5 20 2c0 8 2 21-15 16Zm-2 4 12-12M9 16v-5"/>',
  Chemistry: '<path d="M8 3h8M10 3v7L4 20q-1 2 2 2h12q3 0 2-2l-6-10V3M8 14q3 2 8 0M11 18h.1"/>',
  Physics: '<circle cx="12" cy="12" r="1.4"/><ellipse cx="12" cy="12" rx="10.8" ry="4.3" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="10.8" ry="4.3" transform="rotate(-45 12 12)"/>',
  Economics: '<path d="M3 20h18M5 16v-3m6 3V9m6 7v-5M3 9l6-5 5 2 6-4m-4 0h4v4"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  next: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back: '<path d="M20 12H4m7 7-7-7 7-7"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  flag: '<path d="M5 22V4c6-5 9 4 15-1v11c-6 5-9-4-15 1"/>',
  paper: '<rect x="5" y="4" width="14" height="18" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="M9 11h6m-6 5h6"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  retry: '<path d="M3 4v6h6m-6 0a9 9 0 1 1 2 8"/>',
  results: '<path d="M3 3v18h18M8 16v-5m5 5V5m5 11V8"/>',
  list: '<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',
  cross: '<path d="m6 6 12 12M6 18 18 6"/>',
  dash: '<path d="M5 12h14"/>'
};

export const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${paths[name]}</svg>`;
