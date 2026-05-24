import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "./firebase/config";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import ViewFiles from "./pages/ViewFiles";

function ProtectedRoute({ user, children }) {
  if (!user) return <Navigate to="/" replace />;
  return children;
}

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  if (loading) {
    return (
      <div style={{
        minHeight:"100vh", display:"flex", flexDirection:"column",
        alignItems:"center", justifyContent:"center",
        background:"linear-gradient(160deg,#e0f2fe,#f0f9ff)",
        gap:20,
      }}>
        <div style={{
          width:80, height:80, borderRadius:24,
          background:"linear-gradient(135deg,#0ea5e9,#0369a1)",
          display:"flex", alignItems:"center", justifyContent:"center",
          fontSize:40, boxShadow:"0 10px 32px rgba(14,165,233,0.4)",
          animation:"bounce 1s infinite",
        }}>🏫</div>
        <div style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:20, color:"#0c2d48" }}>Loading DSA Portal...</div>
        <div style={{
          width:48, height:48, borderRadius:"50%",
          border:"4px solid #bae6fd",
          borderTopColor:"#0ea5e9",
          animation:"spin 0.8s linear infinite",
        }} />
        <style>{`
          @keyframes spin { to { transform: rotate(360deg); } }
          @keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-10px)} }
        `}</style>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"          element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
        <Route path="/dashboard" element={<ProtectedRoute user={user}><Dashboard user={user} /></ProtectedRoute>} />
        <Route path="/upload"    element={<ProtectedRoute user={user}><Upload    user={user} /></ProtectedRoute>} />
        <Route path="/files"     element={<ProtectedRoute user={user}><ViewFiles user={user} /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
