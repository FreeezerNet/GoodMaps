/* global L */
import { t } from './i18n.js';
/** Leaflet map with green-and-gold Places.ie pins. */

const DEFAULT_CENTER = [48.8698, 2.3319]; // Paris, Opéra
const PIN_SVG = `<svg viewBox="0 0 32 44" aria-hidden="true">
  <path d="M16 0C7.2 0 0 7 0 15.7 0 27.5 16 44 16 44s16-16.5 16-28.3C32 7 24.8 0 16 0z" fill="#0a5c3c"/>
  <circle cx="16" cy="15.5" r="6" fill="#d4b062"/>
</svg>`;

function pinIcon(active) {
  return L.divIcon({
    className: `pin${active ? ' pin--active' : ''}`,
    html: PIN_SVG,
    iconSize: [30, 42],
    iconAnchor: [15, 42],
  });
}

export function createMap(elementId, { onSelect }) {
  const map = L.map(elementId, { zoomControl: false }).setView(DEFAULT_CENTER, 14);
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  // Single host (the a/b/c subdomains are deprecated by OSM).
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);

  let markers = [];
  let meMarker = null;
  let routeLayer = null;

  return {
    /** Replaces every pin with the given activities and fits the view. */
    showActivities(activities) {
      this.clearRoute();
      markers.forEach((m) => m.remove());
      markers = activities.map((activity, index) => {
        const marker = L.marker([activity.lat, activity.lng], {
          icon: pinIcon(false),
          title: activity.name,
          alt: activity.name,
          keyboard: true,
        }).addTo(map);
        marker.on('click', () => onSelect(index));
        return marker;
      });
      if (markers.length) {
        const bounds = L.latLngBounds(markers.map((m) => m.getLatLng()));
        if (meMarker) bounds.extend(meMarker.getLatLng());
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
      }
    },

    /** Highlights one pin and pans to it. */
    select(index) {
      markers.forEach((m, i) => {
        m.setIcon(pinIcon(i === index));
        m.setZIndexOffset(i === index ? 1000 : 0);
      });
      const marker = markers[index];
      if (marker) map.panTo(marker.getLatLng(), { animate: true });
    },

    showMe(position) {
      const latLng = [position.lat, position.lng];
      if (!meMarker) {
        meMarker = L.marker(latLng, {
          icon: L.divIcon({ className: 'me-dot', iconSize: [16, 16] }),
          title: t('map.me'),
          interactive: false,
        }).addTo(map);
      } else {
        meMarker.setLatLng(latLng);
      }
    },

    /**
     * Draws the sensory route: a calm dashed line, the visit order on each pin,
     * and a pause marker for every planned break.
     */
    showRoute(route) {
      this.clearRoute();
      map.invalidateSize();
      routeLayer = L.layerGroup().addTo(map);
      L.polyline(route.path, { className: 'route-line', interactive: false }).addTo(routeLayer);

      let order = 0;
      for (const step of route.steps) {
        if (step.type === 'visit') {
          order += 1;
          L.marker([step.lat, step.lng], {
            icon: L.divIcon({ className: `route-num route-num--${step.level}`, html: String(order), iconSize: [22, 22], iconAnchor: [11, 56] }),
            interactive: false,
            keyboard: false,
            zIndexOffset: 2000,
          }).addTo(routeLayer);
          markers[step.index]?.setOpacity(1);
        } else if (step.type === 'break') {
          L.marker([step.lat, step.lng], {
            icon: L.divIcon({ className: 'route-pause', html: 'II', iconSize: [20, 20], iconAnchor: [-6, 26] }),
            title: t('map.pause'),
            interactive: false,
          }).addTo(routeLayer);
        }
      }
      // Places that were left out of the route are dimmed.
      const kept = new Set(route.steps.filter((s) => s.type === 'visit').map((s) => s.index));
      markers.forEach((m, i) => m.setOpacity(kept.has(i) ? 1 : 0.35));
      map.fitBounds(L.latLngBounds(route.path), { padding: [40, 40], maxZoom: 15 });
    },

    clearRoute() {
      routeLayer?.remove();
      routeLayer = null;
      markers.forEach((m) => m.setOpacity(1));
    },

    setCenter(center, zoom = 13) {
      map.setView([center.lat, center.lng], zoom);
    },

    /** Leaflet needs this when its container size changes (e.g. after the splash). */
    refresh() {
      map.invalidateSize();
    },
  };
}
