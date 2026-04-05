import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    axios
      .get("http://localhost:8080/api/health")
      .then((res) => setMessage(`${res.data.service} - ${res.data.status}`))
      .catch(() => setMessage("Backend not reachable"));
  }, []);

  return (
    <div style={{ padding: "2rem", fontFamily: "Arial" }}>
      <h1>IWMS Frontend</h1>
      <p>{message}</p>
    </div>
  );
}

export default App;