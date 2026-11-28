/**
 * Small inline country / region flags for the markets grid.
 * Drawn as simplified vector shapes on a 24×16 canvas so they stay crisp
 * at the 26px size used in the layout, with no external requests.
 */

export type FlagCode = "gb" | "us" | "eu" | "sg" | "in" | "global";

const euStar =
  "M0 -1.35L0.4 -0.42L1.4 -0.42L0.6 0.2L0.9 1.15L0 0.55L-0.9 1.15L-0.6 0.2L-1.4 -0.42L-0.4 -0.42Z";

const flags: Record<FlagCode, string> = {
  gb: `<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false">
    <rect width="24" height="16" fill="#012169"/>
    <path d="M0 0l24 16M24 0L0 16" stroke="#ffffff" stroke-width="3.2"/>
    <path d="M0 0l24 16M24 0L0 16" stroke="#c8102e" stroke-width="1.8"/>
    <path d="M12 0v16M0 8h24" stroke="#ffffff" stroke-width="5"/>
    <path d="M12 0v16M0 8h24" stroke="#c8102e" stroke-width="3"/>
  </svg>`,
  us: `<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false">
    <rect width="24" height="16" fill="#ffffff"/>
    <g fill="#b22234">
      <rect width="24" height="1.23" y="0"/>
      <rect width="24" height="1.23" y="2.46"/>
      <rect width="24" height="1.23" y="4.92"/>
      <rect width="24" height="1.23" y="7.38"/>
      <rect width="24" height="1.23" y="9.85"/>
      <rect width="24" height="1.23" y="12.31"/>
      <rect width="24" height="1.23" y="14.77"/>
    </g>
    <rect width="9.6" height="8.62" fill="#3c3b6e"/>
    <g fill="#ffffff">
      <circle cx="1.5" cy="1.5" r="0.42"/><circle cx="3.1" cy="1.5" r="0.42"/><circle cx="4.7" cy="1.5" r="0.42"/><circle cx="6.3" cy="1.5" r="0.42"/><circle cx="7.9" cy="1.5" r="0.42"/>
      <circle cx="2.3" cy="3.1" r="0.42"/><circle cx="3.9" cy="3.1" r="0.42"/><circle cx="5.5" cy="3.1" r="0.42"/><circle cx="7.1" cy="3.1" r="0.42"/>
      <circle cx="1.5" cy="4.7" r="0.42"/><circle cx="3.1" cy="4.7" r="0.42"/><circle cx="4.7" cy="4.7" r="0.42"/><circle cx="6.3" cy="4.7" r="0.42"/><circle cx="7.9" cy="4.7" r="0.42"/>
      <circle cx="2.3" cy="6.3" r="0.42"/><circle cx="3.9" cy="6.3" r="0.42"/><circle cx="5.5" cy="6.3" r="0.42"/><circle cx="7.1" cy="6.3" r="0.42"/>
    </g>
  </svg>`,
  eu: `<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false">
    <defs><path id="flag-eu-star" d="${euStar}"/></defs>
    <rect width="24" height="16" fill="#003399"/>
    <g fill="#ffcc00">
      <use href="#flag-eu-star" transform="translate(12 3)"/>
      <use href="#flag-eu-star" transform="translate(14.5 3.67)"/>
      <use href="#flag-eu-star" transform="translate(16.33 5.5)"/>
      <use href="#flag-eu-star" transform="translate(17 8)"/>
      <use href="#flag-eu-star" transform="translate(16.33 10.5)"/>
      <use href="#flag-eu-star" transform="translate(14.5 12.33)"/>
      <use href="#flag-eu-star" transform="translate(12 13)"/>
      <use href="#flag-eu-star" transform="translate(9.5 12.33)"/>
      <use href="#flag-eu-star" transform="translate(7.67 10.5)"/>
      <use href="#flag-eu-star" transform="translate(7 8)"/>
      <use href="#flag-eu-star" transform="translate(7.67 5.5)"/>
      <use href="#flag-eu-star" transform="translate(9.5 3.67)"/>
    </g>
  </svg>`,
  sg: `<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false">
    <rect width="24" height="8" fill="#ef3340"/>
    <rect y="8" width="24" height="8" fill="#ffffff"/>
    <circle cx="5.4" cy="4" r="3" fill="#ffffff"/>
    <circle cx="6.8" cy="4" r="2.8" fill="#ef3340"/>
    <g fill="#ffffff">
      <circle cx="9.6" cy="1.5" r="0.48"/>
      <circle cx="10.9" cy="2.4" r="0.48"/>
      <circle cx="10.4" cy="3.9" r="0.48"/>
      <circle cx="8.8" cy="3.9" r="0.48"/>
      <circle cx="8.3" cy="2.4" r="0.48"/>
    </g>
  </svg>`,
  in: `<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false">
    <rect width="24" height="5.33" fill="#ff9933"/>
    <rect y="5.33" width="24" height="5.34" fill="#ffffff"/>
    <rect y="10.67" width="24" height="5.33" fill="#138808"/>
    <circle cx="12" cy="8" r="2.1" fill="none" stroke="#000080" stroke-width="0.45"/>
    <g stroke="#000080" stroke-width="0.22">
      <path d="M10 8h4"/>
      <path d="M10.07 7.48l3.86 1.04"/>
      <path d="M10.27 7l3.46 2"/>
      <path d="M10.59 6.59l2.82 2.82"/>
      <path d="M11 6.27l2 3.46"/>
      <path d="M11.48 6.07l1.04 3.86"/>
      <path d="M12 5.9v4.2"/>
      <path d="M12.52 6.07l-1.04 3.86"/>
      <path d="M13 6.27l-2 3.46"/>
      <path d="M13.41 6.59l-2.82 2.82"/>
      <path d="M13.73 7l-3.46 2"/>
      <path d="M13.93 7.48l-3.86 1.04"/>
    </g>
    <circle cx="12" cy="8" r="0.45" fill="#000080"/>
  </svg>`,
  global: `<svg viewBox="0 0 24 16" aria-hidden="true" focusable="false">
    <rect width="24" height="16" rx="2" fill="#0b2a4a"/>
    <g fill="none" stroke="#7fe6da" stroke-width="1" stroke-linecap="round">
      <circle cx="12" cy="8" r="5.1"/>
      <ellipse cx="12" cy="8" rx="2.3" ry="5.1"/>
      <path d="M6.9 8h10.2M7.7 5.5h8.6M7.7 10.5h8.6"/>
    </g>
  </svg>`,
};

export function flag(code: FlagCode): string {
  return `<span class="flag flag--${code}" aria-hidden="true">${flags[code]}</span>`;
}
