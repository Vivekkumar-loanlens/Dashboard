import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase/config";
import { Link } from "react-router-dom";
import Sidebar from "../components/Sidebar";

function StatCard({ label, value, icon, gradient, shadow, delay }) {
  return (
    <div className={`fade-up-${delay}`} style={{
      background: gradient, borderRadius:20, padding:"24px 20px",
      position:"relative", overflow:"hidden",
      boxShadow: shadow,
    }}>
      <div style={{ position:"absolute", top:-30, right:-20, width:110, height:110, borderRadius:"50%", background:"rgba(255,255,255,0.15)" }} />
      <div style={{ position:"absolute", bottom:-20, right:20, width:70, height:70, borderRadius:"50%", background:"rgba(255,255,255,0.1)" }} />
      <div style={{ position:"relative", zIndex:1 }}>
        <div style={{ fontSize:34, marginBottom:10 }}>{icon}</div>
        <div style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:40, color:"#fff", lineHeight:1, marginBottom:6 }}>{value}</div>
        <div style={{ fontSize:14, color:"rgba(255,255,255,0.88)", fontWeight:700 }}>{label}</div>
      </div>
    </div>
  );
}

function QuickCard({ to, icon, label, sub, color, bg }) {
  return (
    <Link to={to} style={{
      textDecoration:"none", display:"flex", alignItems:"center", gap:16,
      padding:"18px 20px", background:"#fff", border:"2px solid #e0f2fe",
      borderRadius:18, transition:"all 0.2s", color:"inherit",
      boxShadow:"0 2px 8px rgba(14,165,233,0.06)",
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor=color; e.currentTarget.style.transform="translateY(-3px)"; e.currentTarget.style.boxShadow=`0 8px 24px ${bg}`; }}
      onMouseLeave={e => { e.currentTarget.style.borderColor="#e0f2fe"; e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.boxShadow="0 2px 8px rgba(14,165,233,0.06)"; }}
    >
      <div style={{ width:56, height:56, borderRadius:16, fontSize:26, background:bg, border:`2px solid ${color}30`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>{icon}</div>
      <div>
        <div style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:17, color:"#0c2d48", marginBottom:3 }}>{label}</div>
        <div style={{ fontSize:13, color:"#64748b", fontWeight:600 }}>{sub}</div>
      </div>
      <div style={{ marginLeft:"auto", fontSize:22, color:"#94a3b8" }}>›</div>
    </Link>
  );
}

