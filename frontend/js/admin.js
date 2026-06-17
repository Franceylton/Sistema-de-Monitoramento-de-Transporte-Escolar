document.addEventListener('DOMContentLoaded', () => {
  // 1. Session check
  const token = localStorage.getItem('token');
  const userNome = localStorage.getItem('nome') || 'Administrador';
  const userRole = localStorage.getItem('role');
  
  if (!token || userRole !== 'ADMIN') {
    alert('Acesso restrito a administradores autorizados.');
    window.location.href = 'login.html';
    return;
  }

  // Update Header Profile
  const adminNameEl = document.getElementById('admin-name');
  const adminAvatarEl = document.getElementById('admin-avatar');
  if (adminNameEl) adminNameEl.textContent = userNome;
  if (adminAvatarEl) {
    adminAvatarEl.textContent = userNome.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  }

  // UI Elements
  const logTbody = document.getElementById('log-tbody');
  const metricUsers = document.getElementById('metric-users');
  const metricLogs = document.getElementById('metric-logs');
  const metricRoutes = document.getElementById('metric-routes');
  const btnRefresh = document.getElementById('btn-refresh');
  const managerRoutesList = document.getElementById('manager-routes-list');
  const btnAddRoute = document.getElementById('btn-add-route');
  
  // Drawing Banner Elements
  const drawingBanner = document.getElementById('drawing-banner');
  const btnDrawSave = document.getElementById('btn-draw-save');
  const btnDrawCancel = document.getElementById('btn-draw-cancel');
  
  // Modal Elements
  const routeModal = document.getElementById('route-modal');
  const routeForm = document.getElementById('route-form');
  const btnModalCancel = document.getElementById('btn-modal-cancel');
  const routeNameInput = document.getElementById('route-name');
  const routeDestInput = document.getElementById('route-dest');
  const routeDriverInput = document.getElementById('route-driver');
  const routePlateInput = document.getElementById('route-plate');
  const routeEtaInput = document.getElementById('route-eta');

  // Initialize Admin Map
  const schoolCoords = [-23.587, -46.643];
  const map = L.map('admin-map', {
    zoomControl: false
  }).setView(schoolCoords, 14);

  L.control.zoom({ position: 'topright' }).addTo(map);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap contributors'
  }).addTo(map);

  // School Marker
  const schoolIcon = L.divIcon({
    className: 'custom-school-icon',
    html: `
      <div style="background-color: #254edb; width: 30px; height: 30px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.2);">
        <svg style="width: 14px; height: 14px; fill: white;" viewBox="0 0 24 24">
          <path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3z"/>
        </svg>
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15]
  });
  L.marker(schoolCoords, { icon: schoolIcon }).addTo(map).bindPopup('Colégio Objetivo (Ponto de Origem)');

  let activeRoutes = [];
  let mapRouteLayers = {};
  let selectedRouteId = null;
  let refreshInterval = null;

  // Drawing state variables
  let isDrawingMode = false;
  let drawnPoints = [];
  let drawingPolyline = null;
  let drawingMarkers = [];

  // 2. Fetch and Render Routes
  function loadRoutes() {
    if (isDrawingMode) return; // Don't interrupt drawing with redraws

    fetch(`${window.API_CONFIG.core}/routes`)
      .then(res => res.json())
      .then(routes => {
        activeRoutes = routes;
        metricRoutes.textContent = routes.length;
        renderRoutesList(routes);
        plotRoutesOnMap(routes);
      })
      .catch(err => {
        console.error("Erro ao carregar rotas no admin:", err);
        managerRoutesList.innerHTML = `<div style="text-align: center; color: #ef4444; padding: 20px; font-size: 13px;">Falha ao carregar rotas da API.</div>`;
      });
  }

  function renderRoutesList(routes) {
    managerRoutesList.innerHTML = '';
    
    if (routes.length === 0) {
      managerRoutesList.innerHTML = `<div style="text-align: center; color: #64748b; padding: 20px; font-size: 13px;">Nenhuma rota cadastrada.</div>`;
      return;
    }

    routes.forEach(route => {
      const isSelected = route.id == selectedRouteId;
      const item = document.createElement('div');
      item.className = `manager-route-item ${isSelected ? 'selected' : ''}`;
      item.setAttribute('data-id', route.id);
      
      item.innerHTML = `
        <div class="manager-route-info">
          <h4>${route.nome}</h4>
          <p>${route.destino} (${route.tempoEstimado})</p>
          <p style="font-size: 9px; opacity:0.85; margin-top:2px;">Condutor: ${route.motorista} | Placa: ${route.placa}</p>
        </div>
        <button class="btn-delete-route" title="Excluir Rota" onclick="event.stopPropagation(); window.deleteRoute('${route.id}')">
          <svg style="width: 16px; height: 16px;" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
          </svg>
        </button>
      `;

      item.addEventListener('click', () => {
        selectRoute(route.id);
      });

      managerRoutesList.appendChild(item);
    });
  }

  function plotRoutesOnMap(routes) {
    // Clear old polylines
    Object.keys(mapRouteLayers).forEach(id => {
      map.removeLayer(mapRouteLayers[id]);
    });
    mapRouteLayers = {};

    routes.forEach(route => {
      try {
        if (!route.coordenadas) return;
        const coords = JSON.parse(route.coordenadas);
        if (coords.length < 2) return;

        const isSelected = route.id == selectedRouteId;
        const polyline = L.polyline(coords, {
          color: isSelected ? '#254edb' : '#64748b',
          weight: isSelected ? 5 : 2.5,
          opacity: isSelected ? 0.9 : 0.45
        }).addTo(map);

        mapRouteLayers[route.id] = polyline;
      } catch (err) {
        console.error("Erro ao plotar rota " + route.id, err);
      }
    });
  }

  function selectRoute(routeId) {
    selectedRouteId = routeId;
    
    // Highlight sidebar
    document.querySelectorAll('.manager-route-item').forEach(item => {
      if (item.getAttribute('data-id') == routeId) {
        item.classList.add('selected');
      } else {
        item.classList.remove('selected');
      }
    });

    // Update map polylines styling
    Object.keys(mapRouteLayers).forEach(id => {
      const poly = mapRouteLayers[id];
      if (id == routeId) {
        poly.setStyle({ color: '#254edb', weight: 5, opacity: 0.9 });
        poly.bringToFront();
        map.fitBounds(poly.getBounds(), { padding: [30, 30] });
      } else {
        poly.setStyle({ color: '#64748b', weight: 2.5, opacity: 0.45 });
      }
    });
  }

  // Expose delete to window context for onclick trigger
  window.deleteRoute = function(routeId) {
    if (!confirm("Deseja realmente excluir esta rota definitivamente? Os passageiros e motoristas não conseguirão mais acessá-la.")) {
      return;
    }

    fetch(`${window.API_CONFIG.core}/routes/${routeId}`, {
      method: 'DELETE'
    })
    .then(async (res) => {
      if (!res.ok) throw new Error("Erro status " + res.status);
      
      // Send log
      fetch(`${window.API_CONFIG.log}/logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Administrador excluiu a Rota ID: ${routeId}`,
          serviceName: 'core-service',
          severity: 'WARN'
        })
      }).catch(err => console.error("Audit log failed:", err));

      alert("Rota excluída com sucesso!");
      if (selectedRouteId == routeId) selectedRouteId = null;
      loadRoutes();
      fetchLogs();
    })
    .catch(err => {
      alert("Falha ao excluir rota do servidor.");
      console.error(err);
    });
  };

  // 3. Drawing Mode Logic
  btnAddRoute.addEventListener('click', () => {
    isDrawingMode = true;
    drawnPoints = [];
    drawingMarkers = [];
    selectedRouteId = null;

    // UI transitions
    btnAddRoute.disabled = true;
    drawingBanner.style.display = 'block';

    // Clear map layers temporarily for clear focus
    Object.keys(mapRouteLayers).forEach(id => {
      map.removeLayer(mapRouteLayers[id]);
    });

    // Initialize temporary drawing polyline
    drawingPolyline = L.polyline([], { color: '#ef4444', weight: 4, dashArray: '5, 10' }).addTo(map);

    // Bind map click listener
    map.on('click', onMapClick);
  });

  function onMapClick(e) {
    const lat = e.latlng.lat;
    const lng = e.latlng.lng;
    drawnPoints.push([lat, lng]);

    // Update line
    drawingPolyline.setLatLngs(drawnPoints);

    // Add click indicator circle dot
    const dot = L.circleMarker(e.latlng, {
      radius: 6,
      fillColor: '#ef4444',
      color: '#ffffff',
      weight: 2,
      fillOpacity: 1,
      interactive: true
    }).addTo(map);

    // Clicking dot deletes it
    dot.on('click', (ev) => {
      L.DomEvent.stopPropagation(ev);
      map.removeLayer(dot);
      const index = drawingMarkers.indexOf(dot);
      if (index > -1) {
        drawingMarkers.splice(index, 1);
        drawnPoints.splice(index, 1);
        drawingPolyline.setLatLngs(drawnPoints);
      }
    });

    drawingMarkers.push(dot);
  }

  // Cancel Drawing Mode
  btnDrawCancel.addEventListener('click', () => {
    exitDrawingMode();
    loadRoutes();
  });

  function exitDrawingMode() {
    isDrawingMode = false;
    btnAddRoute.disabled = false;
    drawingBanner.style.display = 'none';

    // Unbind map click
    map.off('click', onMapClick);

    // Clean drawing objects
    if (drawingPolyline) {
      map.removeLayer(drawingPolyline);
      drawingPolyline = null;
    }
    drawingMarkers.forEach(dot => map.removeLayer(dot));
    drawingMarkers = [];
    drawnPoints = [];
  }

  // Save Drawn Points
  btnDrawSave.addEventListener('click', () => {
    if (drawnPoints.length < 2) {
      alert("Por favor, clique no mapa para desenhar pelo menos 2 pontos da rota antes de salvar.");
      return;
    }

    // Open metadata form modal
    routeModal.style.display = 'flex';
  });

  // Modal Cancel Action
  btnModalCancel.addEventListener('click', () => {
    routeModal.style.display = 'none';
  });

  // Modal Save Form Action
  routeForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const name = routeNameInput.value.trim();
    const dest = routeDestInput.value.trim();
    const driver = routeDriverInput.value.trim();
    const plate = routePlateInput.value.trim();
    const eta = routeEtaInput.value.trim();

    const newRouteData = {
      nome: name,
      destino: dest,
      motorista: driver,
      placa: plate,
      tempoEstimado: eta,
      status: "Parado",
      coordenadas: JSON.stringify(drawnPoints)
    };

    fetch(`${window.API_CONFIG.core}/routes`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(newRouteData)
    })
    .then(async (res) => {
      if (!res.ok) throw new Error("Erro status " + res.status);
      const data = await res.json();
      
      // Async audit log
      fetch(`${window.API_CONFIG.log}/logs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: `Administrador criou nova Rota: ${name} (${dest}) conduzida por ${driver}`,
          serviceName: 'core-service',
          severity: 'INFO'
        })
      }).catch(err => console.error("Audit log failed:", err));

      alert("Rota criada com sucesso!");
      
      // Reset layout
      routeModal.style.display = 'none';
      routeForm.reset();
      exitDrawingMode();
      loadRoutes();
      fetchLogs();
    })
    .catch(err => {
      alert("Falha ao salvar a nova rota no servidor.");
      console.error(err);
    });
  });


  // 4. Fetch Logs and metrics
  function fetchLogs() {
    fetch(`${window.API_CONFIG.log}/logs`)
      .then(res => {
        if (!res.ok) throw new Error("HTTP error " + res.status);
        return res.json();
      })
      .then(logs => {
        metricLogs.textContent = logs.length;
        
        // Count unique users in logs
        const emails = new Set();
        logs.forEach(log => {
          const match = log.message.match(/Usuário\s+([^\s]+)/i);
          if (match && match[1]) {
            emails.add(match[1]);
          }
        });
        metricUsers.textContent = Math.max(3, emails.size + 1);

        if (logs.length === 0) {
          logTbody.innerHTML = `
            <tr>
              <td colspan="4" style="text-align: center; color: #64748b; padding: 30px;">Nenhum evento registrado no log-service.</td>
            </tr>
          `;
          return;
        }

        logTbody.innerHTML = '';
        logs.forEach(log => {
          const row = document.createElement('tr');
          const date = new Date(log.timestamp);
          const timeStr = date.toLocaleDateString('pt-BR') + ' ' + date.toLocaleTimeString('pt-BR');
          
          const sev = (log.severity || 'info').toLowerCase();
          const sevClass = sev === 'error' ? 'sev-error' : (sev === 'warn' ? 'sev-warn' : 'sev-info');

          row.innerHTML = `
            <td class="text-timestamp">${timeStr}</td>
            <td style="font-weight: 600; color: #475569;">${log.serviceName}</td>
            <td><span class="badge-sev ${sevClass}">${log.severity}</span></td>
            <td style="color: #334155;">${log.message}</td>
          `;
          logTbody.appendChild(row);
        });
      })
      .catch(error => {
        console.warn("Failed to fetch logs from API.", error);
        logTbody.innerHTML = `
          <tr>
            <td colspan="4" style="text-align: center; color: #b91c1c; padding: 30px; font-weight: 500;">
              Erro de conexão com o log-service API.
            </td>
          </tr>
        `;
      });
  }

  // Initial runs
  loadRoutes();
  fetchLogs();

  // Polling updates
  refreshInterval = setInterval(() => {
    loadRoutes();
    fetchLogs();
  }, 5000);

  // Refresh button action
  btnRefresh.addEventListener('click', (e) => {
    e.preventDefault();
    const icon = btnRefresh.querySelector('svg');
    if (icon) {
      icon.style.transform = 'rotate(360deg)';
      icon.style.transition = 'transform 0.6s ease';
      setTimeout(() => {
        icon.style.transform = 'none';
        icon.style.transition = 'none';
      }, 600);
    }
    loadRoutes();
    fetchLogs();
  });

  // Logout Button
  const btnLogout = document.getElementById('btn-logout');
  btnLogout.addEventListener('click', (e) => {
    e.preventDefault();
    if (refreshInterval) clearInterval(refreshInterval);
    localStorage.clear();
    window.location.href = 'login.html';
  });
});
