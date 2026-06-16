document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Map centered on Vila Mariana, São Paulo
  const schoolCoords = [-23.587, -46.643];
  const map = L.map('map', {
    zoomControl: false // We will place zoom control in top right or keep standard but clean
  }).setView(schoolCoords, 14);

  // Add zoom control to a cleaner position
  L.control.zoom({ position: 'topright' }).addTo(map);

  // Load OpenStreetMap tiles
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);

  // 2. Define Custom DivIcons using inline SVG
  // School Icon (Blue badge with graduation hat)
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

  // School Bus Icon (Yellow badge with side-facing bus SVG matching favicon/mockup)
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

  // 3. Draw School Marker
  L.marker(schoolCoords, { icon: schoolIcon })
    .addTo(map)
    .bindPopup('<b>Colégio Objetivo</b><br>Ponto central de saída dos transportes.');

  // 4. Predefine Routes & Simulated Path Coordinates
  const routesData = {
    1: {
      id: "Rota 01",
      destination: "Centro / Colégio Objetivo",
      driver: "Tio João",
      plate: "ABC-1234",
      status: "Em Movimento",
      eta: "12 min",
      color: "#254edb",
      coords: [
        schoolCoords,
        [-23.589, -46.641],
        [-23.592, -46.639],
        [-23.595, -46.637],
        [-23.598, -46.635],
        [-23.600, -46.638],
        [-23.598, -46.641],
        [-23.595, -46.644],
        [-23.591, -46.645],
        schoolCoords
      ],
      currentIndex: 0,
      direction: 1, // 1 = forward, -1 = backward
      marker: null,
      polyline: null
    },
    2: {
      id: "Rota 02",
      destination: "Jardim América / Adventista",
      driver: "Tia Maria",
      plate: "XYZ-9876",
      status: "Em Movimento",
      eta: "5 min",
      color: "#16a34a",
      coords: [
        schoolCoords,
        [-23.585, -46.646],
        [-23.583, -46.649],
        [-23.580, -46.652],
        [-23.577, -46.650],
        [-23.581, -46.647],
        [-23.584, -46.644],
        schoolCoords
      ],
      currentIndex: 2,
      direction: 1,
      marker: null,
      polyline: null
    },
    3: {
      id: "Rota 05",
      destination: "Zona Sul / Colégio Anglo",
      driver: "Tio Pedro",
      plate: "KHS-5521",
      status: "Embarque",
      eta: "25 min",
      color: "#d97706",
      coords: [
        schoolCoords,
        [-23.590, -46.647],
        [-23.594, -46.650],
        [-23.598, -46.653],
        [-23.601, -46.650],
        [-23.596, -46.646],
        [-23.591, -46.644],
        schoolCoords
      ],
      currentIndex: 0,
      direction: 0, // 0 = stopped (embarque)
      marker: null,
      polyline: null
    }
  };

  let focusedRouteId = 1; // Default focused route

  // Draw routes and place initial markers
  Object.keys(routesData).forEach((key) => {
    const route = routesData[key];
    const initialPos = route.coords[route.currentIndex];

    // Create polyline for route path (semi-transparent initially)
    route.polyline = L.polyline(route.coords, {
      color: key == focusedRouteId ? '#254edb' : '#94a3b8',
      weight: key == focusedRouteId ? 4 : 2.5,
      opacity: key == focusedRouteId ? 0.85 : 0.45
    }).addTo(map);

    // Create bus marker
    route.marker = L.marker(initialPos, { icon: busIcon }).addTo(map);
    route.marker.bindPopup(`
      <div class="popup-bus-info">
        <h3>${route.id} - ${route.driver}</h3>
        <p><b>Destino:</b> ${route.destination}</p>
        <p><b>Placa:</b> ${route.plate}</p>
        <p><b>Status:</b> ${route.status}</p>
      </div>
    `);
  });

  // Focus camera to default route
  focusRoute(focusedRouteId);

  // 5. Connect Sidebar Cards
  const routeCards = document.querySelectorAll('.route-card');
  const overlayCard = document.getElementById('overlay-card');
  const overlayTitle = document.getElementById('overlay-title');
  const overlayDetail = document.getElementById('overlay-detail');

  routeCards.forEach((card) => {
    card.addEventListener('click', () => {
      const routeId = card.getAttribute('data-route-id');
      
      // Toggle active classes on sidebar cards
      routeCards.forEach(c => c.classList.remove('active-card'));
      card.classList.add('active-card');

      focusRoute(routeId);
    });
  });

  // Function to fly map camera to the target bus and update overlays
  function focusRoute(routeId) {
    focusedRouteId = routeId;
    const route = routesData[routeId];
    const busPos = route.marker.getLatLng();

    // Fly camera to location
    map.flyTo(busPos, 15, { animate: true, duration: 1.2 });

    // Open marker popup
    setTimeout(() => {
      route.marker.openPopup();
    }, 1200);

    // Highlight active route polyline on map, dim others
    Object.keys(routesData).forEach((key) => {
      const r = routesData[key];
      if (key == routeId) {
        r.polyline.setStyle({ color: '#254edb', weight: 4, opacity: 0.85 });
      } else {
        r.polyline.setStyle({ color: '#94a3b8', weight: 2.5, opacity: 0.45 });
      }
    });

    // Update overlay card details
    overlayTitle.textContent = `${route.id} - ${route.destination}`;
    overlayDetail.innerHTML = `
      <b>Motorista:</b> ${route.driver}<br>
      <b>Placa:</b> ${route.plate}<br>
      <b>Status:</b> ${route.status}<br>
      <b>Tempo Estimado:</b> ${route.eta}
    `;
  }

  // 6. Simulate Real-time Bus Movement
  setInterval(() => {
    Object.keys(routesData).forEach((key) => {
      const route = routesData[key];
      
      // Skip if route is stopped (direction = 0)
      if (route.direction === 0) return;

      // Update current index based on direction
      route.currentIndex += route.direction;

      // Handle path boundary limits (looping paths)
      if (route.currentIndex >= route.coords.length) {
        route.currentIndex = route.coords.length - 2;
        route.direction = -1; // Reverse direction
      } else if (route.currentIndex < 0) {
        route.currentIndex = 1;
        route.direction = 1; // Reverse direction
      }

      // Update marker coordinates smoothly
      const nextPos = route.coords[route.currentIndex];
      route.marker.setLatLng(nextPos);

      // If this is the currently focused route, center camera and update popup info
      if (focusedRouteId == key) {
        map.panTo(nextPos);
        route.marker.getPopup().setContent(`
          <div class="popup-bus-info">
            <h3>${route.id} - ${route.driver}</h3>
            <p><b>Destino:</b> ${route.destination}</p>
            <p><b>Placa:</b> ${route.plate}</p>
            <p><b>Status:</b> ${route.status} (Em Movimento)</p>
          </div>
        `);
      }
    });
  }, 4000); // Trigger every 4 seconds

  // 7. Logout Button
  const btnLogout = document.getElementById('btn-logout');
  btnLogout.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.href = 'login.html';
  });
});