export default function Dashboard({ user }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recentFiles, setRecentFiles] = useState([]);

  useEffect(() => { fetchStats(); }, []);

  const fetchStats = async () => {
    try {
      const snap = await getDocs(collection(db, "training_materials"));
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setFiles(items); setRecentFiles(items.slice(0, 6));
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const counts = {
    total: files.length,
    images: files.filter(f => f.type === "image").length,
    videos: files.filter(f => f.type === "video").length,
    pdfs: files.filter(f => f.type === "pdf").length,
    others: files.filter(f => f.type === "file").length,
  };

  const formatDate = (ts) => {
    if (!ts) return "—";
    return new Date(ts.seconds * 1000).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
  };

  const typeIcon  = { image:"🖼️", video:"🎬", pdf:"📄", file:"📁" };
  const typeLabel = { image:"Image", video:"Video", pdf:"PDF", file:"File" };

  const displayName = user?.displayName || user?.email?.split("@")[0]?.replace(/[._-]/g," ")?.replace(/\b\w/g,c=>c.toUpperCase()) || "User";
  const userEmail = user?.email || "";
  const avatarLetter = displayName[0]?.toUpperCase() || "U";
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good Morning ☀️" : hour < 17 ? "Good Afternoon 🌤️" : "Good Evening 🌙";

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:"#f0f9ff" }}>
      <Sidebar user={user} />
      <main className="main-content" style={{ marginLeft:280, flex:1, padding:"32px 36px", maxWidth:"calc(100vw - 280px)" }}>

        {/* Header */}
        <div className="fade-up" style={{ marginBottom:32 }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", flexWrap:"wrap", gap:16 }}>
            <div>
              <p style={{ fontSize:15, color:"#1e5f8e", fontWeight:700, marginBottom:4 }}>{greeting}</p>
              <h1 className="page-title" style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:34, color:"#0c2d48", lineHeight:1.2 }}>
                Welcome, <span style={{ color:"#0284c7" }}>{displayName}!</span>
              </h1>
              <p style={{ color:"#64748b", fontSize:16, marginTop:6, fontWeight:600 }}>Here is a summary of all your training materials</p>
            </div>

            <div style={{
              display:"flex", alignItems:"center", gap:14,
              background:"#fff", border:"2px solid #bae6fd", borderRadius:18,
              padding:"14px 20px", boxShadow:"0 4px 16px rgba(14,165,233,0.1)",
            }}>
              <div style={{
                width:48, height:48, borderRadius:"50%",
                background:"linear-gradient(135deg,#0ea5e9,#0369a1)",
                display:"flex", alignItems:"center", justifyContent:"center",
                fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:20, color:"#fff",
                boxShadow:"0 4px 14px rgba(14,165,233,0.4)",
              }}>{avatarLetter}</div>
              <div>
                <div style={{ fontSize:15, fontWeight:800, color:"#0c2d48" }}>{displayName}</div>
                <div style={{ fontSize:12, color:"#94a3b8", fontWeight:600 }}>{userEmail}</div>
                <div style={{ fontSize:12, color:"#16a34a", fontWeight:800, display:"flex", alignItems:"center", gap:4 }}>
                  <span style={{ width:7, height:7, borderRadius:"50%", background:"#22c55e", display:"inline-block" }} />Online
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="stat-grid" style={{ display:"grid", gridTemplateColumns:"repeat(4, 1fr)", gap:18, marginBottom:32 }}>
          <StatCard label="Total Files" value={loading?"…":counts.total} icon="📦" delay={1}
            gradient="linear-gradient(135deg,#0ea5e9,#0369a1)" shadow="0 8px 28px rgba(14,165,233,0.35)" />
          <StatCard label="Images" value={loading?"…":counts.images} icon="🖼️" delay={2}
            gradient="linear-gradient(135deg,#22c55e,#16a34a)" shadow="0 8px 28px rgba(34,197,94,0.35)" />
          <StatCard label="Videos" value={loading?"…":counts.videos} icon="🎬" delay={3}
            gradient="linear-gradient(135deg,#a855f7,#7c3aed)" shadow="0 8px 28px rgba(168,85,247,0.35)" />
          <StatCard label="PDFs" value={loading?"…":counts.pdfs} icon="📄" delay={4}
            gradient="linear-gradient(135deg,#f59e0b,#d97706)" shadow="0 8px 28px rgba(245,158,11,0.35)" />
        </div>

        {/* Content area */}
        <div className="content-grid" style={{ display:"grid", gridTemplateColumns:"1fr 320px", gap:24, alignItems:"start" }}>

          {/* Recent uploads table */}
          <div className="card fade-up-2">
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:22 }}>
              <h2 style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:20, color:"#0c2d48" }}>📋 Recently Uploaded Files</h2>
              <Link to="/files" style={{ fontSize:14, color:"#0284c7", textDecoration:"none", fontWeight:800, padding:"8px 16px", background:"rgba(14,165,233,0.1)", borderRadius:100, border:"1.5px solid rgba(14,165,233,0.25)" }}>See All →</Link>
            </div>

            {loading ? (
              <div style={{ textAlign:"center", padding:"40px 0", color:"#94a3b8", fontWeight:700 }}>
                <span style={{ fontSize:30 }}>⏳</span><br/>Loading your files...
              </div>
            ) : recentFiles.length === 0 ? (
              <div style={{ textAlign:"center", padding:"48px 0", color:"#94a3b8" }}>
                <div style={{ fontSize:56, marginBottom:14 }}>📂</div>
                <div style={{ fontWeight:800, fontSize:18, color:"#64748b", marginBottom:8 }}>No files yet</div>
                <p style={{ fontSize:14, fontWeight:600 }}>Start by uploading your first file!</p>
                <Link to="/upload" style={{ display:"inline-block", marginTop:16, padding:"12px 24px", background:"linear-gradient(135deg,#0ea5e9,#0369a1)", color:"#fff", borderRadius:12, textDecoration:"none", fontWeight:800, fontSize:14 }}>⬆️ Upload Now</Link>
              </div>
            ) : (
              <div>
                {recentFiles.map((item, i) => (
                  <div key={item.id} style={{
                    display:"flex", alignItems:"center", gap:14, padding:"14px 12px",
                    borderRadius:14, transition:"background 0.15s",
                    borderBottom: i < recentFiles.length-1 ? "1.5px solid #f0f9ff" : "none",
                    animation: `fadeUp 0.4s ease ${i*0.06}s both`,
                  }}
                    onMouseEnter={e => e.currentTarget.style.background="#f0f9ff"}
                    onMouseLeave={e => e.currentTarget.style.background="transparent"}
                  >
                    <div style={{ width:46, height:46, borderRadius:14, fontSize:22, background:"#e0f2fe", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      {typeIcon[item.type] || "📁"}
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ fontWeight:800, fontSize:15, color:"#0c2d48", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{item.title || item.fileName || "Untitled"}</div>
                      <div style={{ fontSize:12, color:"#94a3b8", fontWeight:600, marginTop:2 }}>{formatDate(item.createdAt)}</div>
                    </div>
                    <span className={`badge badge-${item.type}`}>{typeLabel[item.type] || "File"}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right column */}
          <div style={{ display:"flex", flexDirection:"column", gap:20 }}>

            {/* Quick actions */}
            <div className="card fade-up-2" style={{ padding:24 }}>
              <h2 style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:18, color:"#0c2d48", marginBottom:16 }}>⚡ Quick Actions</h2>
              <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
                <QuickCard to="/upload" icon="⬆️" label="Upload a File" sub="Add new training material" color="#0ea5e9" bg="rgba(14,165,233,0.1)" />
                <QuickCard to="/files" icon="📂" label="Browse Files" sub={`${counts.total} files available`} color="#a855f7" bg="rgba(168,85,247,0.1)" />
              </div>
            </div>

            {/* Breakdown */}
            <div className="card fade-up-3" style={{ padding:24 }}>
              <h2 style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:18, color:"#0c2d48", marginBottom:18 }}>📊 What's In Your Portal</h2>
              {[
                { label:"🖼️ Images", count:counts.images, color:"#22c55e" },
                { label:"🎬 Videos", count:counts.videos, color:"#a855f7" },
                { label:"📄 PDFs",   count:counts.pdfs,   color:"#f59e0b" },
                { label:"📁 Others", count:counts.others, color:"#0ea5e9" },
              ].map(({ label, count, color }) => (
                <div key={label} style={{ marginBottom:16 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:7 }}>
                    <span style={{ fontSize:14, fontWeight:800, color:"#0c2d48" }}>{label}</span>
                    <span style={{ fontSize:14, fontWeight:900, color }}>{count}</span>
                  </div>
                  <div style={{ height:10, background:"#e0f2fe", borderRadius:5, overflow:"hidden" }}>
                    <div style={{
                      height:"100%",
                      width: counts.total > 0 ? `${(count/counts.total)*100}%` : "0%",
                      background: color, borderRadius:5,
                      transition:"width 1s ease",
                    }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
