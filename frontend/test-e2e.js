const http = require('http');

const request = (url, options, body) => {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const reqOptions = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port,
      path: parsedUrl.pathname + parsedUrl.search,
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    };

    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        try {
          const json = data ? JSON.parse(data) : {};
          resolve({ status: res.statusCode, headers: res.headers, body: json });
        } catch (err) {
          resolve({ status: res.statusCode, headers: res.headers, rawBody: data });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
};

async function runTests() {
  console.log("=== STARTING MICROSERVICES E2E VERIFICATION ===");

  const adminEmail = `admin-${Date.now()}@teste.com`;
  const driverEmail = `driver-${Date.now()}@teste.com`;
  
  // 1. Register Admin
  console.log("\n1. Registering Admin user...");
  try {
    const regRes = await request('http://localhost:8081/api/auth/register', { method: 'POST' }, {
      nome: "Admin Test",
      email: adminEmail,
      senha: "password123",
      role: "ADMIN"
    });
    console.log(`Registration Response Status: ${regRes.status}`, regRes.body);
    if (regRes.status !== 200 && regRes.status !== 201) {
      throw new Error("Failed to register Admin");
    }
  } catch (err) {
    console.error("Admin registration error:", err.message);
    process.exit(1);
  }

  // 2. Login Admin
  console.log("\n2. Logging in as Admin...");
  let token = "";
  try {
    const loginRes = await request('http://localhost:8081/api/auth/login', { method: 'POST' }, {
      email: adminEmail,
      senha: "password123"
    });
    console.log(`Login Response Status: ${loginRes.status}`, loginRes.body);
    if (loginRes.status !== 200) {
      throw new Error("Failed to login");
    }
    token = loginRes.body.token;
  } catch (err) {
    console.error("Login error:", err.message);
    process.exit(1);
  }

  // 3. Create Rota via core-service
  console.log("\n3. Creating new route via core-service...");
  let createdRouteId = "";
  try {
    const routeRes = await request('http://localhost:8082/api/routes', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` }
    }, {
      nome: "Rota Automática Centro 10",
      destino: "Colégio Objetivo",
      motorista: "Tio Roberto",
      placa: "FGH-9012",
      tempoEstimado: "10 min",
      coordenadas: JSON.stringify([[-23.587, -46.643], [-23.589, -46.641], [-23.592, -46.639]])
    });
    console.log(`Create Route Status: ${routeRes.status}`, routeRes.body);
    if (routeRes.status !== 200) {
      throw new Error("Failed to create route");
    }
    createdRouteId = routeRes.body.id;
  } catch (err) {
    console.error("Route creation error:", err.message);
    process.exit(1);
  }

  // 4. Retrieve routes and check
  console.log("\n4. Retrieving all routes...");
  try {
    const routesRes = await request('http://localhost:8082/api/routes', { method: 'GET' });
    console.log(`Retrieve Routes Status: ${routesRes.status}`);
    const found = routesRes.body.find(r => r.id === createdRouteId);
    if (found) {
      console.log("SUCCESS: Created route found in GET /api/routes response!", found);
    } else {
      throw new Error("Created route NOT found in get all routes response!");
    }
  } catch (err) {
    console.error("Retrieve routes error:", err.message);
    process.exit(1);
  }

  // 5. Send Live GPS coordinates update
  console.log("\n5. Transmitting live bus GPS coordinate update...");
  try {
    const locationRes = await request('http://localhost:8082/api/routes/location', {
      method: 'POST'
    }, {
      routeId: createdRouteId,
      latitude: -23.589,
      longitude: -46.641,
      driverName: "Tio Roberto",
      status: "Em Movimento",
      timestamp: Date.now()
    });
    console.log(`GPS Location Broadcast Status: ${locationRes.status}`, locationRes.body);
    if (locationRes.status !== 200) {
      throw new Error("Failed to post coordinate update");
    }
  } catch (err) {
    console.error("GPS Broadcast error:", err.message);
    process.exit(1);
  }

  // 6. Check log-service to verify audit logs
  console.log("\n6. Fetching system logs from log-service...");
  try {
    // Send a manual log first to verify direct logging
    await request('http://localhost:8083/api/logs', { method: 'POST' }, {
      message: `Test script verified communication for Rota ID: ${createdRouteId}`,
      serviceName: 'test-script',
      severity: 'INFO'
    });

    const logsRes = await request('http://localhost:8083/api/logs', { method: 'GET' });
    console.log(`Retrieve Logs Status: ${logsRes.status}`);
    const relevantLogs = logsRes.body.slice(0, 5);
    console.log("Recent System Logs:", relevantLogs);
    if (logsRes.status !== 200) {
      throw new Error("Failed to retrieve system logs");
    }
  } catch (err) {
    console.error("Log retrieval error:", err.message);
    process.exit(1);
  }

  // 7. Delete Rota via core-service
  console.log("\n7. Deleting route...");
  try {
    const delRes = await request(`http://localhost:8082/api/routes/${createdRouteId}`, {
      method: 'DELETE'
    });
    console.log(`Delete Route Status: ${delRes.status}`, delRes.body);
    if (delRes.status !== 200) {
      throw new Error("Failed to delete route");
    }
  } catch (err) {
    console.error("Route deletion error:", err.message);
    process.exit(1);
  }

  console.log("\n=== ALL E2E API VERIFICATIONS PASSED SUCCESSFULLY ===");
}

runTests();
