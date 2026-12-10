const svg = (paths, label = '') => {
  const aria = label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" class="icon" ${aria}>${paths}</svg>`;
};

export const check = svg(
  '<circle cx="8" cy="8" r="6.25"/><path d="M5.25 8.25 7 10l3.75-4"/>'
);

export const alert = svg(
  '<path d="M8 2.25 14.25 13.25H1.75L8 2.25Z"/><path d="M8 6.25v3.5"/><circle cx="8" cy="11.5" r="0.5" fill="currentColor" stroke="none"/>'
);

export const help = svg(
  '<circle cx="8" cy="8" r="6.25"/><path d="M6.25 6.25a1.85 1.85 0 0 1 3.55.65c0 1.25-1.8 1.55-1.8 2.6"/><circle cx="8" cy="11.65" r="0.5" fill="currentColor" stroke="none"/>'
);

export const search = svg(
  '<circle cx="7" cy="7" r="4.75"/><path d="m10.5 10.5 3.25 3.25"/>'
);

export const external = svg(
  '<path d="M9.75 2.25h4v4"/><path d="M7.5 8.5 13.75 2.25"/><path d="M12.5 9v3.25a1.5 1.5 0 0 1-1.5 1.5H3.75a1.5 1.5 0 0 1-1.5-1.5V5a1.5 1.5 0 0 1 1.5-1.5H7"/>'
);

export const copy = svg(
  '<rect x="5.5" y="5.5" width="8.25" height="8.25" rx="1.5"/><path d="M10.5 5.5V3.75a1.5 1.5 0 0 0-1.5-1.5H3.75a1.5 1.5 0 0 0-1.5 1.5V9a1.5 1.5 0 0 0 1.5 1.5H5.5"/>'
);

export const shield = svg(
  '<path d="M8 1.75 13.25 4v3.75c0 3.25-2.2 5.75-5.25 6.5-3.05-.75-5.25-3.25-5.25-6.5V4L8 1.75Z"/><path d="M5.75 8.1 7.25 9.6l3-3.1"/>'
);

export const clock = svg(
  '<circle cx="8" cy="8" r="6.25"/><path d="M8 4.5v3.75l2.5 1.5"/>'
);

export const link = svg(
  '<path d="M6.75 9.25 9.25 6.75"/><path d="M5.25 7.25 3.75 8.75a2.47 2.47 0 0 0 3.5 3.5l1.5-1.5"/><path d="M10.75 8.75 12.25 7.25a2.47 2.47 0 0 0-3.5-3.5l-1.5 1.5"/>'
);

export const refresh = svg(
  '<path d="M13.25 3.25v3.25H10"/><path d="M2.75 12.75V9.5H6"/><path d="M12.95 6.5A5.25 5.25 0 0 0 3.8 4.8L2.75 6"/><path d="M3.05 9.5a5.25 5.25 0 0 0 9.15 1.7l1.05-1.2"/>'
);

export const menu = svg(
  '<path d="M2.5 4.25h11"/><path d="M2.5 8h11"/><path d="M2.5 11.75h11"/>'
);

export const ICONS = {
  check,
  alert,
  help,
  search,
  external,
  copy,
  shield,
  clock,
  link,
  refresh,
  menu
};

export function getIcon(name) {
  return ICONS[name] || '';
}
