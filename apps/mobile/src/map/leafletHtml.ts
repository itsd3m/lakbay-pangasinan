import { CATEGORY_LABELS, CATEGORY_PIN_COLORS, MAP, type SiteCategory } from '@ph/shared';

export interface MapPoint {
  slug: string;
  name: string;
  town: string;
  category: SiteCategory;
  latitude: number;
  longitude: number;
  imageUrl: string | null;
  /** 1-based position in the trip when the route is shown. */
  stop?: number;
}

/**
 * A self-contained Leaflet page rendered inside a WebView (iframe on web).
 * Tapping "Open" in a popup posts { type: 'open', slug } back to the app.
 * Leaflet is loaded from unpkg (pinned version); tiles need an internet connection anyway.
 */
export function leafletHtml(points: MapPoint[], showRoute: boolean): string {
  const data = JSON.stringify({
    points: points.map((p) => ({ ...p, categoryLabel: CATEGORY_LABELS[p.category], color: CATEGORY_PIN_COLORS[p.category] })),
    showRoute,
    center: MAP.center,
    zoom: MAP.zoom,
    tileUrl: MAP.tileUrl,
    attribution: MAP.attribution,
  }).replace(/</g, '\\u003c');

  return `<!doctype html>
<html><head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<style>
  html, body, #map { height: 100%; margin: 0; background: #e9eef4; font-family: -apple-system, 'Segoe UI', Roboto, sans-serif; }
  .pin { width: 30px; height: 30px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); border: 3px solid #fff;
         box-shadow: 0 6px 12px -4px rgba(18,28,46,.55); display: grid; place-items: center; }
  .pin i { width: 9px; height: 9px; border-radius: 50%; background: #fff; }
  .pin b { transform: rotate(45deg); color: #fff; font: 800 12px/1 sans-serif; }
  .leaflet-popup-content-wrapper { border-radius: 12px; padding: 0; overflow: hidden; }
  .leaflet-popup-content { margin: 0; width: 220px !important; }
  .pop img { width: 100%; height: 100px; object-fit: cover; display: block; background: #e3e9f3; }
  .pop div { padding: 10px 12px 12px; }
  .pop small { color: #96690F; font-weight: 800; letter-spacing: .1em; text-transform: uppercase; font-size: 10px; }
  .pop h3 { margin: 3px 0 2px; font-size: 15px; color: #121C2E; }
  .pop p { margin: 0; font-size: 12px; color: #647086; }
  .pop button { margin-top: 10px; width: 100%; border: 0; border-radius: 9px; padding: 10px; background: #1E3A64; color: #fff;
                font-weight: 700; font-size: 14px; }
</style>
</head><body>
<div id="map"></div>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
  var D = ${data};
  function send(msg) {
    var s = JSON.stringify(msg);
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(s);
    else if (window.parent) window.parent.postMessage(s, '*');
  }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  var map = L.map('map', { zoomControl: false }).setView(D.center, D.zoom);
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  L.tileLayer(D.tileUrl, { attribution: D.attribution, subdomains: 'abcd', maxZoom: 19 }).addTo(map);
  var bounds = [];
  D.points.forEach(function (p) {
    var icon = L.divIcon({ className: '', iconSize: [30, 40], iconAnchor: [15, 38], popupAnchor: [0, -34],
      html: '<div class="pin" style="background:' + p.color + '">' + (D.showRoute && p.stop ? '<b>' + p.stop + '</b>' : '<i></i>') + '</div>' });
    var html = '<div class="pop">' + (p.imageUrl ? '<img src="' + esc(p.imageUrl) + '" alt="" />' : '') +
      '<div><small>' + esc(p.categoryLabel) + '</small><h3>' + esc(p.name) + '</h3><p>' + esc(p.town) + '</p>' +
      '<button onclick="send({type:\\'open\\',slug:\\'' + p.slug + '\\'})">Open</button></div></div>';
    L.marker([p.latitude, p.longitude], { icon: icon, title: p.name }).addTo(map).bindPopup(html, { autoPanPaddingTopLeft: L.point(12, 160), autoPanPaddingBottomRight: L.point(12, 30) });
    bounds.push([p.latitude, p.longitude]);
  });
  if (D.showRoute && bounds.length > 1) {
    L.polyline(bounds, { color: '#C8962E', weight: 4, dashArray: '8 8' }).addTo(map);
  }
  // Leave room at the top for the floating filters.
  if (bounds.length > 1) map.fitBounds(bounds, { paddingTopLeft: [30, 150], paddingBottomRight: [30, 40], maxZoom: 12 });
  else if (bounds.length === 1) map.setView(bounds[0], 13);
</script>
</body></html>`;
}
