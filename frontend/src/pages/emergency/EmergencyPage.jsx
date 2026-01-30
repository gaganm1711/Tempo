import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

export default function EmergencyPage() {
  const navigate = useNavigate();

  const [patientName, setPatientName] = useState("");
  const [patientAge, setPatientAge] = useState("");
  const [condition, setCondition] = useState("Heart Attack");
  const [location, setLocation] = useState(null);
  const [status, setStatus] = useState("IDLE");
  const [timer, setTimer] = useState(0);

  const mapRef = useRef(null);
  const mapObj = useRef(null);
  const markerRef = useRef(null);

  // Load Leaflet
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

  useEffect(() => {
    if (status === "DISPATCHED") {
      const t = setInterval(() => setTimer((s) => s + 1), 1000);
      return () => clearInterval(t);
    }
  }, [status]);

  useEffect(() => {
    if (!location || !window.L) return;

    if (!mapObj.current) {
      mapObj.current = window.L.map(mapRef.current).setView(
        [location.lat, location.lng],
        15
      );
      window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png").addTo(mapObj.current);
    }

    if (!markerRef.current) {
      markerRef.current = window.L.marker([location.lat, location.lng]).addTo(mapObj.current);
    } else {
      markerRef.current.setLatLng([location.lat, location.lng]);
    }

    markerRef.current.bindPopup("📍 Patient Location").openPopup();
    mapObj.current.setView([location.lat, location.lng], 15);
  }, [location]);

  const getLocation = () => {
    navigator.geolocation.getCurrentPosition((pos) => {
      setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
    });
  };

  const dispatch = () => {
    if (!location) {
      alert("Get location first");
      return;
    }
    setStatus("DISPATCHED");
    setTimer(0);
  };

  return (
    <>
      <style>{`
*{box-sizing:border-box;font-family:Segoe UI}
body{
margin:0;
background:radial-gradient(circle at top,#021b3a,#020612);
color:white;
}

/* NAV */
.nav{
height:60px;
background:linear-gradient(90deg,#001933,#0044aa,#001933);
display:flex;
align-items:center;
justify-content:space-between;
padding:0 30px;
box-shadow:0 0 40px rgba(0,150,255,.6);
}
.nav span{
margin-left:30px;
cursor:pointer;
padding:8px 18px;
border-radius:20px;
transition:.3s;
}
.nav span:hover{background:rgba(0,150,255,.2)}
.nav-active{
background:linear-gradient(45deg,#00aaff,#0066ff);
box-shadow:0 0 20px rgba(0,150,255,.8);
}

/* LAYOUT */
.layout{
display:grid;
grid-template-columns:420px 1fr;
height:calc(100vh - 60px);
}

/* LEFT */
.left{
padding:20px;
background:rgba(0,20,50,.8);
border-right:1px solid rgba(0,150,255,.3);
overflow:auto;
}

/* SECTION */
.section{
background:linear-gradient(160deg,#021b3a,#020812);
border-radius:16px;
padding:18px;
margin-bottom:18px;
box-shadow:0 0 40px rgba(0,150,255,.4);
border:1px solid rgba(0,150,255,.4);
}
.section h3{color:#66ccff}

/* INPUTS */
input,select{
width:100%;
padding:14px;
margin-bottom:12px;
border-radius:10px;
border:none;
background:rgba(255,255,255,.05);
color:white;
border:1px solid rgba(0,150,255,.4);
}

/* BUTTONS */
.btn{
width:100%;
padding:15px;
border-radius:30px;
border:none;
background:linear-gradient(45deg,#00aaff,#0066ff);
color:white;
font-weight:bold;
box-shadow:0 15px 40px rgba(0,150,255,.6);
cursor:pointer;
transition:.2s;
}
.btn:hover{transform:translateY(-2px)}

.sos{
width:100%;
height:90px;
border-radius:45px;
background:radial-gradient(circle at top,#66ccff,#0066ff);
font-size:26px;
box-shadow:0 0 60px rgba(0,150,255,.8);
border:none;
margin-top:10px;
cursor:pointer;
}

/* RIGHT */
.right{
padding:12px;
display:grid;
grid-template-rows:minmax(0,1fr) minmax(0,1fr);
gap:12px;
}

/* MAP */
#map{
width:100%;
height:100%;
border-radius:20px;
box-shadow:0 0 40px rgba(0,150,255,.6);
border:1px solid rgba(0,150,255,.4);
}

/* CARDS */
.cards{
display:grid;
grid-template-columns:1fr 1fr;
gap:12px;
}
.card{
background:linear-gradient(160deg,rgba(0,150,255,0.12),rgba(0,50,100,0.1));
backdrop-filter:blur(12px);
border-radius:18px;
padding:18px;
box-shadow:0 25px 50px rgba(0,150,255,.4), inset 0 0 15px rgba(0,150,255,.3);
border:1px solid rgba(0,150,255,.35);
transition:.3s;
}
.card:hover{transform:translateY(-4px) scale(1.02)}
.card h4{color:#66ccff}
.card p{color:#e0f3ff}
      `}</style>

      <div className="nav">
        <b>🚑 SMART AMBULANCE</b>
        <div>
          <span className="nav-active">Emergency</span>
          <span onClick={()=>navigate("/hospital")}>Hospitals</span>
          <span onClick={()=>navigate("/ambulance")}>Ambulances</span>
          <span onClick={()=>navigate("/admin")}>Admin</span>
        </div>
      </div>

      <div className="layout">
        <div className="left">
          <div className="section">
            <h3>Patient</h3>
            <input value={patientName} onChange={e=>setPatientName(e.target.value)} placeholder="Name"/>
            <input value={patientAge} onChange={e=>setPatientAge(e.target.value)} placeholder="Age"/>
            <select value={condition} onChange={e=>setCondition(e.target.value)}>
              <option>Heart Attack</option>
              <option>Stroke</option>
              <option>Accident</option>
              <option>Breathing Problem</option>
            </select>
          </div>

          <div className="section">
            <button className="btn" onClick={getLocation}>📍 Get My Location</button>
            {location && <p>Lat {location.lat.toFixed(4)} | Lng {location.lng.toFixed(4)}</p>}
          </div>

          <div className="section">
            <button className="btn" onClick={dispatch}>Request Ambulance</button>
            <button className="sos" onClick={dispatch}>SOS</button>
          </div>

          {status==="DISPATCHED" && (
            <div className="section">
              <h3>Dispatch</h3>
              <p>Ambulance: MH-31 A102</p>
              <p>Hospital: AIIMS Nagpur</p>
              <p>ETA: 7 min</p>
              <p>Time: {timer}s</p>
            </div>
          )}
        </div>

        <div className="right">
          <div id="map" ref={mapRef}></div>
          <div className="cards">
            <div className="card"><h4>Ambulance</h4><p>ICU Ready</p><p>Oxygen</p></div>
            <div className="card"><h4>Hospital</h4><p>ICU Beds: 3</p><p>Trauma: Active</p></div>
            <div className="card"><h4>Patient</h4><p>{condition}</p><p>Critical</p></div>
            <div className="card"><h4>AI Engine</h4><p>Priority: High</p><p>Route Optimized</p></div>
          </div>
        </div>
      </div>
    </>
  );
}
