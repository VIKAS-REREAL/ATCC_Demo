import { useState } from "react";
import { GoogleOAuthProvider } from "@react-oauth/google";
import AppContent from "./AppContent";
import "./App.css";

function App() {
  const [userClientId, setUserClientId] = useState("");

  return (
    <div>
      {!userClientId && (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 80 }}>
          <input
            placeholder="Enter your Google OAuth Client ID"
            value={userClientId}
            onChange={e => setUserClientId(e.target.value)}
            style={{ padding: 12, fontSize: 16, width: 350, borderRadius: 8, border: "1px solid #ccc" }}
          />
        </div>
      )}
      {userClientId && (
        <GoogleOAuthProvider clientId={userClientId}>
          <AppContent />
        </GoogleOAuthProvider>
      )}
    </div>
  );
}

export default App;
