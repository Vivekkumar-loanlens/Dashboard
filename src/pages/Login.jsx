import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase/config";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();

  const loginUser = async (e) => {
    e.preventDefault();
    if (!email || !password) { setError("Please fill in your Email and Password."); return; }
    setLoading(true); setError("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
      navigate("/dashboard");
    } catch (err) {
      setError("Wrong email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-split" style={{
      minHeight: "100vh", display: "flex",
      background: "linear-gradient(160deg, #e0f2fe 0%, #bae6fd 40%, #f0f9ff 100%)",
      position: "relative", overflow: "hidden",
    }}>
      {/* Decorative blobs */}
      <div style={{ position:"absolute", width:500, height:500, borderRadius:"50%", background:"rgba(14,165,233,0.1)", top:"-180px", right:"-80px", pointerEvents:"none" }} />
      <div style={{ position:"absolute", width:300, height:300, borderRadius:"50%", background:"rgba(34,197,94,0.08)", bottom:"-80px", left:"5%", pointerEvents:"none" }} />

      {/* LEFT — branding */}
      <div className="login-left fade-up" style={{
        flex:1, display:"flex", flexDirection:"column",
        justifyContent:"center", alignItems:"center",
        padding:"60px 48px",
      }}>
        <div style={{ maxWidth:460 }}>
          {/* Logo */}
          <div style={{ display:"flex", alignItems:"center", gap:16, marginBottom:48 }}>
            <div style={{
              width:72, height:72, borderRadius:22,
              background:"linear-gradient(135deg,#0ea5e9,#0369a1)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:36, boxShadow:"0 10px 32px rgba(14,165,233,0.4)",
            }}>🏫</div>
            <div>
              <div style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:26, color:"#0c2d48" }}>DSA Portal</div>
              <div style={{ fontSize:14, color:"#1e5f8e", fontWeight:600 }}>Training Materials</div>
            </div>
          </div>

          <h1 style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:48, color:"#0c2d48", lineHeight:1.15, marginBottom:18 }}>
            Hello! 👋<br/>
            <span style={{ color:"#0284c7" }}>Welcome Back</span>
          </h1>
          <p style={{ fontSize:18, color:"#1e5f8e", lineHeight:1.8, fontWeight:600, marginBottom:40 }}>
            This is your safe place to manage all your training files and study materials.
          </p>

          {/* Feature chips */}
          {[
            { icon:"📁", text:"Keep all your files in one place" },
            { icon:"⬆️", text:"Upload any file easily" },
            { icon:"🔒", text:"Only you can access your account" },
          ].map(f => (
            <div key={f.text} style={{
              display:"flex", alignItems:"center", gap:12, marginBottom:14,
              background:"rgba(255,255,255,0.6)", backdropFilter:"blur(8px)",
              border:"2px solid rgba(14,165,233,0.2)", borderRadius:14,
              padding:"12px 18px",
            }}>
              <span style={{ fontSize:24 }}>{f.icon}</span>
              <span style={{ fontSize:15, fontWeight:700, color:"#0c2d48" }}>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* RIGHT — login form */}
      <div style={{
        width:"100%", maxWidth:500,
        display:"flex", alignItems:"center", justifyContent:"center",
        padding:"32px 24px",
      }}>
        <div className="fade-up" style={{
          width:"100%", background:"#fff",
          borderRadius:28, padding:"48px 40px",
          boxShadow:"0 24px 64px rgba(14,165,233,0.18), 0 4px 16px rgba(14,165,233,0.08)",
          border:"2px solid #e0f2fe",
        }}>
          <div style={{ marginBottom:36, textAlign:"center" }}>
            <div style={{
              width:64, height:64, borderRadius:20, margin:"0 auto 16px",
              background:"linear-gradient(135deg,#0ea5e9,#0369a1)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:30, boxShadow:"0 8px 24px rgba(14,165,233,0.4)",
            }}>🔑</div>
            <h2 style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:28, color:"#0c2d48", marginBottom:6 }}>Sign In</h2>
            <p style={{ fontSize:15, color:"#64748b", fontWeight:600 }}>Enter your details to continue</p>
          </div>

          <form onSubmit={loginUser}>
            {/* Email */}
            <div style={{ marginBottom:20 }}>
              <label className="label">📧 Your Email</label>
              <div className="input-wrap">
                <span className="input-icon">📧</span>
                <input
                  className="input-field"
                  type="email"
                  placeholder="yourname@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div style={{ marginBottom:32 }}>
              <label className="label">🔒 Your Password</label>
              <div className="input-wrap" style={{ position:"relative" }}>
                <span className="input-icon">🔒</span>
                <input
                  className="input-field"
                  type={showPass ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  autoComplete="current-password"
                  style={{ paddingRight:52 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{
                    position:"absolute", right:16, top:"50%", transform:"translateY(-50%)",
                    background:"none", border:"none", cursor:"pointer", fontSize:20,
                  }}
                  title={showPass ? "Hide password" : "Show password"}
                >{showPass ? "🙈" : "👁️"}</button>
              </div>
              <div style={{ marginTop:8, fontSize:13, color:"#64748b", fontWeight:600 }}>
                💡 Tip: Click the eye icon to see your password
              </div>
            </div>

            {error && (
              <div className="alert-error" style={{ marginBottom:20 }}>
                ⚠️ {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary"
              style={{ width:"100%", justifyContent:"center", fontSize:18, padding:"18px" }}
            >
              {loading ? (
                <>
                  <span style={{ width:20, height:20, border:"3px solid rgba(255,255,255,0.4)", borderTopColor:"#fff", borderRadius:"50%", animation:"spin 0.7s linear infinite", display:"inline-block" }} />
                  Signing in...
                </>
              ) : "✅ Sign In to Dashboard"}
            </button>
          </form>

          <div style={{ marginTop:24, padding:"14px 18px", background:"#f0f9ff", border:"2px solid #bae6fd", borderRadius:12, textAlign:"center" }}>
            <p style={{ fontSize:14, color:"#1e5f8e", fontWeight:700 }}>🔒 Only authorised staff can log in</p>
          </div>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
