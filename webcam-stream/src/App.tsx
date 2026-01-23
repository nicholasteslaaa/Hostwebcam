import { Routes, Route,useNavigate, useLocation  } from "react-router-dom";
import { useEffect } from "react";

function App() {
  const location = useLocation();
  const navigate = useNavigate();

  const CAM1 = import.meta.env.VITE_CAM1;
  const CAM2 = import.meta.env.VITE_CAM2;

  const showLogout = location.pathname !== "/login";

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

    // const res2 = await fetch(`${CAM2}/login`, {
    //   method: "POST",
    //   body: formData,
    // });

    // const data2 = await res2.json();
    // console.log("LOGIN RESPONSE:", data2);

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
    let sessionUsername = sessionStorage.getItem("username");
    useEffect(() => {
      if (sessionUsername == null || sessionUsername === "") {
        navigate("/login");
      }
    }, [sessionUsername, navigate]);

    if (!sessionUsername) return null;

    return (
      <div>
        <button onClick={() => {
          navigate("/dashboard");
        }}>
          Dashboard
        </button>
        
        <h1> Webcam, {sessionStorage.getItem("username")} </h1>

        <table>
          <tr>
            <td>
              <img src={`${CAM1}/cam_feed`} alt="CAM1" width={640} />
            </td>
            <td>
              <img src={`${CAM2}/cam_feed`} alt="CAM2" width={640} />
            </td>
          </tr>
        </table>

      </div>
    );
  }

  function Dashboard(){
    return(
      <>
        <button onClick={() => {
          navigate("/webcam");
        }}>
          Webcam
        </button>
        <h1>Dashboard</h1>
      </>
    )
  } 

  function Login() {

    return (
      <div>
        <h1>Login</h1>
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
        <button
          onClick={() => {
            sessionStorage.clear();
            navigate("/login");
          }}
        >
          Logout
        </button>
      )}

      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/webcam" element={<WebCam />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Login />} />
      </Routes>
    </>
  );

}

export default App;
