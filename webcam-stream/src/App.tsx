import { Routes, Route, Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";

function App() {
  const API = import.meta.env.VITE_API_URL;
  const navigate = useNavigate();

  async function handleLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    console.log("LOGIN SUBMITTED");

    const formData = new FormData(e.currentTarget);

    const res = await fetch(`${API}/login`, {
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
      navigate("/webcam");
    } else {
      alert(data.Status);
    }
  }

  async function handleRegister(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    console.log("REGISTER SUBMITTED");

    const formData = new FormData(e.currentTarget);

    const res = await fetch(`${API}/register`, {
      method: "POST",
      body: formData,
    });

    const data = await res.json();
    console.log("REGISTER RESPONSE:", data);

    if (data.Status === "Success") {
      navigate("/login");
    } else {
      alert(data.Status);
    }
  }

  function WebCam() {
    const navigate = useNavigate();
    let sessionUsername = sessionStorage.getItem("username");

    const handleLogout = () => {
      sessionStorage.clear();
      navigate("/login");
    };

    useEffect(() => {
      if (sessionUsername == null || sessionUsername === "") {
        navigate("/login");
      }
    }, [sessionUsername, navigate]);

    if (!sessionUsername) return null;

    return (
      <div>
        <button onClick={() => {
          sessionStorage.clear();
          navigate("/login");
        }}>
          Logout
        </button>
        
        <h1>Webcam, {sessionStorage.getItem("username")}</h1>
        <img src={`${API}/cam_feed`} width={640} />
      </div>
    );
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
        <label htmlFor="registerButton">Dont Have an Account yet? </label>
        <button type="button" name ="registerButton" onClick={() => {navigate("/register");}}>Register</button>
      </div>
    );
  }

  function Register() {
    return (
      <div>
        <h1>Register</h1>
        <form onSubmit={handleRegister}>
          <input name="username" placeholder="Username" required />
          <br />
          <input name="password" type="password" placeholder="Password" required />
          <br />
          <input name="repassword" type="password" placeholder="Repeat Password" required />
          <br />
          <button type="submit">Register</button>
        </form>

        <label htmlFor="registerButton">Already Have an Account? </label>
        <button type="button" name ="registerButton" onClick={() => {navigate("/login");}}>Login</button>
      </div>
    );
  }

  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/webcam" element={<WebCam />} />
        <Route path="*" element={<Login />} />
      </Routes>
    </>
  );
}

export default App;
