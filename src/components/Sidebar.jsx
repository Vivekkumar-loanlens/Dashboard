import { Link, useLocation, useNavigate } from "react-router-dom";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/config";

const NAV = [
  { to:"/dashboard", icon:"🏠", label:"Home",         sub:"Main dashboard" },
  { to:"/upload",    icon:"⬆️", label:"Upload File",   sub:"Add new material" },
  { to:"/files",     icon:"📂", label:"View Files",    sub:"Browse all files" },
];

function NavItem({ to, icon, label, sub, active }) {
  return (
    <Link to={to} style={{
      display:"flex", alignItems:"center", gap:14,
      padding:"14px 16px", borderRadius:16, textDecoration:"none",
      background: active ? "linear-gradient(135deg,#0ea5e9,#0369a1)" : "transparent",
      color: active ? "#fff" : "#1e5f8e",
      fontWeight:700, fontSize:15,
      marginBottom:6, transition:"all 0.2s",
      boxShadow: active ? "0 6px 20px rgba(14,165,233,0.35)" : "none",
      border: active ? "none" : "2px solid transparent",
    }}
      onMouseEnter={e => { if (!active) { e.currentTarget.style.background="#e0f2fe"; e.currentTarget.style.borderColor="#bae6fd"; }}}
      onMouseLeave={e => { if (!active) { e.currentTarget.style.background="transparent"; e.currentTarget.style.borderColor="transparent"; }}}
    >
      <div style={{
        width:46, height:46, borderRadius:14, flexShrink:0,
        background: active ? "rgba(255,255,255,0.2)" : "#e0f2fe",
        display:"flex", alignItems:"center", justifyContent:"center",
        fontSize:22, transition:"all 0.2s",
      }}>{icon}</div>
      <div>
        <div style={{ fontFamily:"'Baloo 2',sans-serif", fontSize:16, fontWeight:800, lineHeight:1.2 }}>{label}</div>
        <div style={{ fontSize:12, opacity:0.7, fontWeight:600 }}>{sub}</div>
      </div>
      {active && <div style={{ marginLeft:"auto", fontSize:18 }}>›</div>}
    </Link>
  );
}

export default function Sidebar({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const logout = async () => { await signOut(auth); navigate("/"); };

  const displayName = user?.displayName || user?.email?.split("@")[0]?.replace(/[._-]/g," ")?.replace(/\b\w/g,c=>c.toUpperCase()) || "User";
  const avatarLetter = displayName[0]?.toUpperCase() || "U";
  const userEmail = user?.email || "";

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="sidebar-desktop" style={{
        width:280, minHeight:"100vh",
        background:"#fff",
        borderRight:"2px solid #bae6fd",
        display:"flex", flexDirection:"column", padding:"24px 16px",
        position:"fixed", top:0, left:0, bottom:0, zIndex:100,
        boxShadow:"4px 0 28px rgba(14,165,233,0.08)",
      }}>
        {/* Logo */}
        <div style={{ padding:"0 8px 24px", borderBottom:"2px solid #e0f2fe", marginBottom:24 }}>
          <div style={{ display:"flex", alignItems:"center", gap:14 }}>
            <div style={{
              width:52, height:52, borderRadius:16,
              background:"linear-gradient(135deg,#0ea5e9,#0369a1)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:26, boxShadow:"0 6px 20px rgba(14,165,233,0.4)",
            }}>🏫</div>
            <div>
              <div style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:18, color:"#0c2d48" }}>DSA Portal</div>
              <div style={{ fontSize:12, color:"#1e5f8e", fontWeight:600 }}>Training Materials</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex:1 }}>
          <div style={{ fontSize:11, fontWeight:800, color:"#94a3b8", letterSpacing:"0.12em", textTransform:"uppercase", padding:"0 8px", marginBottom:12 }}>Menu</div>
          {NAV.map(n => <NavItem key={n.to} {...n} active={location.pathname === n.to} />)}
        </nav>

        {/* User card */}
        <div style={{ borderTop:"2px solid #e0f2fe", paddingTop:20, marginTop:20 }}>
          <div style={{
            background:"linear-gradient(135deg,#f0f9ff,#e0f2fe)",
            border:"2px solid #bae6fd", borderRadius:16, padding:"16px",
            marginBottom:14,
          }}>
            <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
              <div style={{
                width:48, height:48, borderRadius:"50%",
                background:"linear-gradient(135deg,#0ea5e9,#0369a1)",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:20, color:"#fff", flexShrink:0,
                boxShadow:"0 4px 14px rgba(14,165,233,0.35)",
              }}>{avatarLetter}</div>
              <div style={{ minWidth:0 }}>
                <div style={{ fontWeight:800, fontSize:15, color:"#0c2d48", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{displayName}</div>
                <div style={{ fontSize:11, color:"#64748b", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{userEmail}</div>
              </div>
            </div>
            <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:12, color:"#16a34a", fontWeight:700 }}>
              <span style={{ width:8, height:8, borderRadius:"50%", background:"#22c55e", display:"inline-block" }} />
              You are online ✅
            </div>
          </div>

          <button onClick={logout} style={{
            width:"100%", padding:"13px 18px",
            background:"rgba(239,68,68,0.07)", border:"2px solid rgba(239,68,68,0.2)",
            borderRadius:12, color:"#dc2626",
            fontFamily:"'Nunito',sans-serif", fontWeight:800, fontSize:15,
            cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8,
            transition:"all 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background="rgba(239,68,68,0.14)"; }}
            onMouseLeave={e => { e.currentTarget.style.background="rgba(239,68,68,0.07)"; }}
          >🚪 Sign Out</button>
        </div>
      </aside>

      {/* Mobile bottom nav */}
      <nav className="mobile-nav">
        {NAV.map(n => {
          const active = location.pathname === n.to;
          return (
            <Link key={n.to} to={n.to} style={{
              flex:1, display:"flex", flexDirection:"column", alignItems:"center", gap:4,
              textDecoration:"none", padding:"8px 4px",
              color: active ? "#0284c7" : "#94a3b8",
            }}>
              <span style={{ fontSize:24 }}>{n.icon}</span>
              <span style={{ fontSize:11, fontWeight:800 }}>{n.label}</span>
              {active && <span style={{ width:5, height:5, borderRadius:"50%", background:"#0ea5e9" }} />}
            </Link>
          );
        })}
        <button onClick={logout} style={{
          flex:1, background:"none", border:"none", cursor:"pointer",
          display:"flex", flexDirection:"column", alignItems:"center", gap:4, padding:"8px 4px",
          color:"#dc2626",
        }}>
          <span style={{ fontSize:24 }}>🚪</span>
          <span style={{ fontSize:11, fontWeight:800 }}>Sign Out</span>
        </button>
      </nav>
    </>
  );
}
