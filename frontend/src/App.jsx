import { useEffect, useState } from 'react';

function App() {
  const [message, setMessage] = useState("Connecting to backend...");

  useEffect(() => {
    fetch('http://127.0.0.1:8000/')
      .then(res => res.json())
      .then(data => setMessage(data.message))
      // .catch(err => setMessage("Error: Could not connect to backend"));
  }, []);

  return (
    <div style={{ textAlign: 'center', marginTop: '50px' }}>
      <h1>{message}</h1>
    </div>
  );
}

export default App;