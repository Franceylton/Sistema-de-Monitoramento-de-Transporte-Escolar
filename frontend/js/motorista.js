document.addEventListener('DOMContentLoaded', () => {
  // 1. Session check
  const token = localStorage.getItem('token');
  const userNome = localStorage.getItem('nome') || 'Motorista';
  const userRole = localStorage.getItem('role');
  
  if (!token || userRole !== 'DRIVER') {
    alert('Acesso restrito a motoristas autorizados.');
    window.location.href = 'login.html';
    return;
  }

  // Update Header Profile
  const driverNameEl = document.getElementById('driver-name');
  const driverAvatarEl = document.getElementById('driver-avatar');
  if (driverNameEl) driverNameEl.textContent = userNome;
  if (driverAvatarEl) {
    driverAvatarEl.textContent = userNome.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  // 2. Initialize Map
  const schoolCoords = [-23.587, -46.643];
  const map = L.map('map', {
    zoomControl: false
  }).setView(schoolCoords, 14);

  L.control.zoom({ position: 'topright' }).addTo(map);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);

  // Icons
  const schoolIcon = L.divIcon({
    className: 'custom-school-icon',
    html: `
      <div style="background-color: #254edb; width: 34px; height: 34px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2.5px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.25);">
        <svg style="width: 18px; height: 18px; fill: white;" viewBox="0 0 24 24">
          <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/>
        </svg>
      </div>
    `,
    iconSize: [34, 34],
    iconAnchor: [17, 17]
  });

  const busIcon = L.divIcon({
    className: 'custom-bus-icon',
    html: `
      <div style="background-color: #16a34a; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2.5px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.25);">
        <svg style="width: 24px; height: 24px;" viewBox="10 25 80 52" xmlns="http://www.w3.org/2000/svg">
          <rect x="15.5" y="38" width="3.5" height="10" rx="1.75" fill="white" />
          <rect x="81" y="38" width="3.5" height="10" rx="1.75" fill="white" />
          <path d="M 25,60 L 75,60 Q 78,60 78,57 L 78,48 Q 78,38 72,31 L 28,31 Q 22,31 22,38 L 22,57 Q 22,60 25,60 Z" fill="white" />
          <circle cx="34" cy="64" r="11.5" fill="white" />
          <circle cx="66" cy="64" r="11.5" fill="white" />
          <circle cx="34" cy="64" r="4.5" fill="#16a34a" />
          <circle cx="66" cy="64" r="4.5" fill="#16a34a" />
          <rect x="25" y="36" width="12" height="14" rx="2" fill="#16a34a" />
          <rect x="40" y="36" width="17" height="14" rx="2" fill="#16a34a" />
          <path d="M 62,36 L 71,36 Q 74.5,36 75.5,39 L 77.5,45 Q 78.5,48 76.5,50 L 62,50 Q 60,50 60,48 L 60,38 Q 60,36 62,36 Z" fill="#16a34a" />
        </svg>
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 19]
  });

  L.marker(schoolCoords, { icon: schoolIcon }).addTo(map).bindPopup('Colégio Objetivo');

  // Coordinates are now loaded dynamically from the database route object.


  const routeSelect = document.getElementById('route-select');
  const btnToggleShare = document.getElementById('btn-toggle-share');
  const btnText = document.getElementById('btn-text');
  const statusDot = document.getElementById('status-dot');
  const statusText = document.getElementById('status-text');
  const valLat = document.getElementById('val-lat');
  const valLng = document.getElementById('val-lng');

  let routesList = [];
  let isSharing = false;
  let activePolyline = null;
  let activeBusMarker = null;
  let shareInterval = null;
  let watchId = null;
  let simulatedIndex = 0;
  let simulatedDirection = 1;

  // Load routes from Core Service
  fetch(`${window.API_CONFIG.core}/routes`)
    .then(res => res.json())
    .then(routes => {
      routesList = routes;
      routeSelect.innerHTML = '<option value="">-- Escolha uma Rota --</option>';
      routes.forEach(route => {
        const option = document.createElement('option');
        option.value = route.id;
        option.textContent = `${route.nome} - ${route.destino}`;
        routeSelect.appendChild(option);
      });
      btnToggleShare.disabled = false;
    })
    .catch(error => {
      console.error("Error loading routes:", error);
      // Fallback local routes list
      routesList = [
        { id: "1", nome: "Rota 01", destino: "Centro / Colégio Objetivo", motorista: "Tio João" },
        { id: "2", nome: "Rota 02", destino: "Jardim América / Adventista", motorista: "Tia Maria" },
        { id: "3", nome: "Rota 05", destino: "Zona Sul / Colégio Anglo", motorista: "Tio Pedro" }
      ];
      routeSelect.innerHTML = '<option value="">-- Escolha uma Rota --</option>';
      routesList.forEach(route => {
        const option = document.createElement('option');
        option.value = route.id;
        option.textContent = `${route.nome} - ${route.destino}`;
        routeSelect.appendChild(option);
      });
      btnToggleShare.disabled = false;
    });

  // Handle route change
  routeSelect.addEventListener('change', () => {
    const routeId = routeSelect.value;
    if (activePolyline) {
      map.removeLayer(activePolyline);
      activePolyline = null;
    }
    if (activeBusMarker) {
      map.removeLayer(activeBusMarker);
      activeBusMarker = null;
    }

    if (!routeId) {
      statusText.textContent = "Selecione uma rota";
      statusDot.className = "status-dot";
      return;
    }

    const selectedRoute = routesList.find(r => r.id === routeId);
    let coords = [schoolCoords];
    try {
      if (selectedRoute && selectedRoute.coordenadas) {
        coords = JSON.parse(selectedRoute.coordenadas);
      }
    } catch (err) {
      console.error("Erro ao analisar coordenadas da rota:", err);
    }

    activePolyline = L.polyline(coords, { color: '#16a34a', weight: 4 }).addTo(map);
    map.fitBounds(activePolyline.getBounds());
 
    activeBusMarker = L.marker(coords[0] || schoolCoords, { icon: busIcon }).addTo(map);
    const startPoint = coords[0] || schoolCoords;
    valLat.textContent = startPoint[0].toFixed(5);
    valLng.textContent = startPoint[1].toFixed(5);
 
    statusText.textContent = "Pronto para iniciar";
    statusDot.className = "status-dot";
  });

  // Toggle Sharing
  btnToggleShare.addEventListener('click', () => {
    const routeId = routeSelect.value;
    if (!routeId) {
      alert("Por favor, selecione uma rota primeiro.");
      return;
    }

    if (isSharing) {
      stopSharing();
    } else {
      startSharing(routeId);
    }
  });

  function startSharing(routeId) {
    isSharing = true;
    routeSelect.disabled = true;
    btnToggleShare.classList.add('active');
    btnText.textContent = "Parar Transmissão";
    statusDot.classList.add('active');
    statusText.textContent = "Transmitindo GPS ao vivo...";
    statusText.style.color = "#16a34a";

    const selectedRoute = routesList.find(r => r.id === routeId);
    let coords = [schoolCoords];
    try {
      if (selectedRoute && selectedRoute.coordenadas) {
        coords = JSON.parse(selectedRoute.coordenadas);
      }
    } catch (err) {
      console.error("Erro ao analisar coordenadas da rota para transmissao:", err);
    }
    simulatedIndex = 0;
    simulatedDirection = 1;

    // Try real geolocation
    if ("geolocation" in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          updateAndSendLocation(routeId, lat, lng, selectedRoute.motorista, "Em Movimento");
        },
        (error) => {
          console.warn("Geolocation API unavailable. Falling back to route simulation.", error);
        },
        { enableHighAccuracy: true }
      );
    }

    // simulated path ticker
    shareInterval = setInterval(() => {
      // If we don't have active Geolocation, simulate movements along the path
      if (!watchId || valLat.textContent === coords[0][0].toFixed(5)) {
        simulatedIndex += simulatedDirection;
        if (simulatedIndex >= coords.length) {
          simulatedIndex = coords.length - 2;
          simulatedDirection = -1;
        } else if (simulatedIndex < 0) {
          simulatedIndex = 1;
          simulatedDirection = 1;
        }
        
        const nextPos = coords[simulatedIndex];
        updateAndSendLocation(routeId, nextPos[0], nextPos[1], selectedRoute.motorista, "Em Movimento");
      }
    }, 4000);

    // Audit log
    fetch(`${window.API_CONFIG.log}/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `Motorista ${userNome} iniciou transmissão da Rota ${routeId}`,
        serviceName: 'core-service',
        severity: 'INFO'
      })
    }).catch(err => console.error("Audit log failed:", err));
  }

  function stopSharing() {
    isSharing = false;
    routeSelect.disabled = false;
    btnToggleShare.classList.remove('active');
    btnText.textContent = "Iniciar Transmissão";
    statusDot.classList.remove('active');
    statusText.textContent = "Transmissão parada.";
    statusText.style.color = "#64748b";

    if (shareInterval) {
      clearInterval(shareInterval);
      shareInterval = null;
    }
    if (watchId) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }

    const routeId = routeSelect.value;
    const selectedRoute = routesList.find(r => r.id === routeId);
    
    if (activeBusMarker) {
      const pos = activeBusMarker.getLatLng();
      updateAndSendLocation(routeId, pos.lat, pos.lng, selectedRoute ? selectedRoute.motorista : 'Motorista', "Parado");
    }

    // Audit log
    fetch(`${window.API_CONFIG.log}/logs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: `Motorista ${userNome} parou transmissão da Rota ${routeId}`,
        serviceName: 'core-service',
        severity: 'INFO'
      })
    }).catch(err => console.error("Audit log failed:", err));
  }

  function updateAndSendLocation(routeId, lat, lng, driverName, status) {
    if (activeBusMarker) {
      activeBusMarker.setLatLng([lat, lng]);
      map.panTo([lat, lng]);
    }
    
    valLat.textContent = lat.toFixed(5);
    valLng.textContent = lng.toFixed(5);

    const payload = {
      routeId: routeId,
      latitude: lat,
      longitude: lng,
      driverName: driverName,
      status: status,
      timestamp: Date.now()
    };

    fetch(`${window.API_CONFIG.core}/routes/location`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })
    .then(res => {
      if (!res.ok) console.error("HTTP sharing error status:", res.status);
    })
    .catch(err => {
      console.warn("Failed to transmit coordinates to core API.", err);
    });
  }

  // Logout Button
  const btnLogout = document.getElementById('btn-logout');
  btnLogout.addEventListener('click', (e) => {
    e.preventDefault();
    stopSharing();
    localStorage.clear();
    window.location.href = 'login.html';
  });
});
