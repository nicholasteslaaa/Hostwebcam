import { Routes, Route,useNavigate, useLocation  } from "react-router-dom";
import { useEffect,useState } from "react";
import './index.css'
function App() {
  
  const location = useLocation();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false); // State for hamburger
  const CAM1 = import.meta.env.VITE_CAM1;
  const CAM2 = import.meta.env.VITE_CAM2;

  // Cek apakah ada username di session DAN bukan di halaman login
  const isLoggedIn = !!sessionStorage.getItem("username");
  const showLogout = isLoggedIn && location.pathname !== "/login";

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    console.log("LOGIN SUBMITTED");

    const formData = new FormData(e.currentTarget);
    
    const res = await fetch(`${CAM1}/login`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    console.log("LOGIN RESPONSE:", data);

    if (data.Status === "Success") {
      let username = formData.get("username");
      if (username != null){
        sessionStorage.setItem("username", username.toString());
      }
      navigate("/dashboard");
    } else {
      alert(data.Status);
    }
  }

  function WebCam() {
    const navigate = useNavigate();
    const sessionUsername = sessionStorage.getItem("username");
    const [cam1Error, setCam1Error] = useState(false);
    const [cam2Error, setCam2Error] = useState(false);

    useEffect(() => {
      if (!sessionUsername) navigate("/login");
    }, [sessionUsername, navigate]);

    if (!sessionUsername) return null;

    interface CameraCardProps {
      id: number;
      error: boolean;
      src: string;
      label: string;
    }

    const CameraCard = ({ id, error, src, label }:CameraCardProps) => (
      <div className="camera-card">
        <div className="camera-header">
          <div className="camera-info">
            <span className={`status-dot ${error ? 'offline' : 'online'}`}></span>
            <h3>{label}</h3>
          </div>
          {!error && <span className="live-badge">LIVE</span>}
        </div>
        
        <div className="camera-body">
          {error ? (
            <div className="camera-offline">
              <div className="offline-icon">⚠️</div>
              <p>Sinyal Terputus</p>
              <button onClick={() => window.location.reload()} className="retry-btn">Hubungkan Ulang</button>
            </div>
          ) : (
            <img 
              src={src} 
              alt={label} 
              className="video-feed"
              onError={() => id === 1 ? setCam1Error(true) : setCam2Error(true)} 
            />
          )}
        </div>
      </div>
    );

    return (
      <div className="webcam-container">
        <header className="webcam-header">
          <div>
            <h1>Monitoring Kamera</h1>
          </div>
        </header>

        <div className="camera-grid">
          <CameraCard 
            id={1} 
            error={cam1Error} 
            src={`${CAM1}/cam_feed`} 
            label="Kamera 1" 
          />
          <CameraCard 
            id={2} 
            error={cam2Error} 
            src={`${CAM2}/cam_feed`} 
            label="Kamera 2" 
          />
        </div>
      </div>
    );
  }

  function Dashboard() {
    // Contoh data (nantinya bisa diambil dari API)
    const stats = [
      { label: "Total Karung", value: "1,240", color: "#3498db" },
      { label: "Deteksi Hari Ini", value: "85", color: "#2ecc71" },
    ];

    return (
      <div className="dashboard-container">
        <header className="dashboard-header">
          <h1>Dashboard</h1>
        </header>

        {/* Statistik Utama */}
        <div className="stats-grid">
          {stats.map((stat, index) => (
            <div className="stat-card" key={index} >
              <span className="stat-label">{stat.label}</span>
              <span className="stat-value">{stat.value}</span>
            </div>
          ))}
        </div>

        {/* Tabel Data */}
        <div className="table-container">
          <h3>Log Aktivitas Terakhir</h3>
          <table className="data-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Jumlah Karung</th>
                <th>Cam 1</th>
                <th>Cam 2</th>
                <th>variasi</th>
                <th>path1</th>
                <th>path2</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>2024-05-20 14:30:05</td>
                <td><span className="badge">50</span></td>
                <td><span className="status-online">5</span></td>
                <td><span className="status-online">10</span></td>
                <td>2</td>
                <td>path/to/img1</td>
                <td>path/to/img2</td>
              </tr>
              {/* Map data Anda di sini */}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  function Login() {
    const navigate = useNavigate();

    // Gunakan useEffect untuk pengecekan session saat halaman dimuat
    useEffect(() => {
      const sessionUsername = sessionStorage.getItem("username");
      if (sessionUsername) {
        navigate("/dashboard");
      }
    }, [navigate]);

    return (
      <div>
        <h1>Login</h1>
        {/* Pastikan handleLogin didefinisikan di tempat yang bisa diakses */}
        <form onSubmit={handleLogin}>
          <input name="username" placeholder="Username" required />
          <br />
          <input name="password" type="password" placeholder="Password" required />
          <br />
          <button type="submit">Login</button>
        </form>
      </div>
    );
  }


  return (
    <>
      {showLogout && (
        <>
          {/* 1. The Hamburger Icon */}
          <div className="hamburger" onClick={() => setMenuOpen(!menuOpen)}>
            <div className={menuOpen ? "bar open" : "bar"}></div>
            <div className={menuOpen ? "bar open" : "bar"}></div>
            <div className={menuOpen ? "bar open" : "bar"}></div>
          </div>

          {/* 2. The Sidebar Menu */}
          <nav className={menuOpen ? "sidebar open" : "sidebar"}>
            <p>User: {sessionStorage.getItem("username")}</p>
            <button onClick={() => { navigate("/dashboard"); setMenuOpen(false); }}>Dashboard</button>
            <button onClick={() => { navigate("/webcam"); setMenuOpen(false); }}>Webcam</button>
            <hr />
            <button className="logout-btn-sidebar" onClick={() => { 
                sessionStorage.clear(); 
                navigate("/login"); 
                setMenuOpen(false); 
            }}>Logout</button>
          </nav>

          {/* 3. Overlay to close menu when clicking outside */}
          {menuOpen && <div className="overlay" onClick={() => setMenuOpen(false)}></div>}
        </>
      )}

      <div className="main-content">
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/webcam" element={<WebCam />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="*" element={<Login />} />
        </Routes>
      </div>
    </>
  );

}

export default App;
