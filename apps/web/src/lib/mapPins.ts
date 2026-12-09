import L from 'leaflet';
import { CATEGORY_PIN_COLORS, type SiteCategory } from '@ph/shared';

/** Teardrop pin drawn in HTML so it matches the brand (no default Leaflet image assets needed). */
export function pinIcon(category: SiteCategory, active = false, label?: string) {
  const color = CATEGORY_PIN_COLORS[category];
  return L.divIcon({
    className: '',
    iconSize: [34, 44],
    iconAnchor: [17, 42],
    popupAnchor: [0, -38],
    html: `<div class="ph-pin${active ? ' ph-pin--active' : ''}" style="--pin:${color}">${label ? `<b>${label}</b>` : '<i></i>'}</div>`,
  });
}
