export type IconName =
  | "microscope" | "flask" | "dna" | "atom" | "pill" | "leaf" | "shield" | "sparkle"
  | "droplet" | "factory" | "globe" | "heart" | "food" | "cup" | "chart" | "check"
  | "check-circle" | "arrow-right" | "arrow-up-right" | "chevron-down" | "chevron-right"
  | "phone" | "mail" | "pin" | "clock" | "linkedin" | "whatsapp" | "upload" | "users"
  | "award" | "lock" | "document" | "target" | "layers" | "activity" | "search" | "plus"
  | "alert" | "quote" | "arrow-up" | "beaker" | "molecule";

const paths: Record<IconName, string> = {
  microscope:
    '<path d="M6 20h12"/><path d="M9 20v-8a3 3 0 0 1 3-3"/><path d="M12 9V6"/><path d="M8.5 6H13"/><path d="M14.5 9.5l3.2 3.2-4.2 4.2-3.2-3.2z"/><path d="M4 20a8 8 0 0 1 5-7.4"/>',
  flask:
    '<path d="M9 3h6"/><path d="M10 3v6L4.9 18a2 2 0 0 0 1.7 3h10.8a2 2 0 0 0 1.7-3L14 9V3"/><path d="M7.4 14.5h9.2"/>',
  dna:
    '<path d="M7 3c0 6 10 6 10 12"/><path d="M17 3c0 6-10 6-10 12"/><path d="M7.4 6.5h9.2"/><path d="M6.4 15.5h11.2"/><path d="M9 21h6"/>',
  atom:
    '<circle cx="12" cy="12" r="1.9"/><ellipse cx="12" cy="12" rx="9.4" ry="4.2"/><ellipse cx="12" cy="12" rx="9.4" ry="4.2" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9.4" ry="4.2" transform="rotate(120 12 12)"/>',
  molecule:
    '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="17" r="2.2"/><circle cx="19" cy="17" r="2.2"/><path d="M10.6 6.9L6.4 15.1M13.4 6.9l4.2 8.2M7.2 17h9.6"/>',
  pill:
    '<rect x="2.8" y="8.6" width="18.4" height="6.8" rx="3.4" transform="rotate(-45 12 12)"/><path d="M8.6 8.6l6.8 6.8"/>',
  leaf:
    '<path d="M20 3.5C11 3.5 4.5 7.5 4.5 14.5c0 3 1.5 5.5 1.5 5.5S8 12.5 17 9.5"/><path d="M6 20c.4-4.6 3.6-8.4 8.4-9.6"/>',
  shield:
    '<path d="M12 3l7.5 2.8v6c0 4.8-3.2 7.8-7.5 9.2-4.3-1.4-7.5-4.4-7.5-9.2v-6z"/><path d="M9 11.8l2.2 2.2 4-4"/>',
  sparkle:
    '<path d="M12 3l1.7 5.1L19 10l-5.3 1.9L12 17l-1.7-5.1L5 10l5.3-1.9z"/><path d="M18.5 15.5l.7 1.9 1.8.6-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.6z"/>',
  droplet:
    '<path d="M12 3.2s6.2 6.6 6.2 10.6A6.2 6.2 0 0 1 5.8 13.8C5.8 9.8 12 3.2 12 3.2z"/><path d="M9.4 13.6a2.6 2.6 0 0 0 2.6 2.6"/>',
  factory:
    '<path d="M3 20.5V10l6 4V10l6 4V6.2l6 3.8v10.5z"/><path d="M3 20.5h18"/><path d="M7 17h2M12 17h2M17 17h1"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3.4 3 14.6 0 18-3-3.4-3-14.6 0-18z"/>',
  heart:
    '<path d="M20.6 5.8a5 5 0 0 0-7.1 0L12 7.3l-1.5-1.5a5 5 0 0 0-7.1 7.1L12 21l8.6-8.1a5 5 0 0 0 0-7.1z"/><path d="M3.6 12h4l1.9-3 2.7 6 2-3h4"/>',
  food:
    '<path d="M4 8.5h12.5V13a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16.5 9.5H18a3 3 0 0 1 0 6h-1.5"/><path d="M6.5 3v2.5M10 2.2V5M13.5 3v2.5"/>',
  cup:
    '<path d="M5 6h11v6a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5z"/><path d="M16 7.5h1.8a2.7 2.7 0 0 1 0 5.4H16"/><path d="M4 20h14"/>',
  chart:
    '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/>',
  check: '<path d="M4.5 12.5l4.8 4.8L20 6.5"/>',
  "check-circle": '<circle cx="12" cy="12" r="9"/><path d="M8 12.2l2.8 2.8L16.2 9"/>',
  "arrow-right": '<path d="M3.5 12h16"/><path d="M13.5 6l6 6-6 6"/>',
  "arrow-up-right": '<path d="M7 17L17.5 6.5"/><path d="M8.5 6.5h9v9"/>',
  "arrow-up": '<path d="M12 20V4"/><path d="M5.5 10.5L12 4l6.5 6.5"/>',
  "chevron-down": '<path d="M5.5 9l6.5 6.5L18.5 9"/>',
  "chevron-right": '<path d="M9 5.5l6.5 6.5L9 18.5"/>',
  phone:
    '<path d="M6.2 3h3l1.5 4-2 1.5a12.5 12.5 0 0 0 6.8 6.8l1.5-2 4 1.5v3a2.2 2.2 0 0 1-2.4 2.2A17.4 17.4 0 0 1 4 5.4 2.2 2.2 0 0 1 6.2 3z"/>',
  mail: '<rect x="2.8" y="5" width="18.4" height="14" rx="2.2"/><path d="M3.4 6.6L12 13l8.6-6.4"/>',
  pin: '<path d="M12 21.2s7-5.7 7-11.2a7 7 0 1 0-14 0c0 5.5 7 11.2 7 11.2z"/><circle cx="12" cy="10" r="2.6"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6.8V12l3.4 2"/>',
  linkedin:
    '<path fill="currentColor" stroke="none" d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM10 9h3.8v1.7h.05c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.78 2.65 4.78 6.1V21h-4v-5.5c0-1.3-.02-3-1.83-3-1.84 0-2.12 1.43-2.12 2.9V21h-4z"/>',
  whatsapp:
    '<path fill="currentColor" stroke="none" d="M12 2a10 10 0 0 0-8.5 15.2L2 22l4.9-1.4A10 10 0 1 0 12 2zm0 1.8a8.2 8.2 0 1 1-4.2 15.2l-.3-.2-2.9.8.8-2.8-.2-.3A8.2 8.2 0 0 1 12 3.8zm-3.3 4c-.2 0-.5.1-.7.4-.3.3-.9.9-.9 2.1s.9 2.4 1 2.6c.1.2 1.8 2.9 4.4 3.9 2.2.9 2.6.7 3.1.7.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.2.2-1.3 0-.1-.2-.2-.4-.3l-1.7-.8c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-.2-.1-1.1-.4-2-1.2-.7-.6-1.1-1.4-1.3-1.6-.1-.2 0-.3.1-.4l.4-.5c.1-.2.2-.3.3-.5v-.5l-.8-1.9c-.1-.4-.3-.4-.4-.4z"/>',
  upload: '<path d="M12 16.5V3.8"/><path d="M7 8.8l5-5 5 5"/><path d="M4 15.5v3.2a2.2 2.2 0 0 0 2.2 2.2h11.6A2.2 2.2 0 0 0 20 18.7v-3.2"/>',
  users:
    '<circle cx="9.2" cy="8" r="3.6"/><path d="M2.8 20.2c0-3.5 2.9-6.2 6.4-6.2s6.4 2.7 6.4 6.2"/><path d="M16.2 5.2a3.6 3.6 0 0 1 0 6.9"/><path d="M18 14.4c2.1.9 3.4 2.9 3.4 5.1"/>',
  award:
    '<circle cx="12" cy="9" r="5.2"/><path d="M8.4 13.6L6.8 21l5.2-2.6L17.2 21l-1.6-7.4"/>',
  lock: '<rect x="4.4" y="10" width="15.2" height="10.4" rx="2.2"/><path d="M8 10V7.6a4 4 0 0 1 8 0V10"/>',
  document:
    '<path d="M14 2.8H7.2A2.2 2.2 0 0 0 5 5v14a2.2 2.2 0 0 0 2.2 2.2h9.6A2.2 2.2 0 0 0 19 19V7.8z"/><path d="M14 2.8v5h5"/><path d="M8.6 13h6.8M8.6 17h4.6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
  layers: '<path d="M12 3l9 4.8-9 4.8-9-4.8z"/><path d="M3 12.6l9 4.8 9-4.8"/><path d="M3 17.2l9 4.8 9-4.8"/>',
  activity: '<path d="M3 12.5h3.8L9.6 4l4.6 16 2.6-7.5H21"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20.2 20.2l-4-4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  alert: '<path d="M12 3.2l9.2 16.6H2.8z"/><path d="M12 9.2v4.4M12 16.8v.4"/>',
  quote:
    '<path d="M9.5 6C6.5 7.2 5 9.6 5 13v5h5v-7H7.6c.2-1.7 1-2.8 2.6-3.6zM19 6c-3 1.2-4.5 3.6-4.5 7v5h5v-7h-2.4c.2-1.7 1-2.8 2.6-3.6z"/>',
  beaker:
    '<path d="M7 3h10"/><path d="M8.4 3v7.2L4.6 18a2 2 0 0 0 1.8 2.9h11.2a2 2 0 0 0 1.8-2.9l-3.8-7.8V3"/><path d="M6.2 14h11.6"/>',
};

export function icon(name: IconName, cls = ""): string {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"${cls ? ` class="${cls}"` : ""} aria-hidden="true" focusable="false">${paths[name] || paths.flask}</svg>`;
}
