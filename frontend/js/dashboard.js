document.addEventListener('DOMContentLoaded', () => {
  // 1. Session check
  const token = localStorage.getItem('token');
  const userNome = localStorage.getItem('nome') || 'Ana Silva';
  const userRole = localStorage.getItem('role') || 'Responsável';
  
  if (!token) {
    window.location.href = 'login.html';
    return;
  }

  // Update Header Profile
  const userNameEl = document.querySelector('.user-name');
  const userRoleEl = document.querySelector('.user-role');
  const userAvatarEl = document.querySelector('.user-avatar');
  if (userNameEl) userNameEl.textContent = userNome;
  if (userRoleEl) userRoleEl.textContent = userRole === 'ADMIN' ? 'Administrador' : (userRole === 'DRIVER' ? 'Motorista' : 'Responsável');
  if (userAvatarEl && userNome) {
    const initials = userNome.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
    userAvatarEl.textContent = initials;
  }

  // 2. Initialize Map centered on Vila Mariana, São Paulo
  const schoolCoords = [-23.587, -46.643];
  const map = L.map('map', {
    zoomControl: false
  }).setView(schoolCoords, 14);

  L.control.zoom({ position: 'topright' }).addTo(map);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);

  // SVG Icons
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
      <div style="background-color: #f59e0b; width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2.5px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.25); transition: transform 0.2s ease;">
        <svg style="width: 24px; height: 24px;" viewBox="10 25 80 52" xmlns="http://www.w3.org/2000/svg">
          <rect x="15.5" y="38" width="3.5" height="10" rx="1.75" fill="white" />
          <rect x="81" y="38" width="3.5" height="10" rx="1.75" fill="white" />
          <path d="M 25,60 L 75,60 Q 78,60 78,57 L 78,48 Q 78,38 72,31 L 28,31 Q 22,31 22,38 L 22,57 Q 22,60 25,60 Z" fill="white" />
          <circle cx="34" cy="64" r="11.5" fill="white" />
          <circle cx="66" cy="64" r="11.5" fill="white" />
          <circle cx="34" cy="64" r="4.5" fill="#f59e0b" />
          <circle cx="66" cy="64" r="4.5" fill="#f59e0b" />
          <rect x="25" y="36" width="12" height="14" rx="2" fill="#f59e0b" />
          <rect x="40" y="36" width="17" height="14" rx="2" fill="#f59e0b" />
          <path d="M 62,36 L 71,36 Q 74.5,36 75.5,39 L 77.5,45 Q 78.5,48 76.5,50 L 62,50 Q 60,50 60,48 L 60,38 Q 60,36 62,36 Z" fill="#f59e0b" />
        </svg>
      </div>
    `,
    iconSize: [38, 38],
    iconAnchor: [19, 19]
  });

  L.marker(schoolCoords, { icon: schoolIcon })
    .addTo(map)
    .bindPopup('<b>Colégio Objetivo</b><br>Ponto central de saída dos transportes.');

  // Coordinates are now parsed dynamically from the 'coordenadas' property of each route.


  let routesData = {};
  let focusedRouteId = "1";

  const routesListEl = document.getElementById('routes-list');
  const routesCountEl = document.getElementById('routes-count');
  const overlayCard = document.getElementById('overlay-card');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayDetail = document.getElementById('overlay-detail');

  // Load active routes from API
  fetch(`${window.API_CONFIG.core}/routes`)
    .then(res => res.json())
    .then(routes => {
      if (routes.length === 0) throw new Error("No routes in DB");
      renderRoutes(routes);
    })
    .catch(error => {
      console.warn("Failed to fetch routes from API. Using local mock list.", error);
      // Mock routes if server is down
      const mockRoutes = [
        { id: "1", nome: "Rota 01", destino: "Centro / Colégio Objetivo", motorista: "Tio João", placa: "ABC-1234", status: "Parado", tempoEstimado: "12 min" },
        { id: "2", nome: "Rota 02", destino: "Jardim América / Adventista", motorista: "Tia Maria", placa: "XYZ-9876", status: "Parado", tempoEstimado: "5 min" },
        { id: "3", nome: "Rota 05", destino: "Zona Sul / Colégio Anglo", motorista: "Tio Pedro", placa: "KHS-5521", status: "Parado", tempoEstimado: "25 min" }
      ];
      renderRoutes(mockRoutes);
    });

  function renderRoutes(routes) {
    routesListEl.innerHTML = '';
    routesCountEl.textContent = `${routes.length} Rotas`;

    routes.forEach((route, index) => {
      const isFocused = route.id == focusedRouteId;
      const card = document.createElement('div');
      card.className = `route-card ${isFocused ? 'active-card' : ''}`;
      card.id = `route-card-${route.id}`;
      card.setAttribute('data-route-id', route.id);
      
      const statusClass = route.status === 'Embarque' ? 'pulse-yellow' : (route.status === 'Parado' ? 'pulse-yellow' : 'pulse-green');

      card.innerHTML = `
        <div class="route-info-row">
          <div class="route-title-group">
            <span class="route-id">${route.nome}</span>
            <span class="route-status ${statusClass}" id="status-badge-${route.id}">${route.status}</span>
          </div>
          <span class="eta-label">Est. ${route.tempoEstimado}</span>
        </div>
        <h3 class="route-destination">${route.destino}</h3>
        <div class="route-meta">
          <div class="meta-item">
            <span class="meta-label">Motorista:</span>
            <span class="meta-value">${route.motorista}</span>
          </div>
          <div class="meta-item">
            <span class="meta-label">Placa:</span>
            <span class="meta-value">${route.placa}</span>
          </div>
        </div>
      `;

      card.addEventListener('click', () => {
        document.querySelectorAll('.route-card').forEach(c => c.classList.remove('active-card'));
        card.classList.add('active-card');
        focusRoute(route.id);
      });

      routesListEl.appendChild(card);

      // Draw map routes
      let pathCoords = [schoolCoords];
      try {
        if (route.coordenadas) {
          pathCoords = JSON.parse(route.coordenadas);
        }
      } catch (err) {
        console.error("Erro ao analisar coordenadas da rota " + route.id, err);
      }

      const polyline = L.polyline(pathCoords, {
        color: isFocused ? '#254edb' : '#94a3b8',
        weight: isFocused ? 4 : 2.5,
        opacity: isFocused ? 0.85 : 0.45
      }).addTo(map);

      // Initial bus marker pos (default to first point of path)
      const initialPos = pathCoords[0] || schoolCoords;
      const marker = L.marker(initialPos, { icon: busIcon }).addTo(map);
      marker.bindPopup(`
        <div class="popup-bus-info">
          <h3>${route.nome} - ${route.motorista}</h3>
          <p><b>Destino:</b> ${route.destino}</p>
          <p><b>Placa:</b> ${route.placa}</p>
          <p><b>Status:</b> <span id="popup-status-${route.id}">${route.status}</span></p>
        </div>
      `);

      routesData[route.id] = {
        id: route.id,
        nome: route.nome,
        destino: route.destino,
        motorista: route.motorista,
        placa: route.placa,
        status: route.status,
        eta: route.tempoEstimado,
        coords: pathCoords,
        currentIndex: 0,
        direction: route.status === 'Embarque' || route.status === 'Parado' ? 0 : 1,
        marker: marker,
        polyline: polyline
      };
    });

    focusRoute(focusedRouteId);
    connectWebSocket();
    startLocalSimulation();
  }

  function focusRoute(routeId) {
    focusedRouteId = routeId;
    const route = routesData[routeId];
    if (!route) return;

    const busPos = route.marker.getLatLng();
    map.flyTo(busPos, 15, { animate: true, duration: 1.2 });

    setTimeout(() => {
      route.marker.openPopup();
    }, 1200);

    Object.keys(routesData).forEach((key) => {
      const r = routesData[key];
      if (key == routeId) {
        r.polyline.setStyle({ color: '#254edb', weight: 4, opacity: 0.85 });
      } else {
        r.polyline.setStyle({ color: '#94a3b8', weight: 2.5, opacity: 0.45 });
      }
    });

    overlayTitle.textContent = `${route.nome} - ${route.destino}`;
    overlayDetail.innerHTML = `
      <b>Motorista:</b> ${route.motorista}<br>
      <b>Placa:</b> ${route.placa}<br>
      <b>Status:</b> ${route.status}<br>
      <b>Tempo Estimado:</b> ${route.eta}
    `;
  }

  // 3. WebSocket Real-Time connection
  let stompClient = null;

  function connectWebSocket() {
    console.log("Connecting to WebSocket on URL:", window.API_CONFIG.websocket);
    const socket = new SockJS(window.API_CONFIG.websocket);
    stompClient = Stomp.over(socket);
    stompClient.debug = null; // Quiet logs

    stompClient.connect({}, (frame) => {
      console.log('Connected to WebSocket server!');
      
      stompClient.subscribe('/topic/bus-location', (message) => {
        const update = JSON.parse(message.body);
        console.log('WebSocket Coordinate Update received:', update);
        handleRealTimeUpdate(update);
      });
    }, (error) => {
      console.warn('WebSocket connection failed. Local simulator fallback is active.', error);
    });
  }

  function handleRealTimeUpdate(update) {
    const route = routesData[update.routeId];
    if (!route) return;

    // Stop local simulation for this route
    route.isRealTime = true;
    route.direction = 0;

    const newPos = [update.latitude, update.longitude];
    route.marker.setLatLng(newPos);

    if (update.status) {
      route.status = update.status;
      const statusBadge = document.getElementById(`status-badge-${update.routeId}`);
      if (statusBadge) {
        statusBadge.textContent = update.status;
        statusBadge.className = `route-status ${update.status === 'Embarque' ? 'pulse-yellow' : (update.status === 'Parado' ? 'pulse-yellow' : 'pulse-green')}`;
      }
    }

    if (focusedRouteId == update.routeId) {
      map.panTo(newPos);
      
      const popupStatus = document.getElementById(`popup-status-${update.routeId}`);
      if (popupStatus) popupStatus.textContent = route.status;

      overlayDetail.innerHTML = `
        <b>Motorista:</b> ${route.motorista}<br>
        <b>Placa:</b> ${route.placa}<br>
        <b>Status:</b> ${route.status} (GPS ao vivo)<br>
        <b>Tempo Estimado:</b> ${route.eta}
      `;
    }
  }

  // 4. Local Simulation Fallback (for routes with no live updates)
  function startLocalSimulation() {
    setInterval(() => {
      Object.keys(routesData).forEach((key) => {
        const route = routesData[key];
        
        // Skip routes receiving real-time coordinates or stopped
        if (route.isRealTime || route.direction === 0) return;

        route.currentIndex += route.direction;

        if (route.currentIndex >= route.coords.length) {
          route.currentIndex = route.coords.length - 2;
          route.direction = -1;
        } else if (route.currentIndex < 0) {
          route.currentIndex = 1;
          route.direction = 1;
        }

        const nextPos = route.coords[route.currentIndex];
        route.marker.setLatLng(nextPos);

        if (focusedRouteId == key) {
          map.panTo(nextPos);
        }
      });
    }, 4000);
  }

  // 5. Logout Button
  const btnLogout = document.getElementById('btn-logout');
  btnLogout.addEventListener('click', (e) => {
    e.preventDefault();
    localStorage.clear();
    window.location.href = 'login.html';
  });
});
