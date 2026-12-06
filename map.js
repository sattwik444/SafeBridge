(function () {
  const KOLKATA = {
    lat: 22.5726,
    lng: 88.3639,
    label: 'Kolkata Demo Location (22.5726° N, 88.3639° E)'
  };

  const instances = {}; // containerId -> { map, el, markers: [], line: null }

  function toRad(deg) {
    return (deg * Math.PI) / 180;
  }

  function distanceMeters(lat1, lng1, lat2, lng2) {
    if (lat1 == null || lng1 == null || lat2 == null || lng2 == null) return null;
    const R = 6371000;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function formatDistance(lat1, lng1, lat2, lng2) {
    const m = distanceMeters(lat1, lng1, lat2, lng2);
    if (m === null) return null;
    if (m < 1000) return `${Math.round(m)} m away`;
    return `${(m / 1000).toFixed(2)} km away`;
  }

  function formatCoords(lat, lng) {
    if (lat == null || lng == null) return 'Locating…';
    const ns = lat >= 0 ? 'N' : 'S';
    const ew = lng >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(4)}° ${ns}, ${Math.abs(lng).toFixed(4)}° ${ew}`;
  }

  function clearLayers(inst) {
    if (!inst) return;
    inst.markers.forEach(m => { try { inst.map.removeLayer(m); } catch (_) {} });
    inst.markers = [];
    if (inst.line) {
      try { inst.map.removeLayer(inst.line); } catch (_) {}
      inst.line = null;
    }
  }

  function ensureMap(containerId, centerLat, centerLng, zoom = 15) {
    const el = document.getElementById(containerId);
    if (!el) return null;
    if (typeof window.L === 'undefined') {
      el.innerHTML = `
        <div class="map-offline-fallback">
          <div style="font-weight:700;font-size:13px;color:#0F5C66;">Live Coordinates</div>
          <div style="font-size:12.5px;color:#334155;">${formatCoords(centerLat, centerLng)}</div>
        </div>
      `;
      return null;
    }

    const existing = instances[containerId];
    if (existing && existing.el === el) {
      return existing;
    }
    if (existing && existing.map) {
      try { existing.map.remove(); } catch (_) {}
    }

    el.innerHTML = '';
    const map = window.L.map(el, {
      center: [centerLat, centerLng],
      zoom,
      zoomControl: false,
      attributionControl: false
    });

    window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19
    }).addTo(map);

    const inst = { map, el, markers: [], line: null };
    instances[containerId] = inst;
    setTimeout(() => {
      try { map.invalidateSize(); } catch (_) {}
    }, 60);
    return inst;
  }

  function makePinIcon(kind) {
    const cls = kind === 'manager' ? 'sb-pin sb-pin-mgr' : 'sb-pin sb-pin-sos';
    return window.L.divIcon({
      className: 'sb-div-icon',
      html: `<div class="${cls}"><span class="sb-pin-pulse"></span><span class="sb-pin-dot"></span></div>`,
      iconSize: [26, 26],
      iconAnchor: [13, 13]
    });
  }

  window.SafeBridgeMap = {
    KOLKATA,
    formatDistance,
    formatCoords,

    renderUserMap(containerId, lat, lng, accuracy = 30) {
      const useLat = lat != null ? lat : KOLKATA.lat;
      const useLng = lng != null ? lng : KOLKATA.lng;
      const inst = ensureMap(containerId, useLat, useLng, 15);
      if (!inst) return;
      clearLayers(inst);

      const circle = window.L.circle([useLat, useLng], {
        radius: Math.max(20, Math.min(accuracy || 35, 350)),
        color: '#DC2626',
        weight: 1.5,
        fillColor: '#EF4444',
        fillOpacity: 0.14
      }).addTo(inst.map);

      const marker = window.L.marker([useLat, useLng], { icon: makePinIcon('sos') })
        .bindPopup('<strong>Your Live Location</strong>')
        .addTo(inst.map);

      inst.markers.push(circle, marker);
      inst.map.setView([useLat, useLng], inst.map.getZoom() || 15, { animate: false });
    },

    renderManagerMap(containerId, callerLoc, managerLoc) {
      if (!callerLoc && !managerLoc) return;
      const cLat = callerLoc ? callerLoc.lat : managerLoc.lat;
      const cLng = callerLoc ? callerLoc.lng : managerLoc.lng;
      const inst = ensureMap(containerId, cLat, cLng, 14);
      if (!inst) return;
      clearLayers(inst);

      const pts = [];
      if (callerLoc) {
        const circle = window.L.circle([callerLoc.lat, callerLoc.lng], {
          radius: Math.max(25, Math.min(callerLoc.accuracy || 50, 400)),
          color: '#DC2626',
          weight: 1.5,
          fillColor: '#EF4444',
          fillOpacity: 0.14
        }).addTo(inst.map);
        const callerPin = window.L.marker([callerLoc.lat, callerLoc.lng], { icon: makePinIcon('sos') })
          .bindPopup(`<strong>SOS Caller (${callerLoc.sosType || 'Help needed'})</strong><br/>${formatCoords(callerLoc.lat, callerLoc.lng)}`)
          .addTo(inst.map);
        inst.markers.push(circle, callerPin);
        pts.push([callerLoc.lat, callerLoc.lng]);
      }

      if (managerLoc && managerLoc.lat != null && managerLoc.lng != null) {
        const mgrPin = window.L.marker([managerLoc.lat, managerLoc.lng], { icon: makePinIcon('manager') })
          .bindPopup(`<strong>You (Manager)</strong><br/>${formatCoords(managerLoc.lat, managerLoc.lng)}`)
          .addTo(inst.map);
        inst.markers.push(mgrPin);
        pts.push([managerLoc.lat, managerLoc.lng]);
      }

      if (pts.length === 2) {
        inst.line = window.L.polyline(pts, {
          color: '#0F5C66',
          weight: 3,
          opacity: 0.78,
          dashArray: '6, 8'
        }).addTo(inst.map);
        inst.map.fitBounds(window.L.latLngBounds(pts), { padding: [36, 36], maxZoom: 15, animate: false });
      } else if (pts.length === 1) {
        inst.map.setView(pts[0], 15, { animate: false });
      }
    },

    renderCommandMap(containerId, responders, cases, activeCall) {
      const centerLat = 22.4735;
      const centerLng = 88.3112;
      const inst = ensureMap(containerId, centerLat, centerLng, 14);
      if (!inst) return;
      clearLayers(inst);

      const pts = [];
      (responders || []).forEach(r => {
        if (r.lat == null || r.lng == null) return;
        const isTarget = activeCall && activeCall.targetResponderId === r.id;
        const pin = window.L.marker([r.lat, r.lng], { icon: makePinIcon('manager') })
          .bindPopup(`<strong>${r.name}</strong><br/>${r.zone}${isTarget ? ' · <b>Routing Target</b>' : ''}`)
          .addTo(inst.map);
        inst.markers.push(pin);
        pts.push([r.lat, r.lng]);
      });

      (cases || []).forEach(c => {
        if (!c.liveLocation || c.liveLocation.lat == null) return;
        const pin = window.L.marker([c.liveLocation.lat, c.liveLocation.lng], { icon: makePinIcon('sos') })
          .bindPopup(`<strong>${c.id} · ${c.category}</strong><br/>${formatCoords(c.liveLocation.lat, c.liveLocation.lng)}`)
          .addTo(inst.map);
        inst.markers.push(pin);
        pts.push([c.liveLocation.lat, c.liveLocation.lng]);
      });

      if (activeCall && activeCall.callerLat != null && activeCall.callerLng != null) {
        const callerPt = [activeCall.callerLat, activeCall.callerLng];
        const pin = window.L.marker(callerPt, { icon: makePinIcon('sos') })
          .bindPopup(`<strong>Voice Call ${activeCall.caseId}</strong><br/>${activeCall.status}`)
          .addTo(inst.map);
        inst.markers.push(pin);
        pts.push(callerPt);

        const targetResp = (responders || []).find(r => r.id === activeCall.targetResponderId);
        if (targetResp) {
          inst.line = window.L.polyline([callerPt, [targetResp.lat, targetResp.lng]], {
            color: '#DC2626',
            weight: 3,
            opacity: 0.82,
            dashArray: '6, 6'
          }).addTo(inst.map);
        }
      }

      if (pts.length > 1) {
        inst.map.fitBounds(window.L.latLngBounds(pts), { padding: [36, 36], maxZoom: 15, animate: false });
      } else if (pts.length === 1) {
        inst.map.setView(pts[0], 14, { animate: false });
      }
    }
  };
})();
