import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function AdminPage() {
  const navigate = useNavigate();

  // ---------------- AUTH ----------------
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // ---------------- MAP ----------------
  const mapRef = useRef(null);
  const mapObj = useRef(null);
  const patientMarker = useRef(null);
  const ambulanceMarkers = useRef([]);

  // ---------------- DATA ----------------
  const [patient, setPatient] = useState({
    name: "Rahul Verma",
    age: 52,
    condition: "Heart Attack",
    status: "Waiting",
    priority: "High",
    lat: 21.1458,
    lng: 79.0882,
  });

  const [ambulances, setAmbulances] = useState([
    { id: "MH-31 A102", driver: "Ravi", status: "Dispatched", lat: 21.1400, lng: 79.0800 },
    { id: "MH-31 B221", driver: "Amit", status: "Available", lat: 21.1500, lng: 79.0900 },
    { id: "MH-31 C884", driver: "Suresh", status: "Returning", lat: 21.1350, lng: 79.0700 },
    { id: "MH-31 D998", driver: "Manoj", status: "Available", lat: 21.1550, lng: 79.0950 },
  ]);

  const [logs, setLogs] = useState([
    "System booted",
    "Emergency network connected",
    "Waiting for admin actions",
  ]);

  // ---------------- LOGIN ----------------
  const login = () => {
    if (username === "admin" && password === "admin") {
      setLoggedIn(true);
      setLogs((l) => ["Admin logged in", ...l]);
    } else {
      alert("Invalid credentials");
    }
  };

  // ---------------- LOAD LEAFLET ----------------
  useEffect(() => {
    if (!document.getElementById("leaflet-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }
    if (!window.L) {
      const script = document.createElement("script");
      script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
      document.body.appendChild(script);
    }
  }, []);

  // ---------------- INIT MAP ----------------
  useEffect(() => {
    if (!loggedIn || !window.L || mapObj.current) return;

    mapObj.current = window.L.map(mapRef.current).setView(
      [patient.lat, patient.lng],
      13
    );

    window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(
      mapObj.current
    );

    const patientIcon = window.L.icon({
      iconUrl: "https://cdn-icons-png.flaticon.com/512/2967/2967350.png",
      iconSize: [40, 40],
    });

    const ambIcon = window.L.icon({
      iconUrl: "https://cdn-icons-png.flaticon.com/512/2967/2967358.png",
      iconSize: [40, 40],
    });

    patientMarker.current = window.L
      .marker([patient.lat, patient.lng], { icon: patientIcon })
      .addTo(mapObj.current)
      .bindPopup("🧍 Patient");

    ambulances.forEach((a) => {
      const m = window.L
        .marker([a.lat, a.lng], { icon: ambIcon })
        .addTo(mapObj.current)
        .bindPopup("🚑 " + a.id);
      ambulanceMarkers.current.push(m);
    });
  }, [loggedIn]);

  // ---------------- MOVE AMBULANCES ----------------
  useEffect(() => {
    if (!loggedIn) return;
    const t = setInterval(() => {
      setAmbulances((prev) =>
        prev.map((a) => ({
          ...a,
          lat: a.lat + (patient.lat - a.lat) * 0.02,
          lng: a.lng + (patient.lng - a.lng) * 0.02,
        }))
      );
    }, 1000);
    return () => clearInterval(t);
  }, [loggedIn]);

  // ---------------- UPDATE MARKERS ----------------
  useEffect(() => {
    if (!loggedIn) return;
    ambulances.forEach((a, i) => {
      ambulanceMarkers.current[i]?.setLatLng([a.lat, a.lng]);
    });
  }, [ambulances]);

  // ---------------- COMMANDS ----------------
  const dispatchAll = () => {
    setAmbulances((a) => a.map((x) => ({ ...x, status: "Dispatched" })));
    setPatient((p) => ({ ...p, status: "Ambulance En-Route" }));
    setLogs((l) => ["All ambulances dispatched", ...l]);
  };

  const releaseAll = () => {
    setAmbulances((a) => a.map((x) => ({ ...x, status: "Available" })));
    setLogs((l) => ["All ambulances released", ...l]);
  };

  const markReached = () => {
    setPatient((p) => ({ ...p, status: "Reached Hospital" }));
    setLogs((l) => ["Patient reached hospital", ...l]);
  };

  // ---------------- UI ----------------
  return (
    <>
      <style>{`
*{box-sizing:border-box;font-family:Segoe UI}
body{margin:0;background:#020612;color:white}

.login{
height:100vh;display:flex;align-items:center;justify-content:center;
background:radial-gradient(circle,#001933,#020612);
}
.login-box{
background:#021b3a;padding:40px;border-radius:20px;width:380px;
box-shadow:0 0 40px #0099ff;text-align:center;
}
.login-box input{
width:100%;padding:14px;margin:10px 0;border:none;border-radius:12px;
background:rgba(255,255,255,.1);color:white;
}
.login-box button{
width:100%;padding:14px;border:none;border-radius:30px;
background:linear-gradient(45deg,#00aaff,#0055ff);color:white;
font-weight:bold;cursor:pointer;
}

.nav{
height:60px;background:#001933;display:flex;align-items:center;
justify-content:space-between;padding:0 30px;
box-shadow:0 0 30px #0077ff;
}

.layout{
display:grid;
grid-template-columns:320px 1fr 360px;
height:calc(100vh - 60px);
}

.panel{
margin:10px;padding:15px;border-radius:15px;
background:#021b3a;box-shadow:0 0 20px #0077ff;
}

.map{height:100%;border-radius:15px}

.btn{
padding:12px 20px;margin:8px 0;border:none;border-radius:20px;
background:#0099ff;color:white;cursor:pointer;width:100%;
}

.log{font-size:12px;max-height:120px;overflow:auto}
      `}</style>

      {!loggedIn ? (
        <div className="login">
          <div className="login-box">
            <h2>Admin Login</h2>
            <input placeholder="Username" onChange={(e) => setUsername(e.target.value)} />
            <input
              type="password"
              placeholder="Password"
              onChange={(e) => setPassword(e.target.value)}
            />
            <button onClick={login}>Login</button>
          </div>
        </div>
      ) : (
        <>
          <div className="nav">
            <b>🛡️ Admin Control Center</b>
            <div>
              <span onClick={() => navigate("/")}>Emergency</span>
              <span onClick={() => navigate("/hospital")}>Hospitals</span>
              <span onClick={() => navigate("/ambulance")}>Ambulances</span>
            </div>
          </div>

          <div className="layout">
            <div className="panel">
              <h3>Patient</h3>
              <p>{patient.name}</p>
              <p>{patient.condition}</p>
              <p>Status: {patient.status}</p>
              <button className="btn" onClick={markReached}>
                Mark Reached
              </button>
            </div>

            <div className="panel">
              <div ref={mapRef} className="map"></div>
            </div>

            <div className="panel">
              <h3>Ambulances</h3>
              {ambulances.map((a) => (
                <p key={a.id}>
                  {a.id} – {a.status}
                </p>
              ))}
              <button className="btn" onClick={dispatchAll}>
                Dispatch All
              </button>
              <button className="btn" onClick={releaseAll}>
                Release All
              </button>

              <h4>System Logs</h4>
              <div className="log">
                {logs.map((l, i) => (
                  <p key={i}>• {l}</p>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
