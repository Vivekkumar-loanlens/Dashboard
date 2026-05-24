import { useEffect, useState } from "react";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { db } from "../firebase/config";
import Sidebar from "../components/Sidebar";

const typeColor = { image:"#22c55e", video:"#a855f7", pdf:"#f59e0b", file:"#0ea5e9" };
const typeIcon  = { image:"🖼️", video:"🎬", pdf:"📄", file:"📁" };
const typeLabel = { image:"Image", video:"Video", pdf:"PDF", file:"File" };
const typeBg    = { image:"rgba(34,197,94,0.1)", video:"rgba(168,85,247,0.1)", pdf:"rgba(245,158,11,0.1)", file:"rgba(14,165,233,0.1)" };

function FileCard({ item, onDelete }) {
  const [deleting, setDeleting] = useState(false);
  const [imgError, setImgError] = useState(false);

  const formatDate = (ts) => {
    if (!ts) return "—";
    return new Date(ts.seconds * 1000).toLocaleDateString("en-IN", { day:"2-digit", month:"short", year:"numeric" });
  };
  const fmtSize = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const handleDelete = async () => {
    if (!window.confirm(`Are you sure you want to delete "${item.title || item.fileName}"?\nThis cannot be undone.`)) return;
    setDeleting(true);
    try {
      await deleteDoc(doc(db, "training_materials", item.id));
      onDelete(item.id);
    } catch (err) {
      alert(err.message);
      setDeleting(false);
    }
  };

  const color = typeColor[item.type] || typeColor.file;
  const icon  = typeIcon[item.type]  || typeIcon.file;
  const bg    = typeBg[item.type]    || typeBg.file;
  const label = typeLabel[item.type] || "File";

  return (
    <div style={{
      background:"#fff", border:"2px solid #e0f2fe", borderRadius:20,
      overflow:"hidden", boxShadow:"0 4px 16px rgba(14,165,233,0.08)",
      transition:"all 0.22s", display:"flex", flexDirection:"column",
      animation:"fadeUp 0.4s ease both",
    }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow="0 10px 32px rgba(14,165,233,0.18)"; e.currentTarget.style.transform="translateY(-3px)"; e.currentTarget.style.borderColor="#bae6fd"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow="0 4px 16px rgba(14,165,233,0.08)"; e.currentTarget.style.transform="translateY(0)"; e.currentTarget.style.borderColor="#e0f2fe"; }}
    >
      {/* Preview */}
      <div style={{ background:"#f8faff", minHeight:180, display:"flex", alignItems:"center", justifyContent:"center", position:"relative", overflow:"hidden" }}>
        {item.type === "image" && !imgError ? (
          <img src={item.fileUrl} alt={item.title} onError={() => setImgError(true)}
            style={{ width:"100%", height:180, objectFit:"cover", display:"block" }} />
        ) : item.type === "video" ? (
          <video src={item.fileUrl} controls style={{ width:"100%", height:180, objectFit:"cover", display:"block" }} />
        ) : (
          <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:10 }}>
            <div style={{ width:70, height:70, borderRadius:20, background:bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:34, border:`2px solid ${color}30` }}>{icon}</div>
            <span style={{ fontSize:13, color:"#64748b", fontWeight:700 }}>{item.fileName?.split(".").pop()?.toUpperCase() || "FILE"}</span>
          </div>
        )}
        <span className={`badge badge-${item.type}`} style={{ position:"absolute", top:12, right:12, boxShadow:"0 2px 8px rgba(0,0,0,0.1)" }}>
          {icon} {label}
        </span>
      </div>

      {/* Info */}
      <div style={{ padding:"18px 20px", flex:1, display:"flex", flexDirection:"column", gap:10 }}>
        <h3 style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:16, lineHeight:1.3, color:"#0c2d48", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
          {item.title || "Untitled"}
        </h3>
        {item.fileName && (
          <p style={{ fontSize:12, color:"#94a3b8", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", fontWeight:600 }}>📎 {item.fileName}</p>
        )}

        <div style={{ display:"flex", gap:14, flexWrap:"wrap" }}>
          {item.fileSize && <span style={{ fontSize:12, color:"#64748b", fontWeight:700 }}>📦 {fmtSize(item.fileSize)}</span>}
          <span style={{ fontSize:12, color:"#64748b", fontWeight:700 }}>📅 {formatDate(item.createdAt)}</span>
        </div>

        {/* Actions */}
        <div style={{ display:"flex", gap:10, marginTop:6 }}>
          <a href={item.fileUrl} target="_blank" rel="noreferrer" style={{
            flex:1, textAlign:"center", padding:"11px 14px",
            background:bg, border:`2px solid ${color}30`, borderRadius:12,
            color, fontSize:14, fontWeight:800, textDecoration:"none", transition:"all 0.2s",
          }}
            onMouseEnter={e => { e.currentTarget.style.background=color; e.currentTarget.style.color="#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background=bg; e.currentTarget.style.color=color; }}
          >↗️ Open File</a>
          <button onClick={handleDelete} disabled={deleting} style={{
            padding:"11px 14px", background:"rgba(239,68,68,0.08)", border:"2px solid rgba(239,68,68,0.2)",
            borderRadius:12, color:"#dc2626", fontSize:16, fontWeight:800,
            cursor:deleting?"not-allowed":"pointer", transition:"all 0.2s", opacity:deleting?0.6:1,
          }}
            onMouseEnter={e => { if (!deleting) e.currentTarget.style.background="rgba(239,68,68,0.18)"; }}
            onMouseLeave={e => { e.currentTarget.style.background="rgba(239,68,68,0.08)"; }}
            title="Delete file"
          >{deleting ? "⏳" : "🗑️"}</button>
        </div>
      </div>
    </div>
  );
}

export default function ViewFiles({ user }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => { fetchFiles(); }, []);

  const fetchFiles = async () => {
    try {
      const snap = await getDocs(collection(db, "training_materials"));
      const items = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      items.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setFiles(items);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  const filtered = files.filter(f => {
    const matchType = filter === "all" || f.type === filter;
    const q = search.toLowerCase();
    const matchSearch = !q || (f.title||"").toLowerCase().includes(q) || (f.fileName||"").toLowerCase().includes(q);
    return matchType && matchSearch;
  });

  const counts = {
    all:   files.length,
    image: files.filter(f => f.type==="image").length,
    video: files.filter(f => f.type==="video").length,
    pdf:   files.filter(f => f.type==="pdf").length,
    file:  files.filter(f => f.type==="file").length,
  };

  const TABS = [
    { key:"all",   label:"📦 All Files",  count:counts.all   },
    { key:"image", label:"🖼️ Images",     count:counts.image },
    { key:"video", label:"🎬 Videos",     count:counts.video },
    { key:"pdf",   label:"📄 PDFs",       count:counts.pdf   },
    { key:"file",  label:"📁 Others",     count:counts.file  },
  ];

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:"#f0f9ff" }}>
      <Sidebar user={user} />
      <main className="main-content" style={{ marginLeft:280, flex:1, padding:"32px 36px", maxWidth:"calc(100vw - 280px)" }}>

        {/* Header */}
        <div className="fade-up" style={{ marginBottom:28 }}>
          <h1 className="page-title" style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:34, color:"#0c2d48", marginBottom:8 }}>
            📂 View All Files
          </h1>
          <p style={{ color:"#64748b", fontSize:16, fontWeight:600 }}>Browse and manage all your uploaded training materials</p>
        </div>

        {/* Search bar */}
        <div className="fade-up-1" style={{ marginBottom:20 }}>
          <div className="input-wrap">
            <span className="input-icon">🔍</span>
            <input
              className="input-field"
              placeholder="Search by file name or title..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* Filter tabs */}
        <div className="fade-up-1" style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:28 }}>
          {TABS.map(({ key, label, count }) => (
            <button key={key} onClick={() => setFilter(key)} style={{
              padding:"12px 20px", border:"2px solid",
              borderColor: filter===key ? "transparent" : "#bae6fd",
              borderRadius:14,
              background: filter===key ? "linear-gradient(135deg,#0ea5e9,#0369a1)" : "#fff",
              color: filter===key ? "#fff" : "#1e5f8e",
              fontFamily:"'Nunito',sans-serif", fontWeight:800, fontSize:14,
              cursor:"pointer", transition:"all 0.2s",
              display:"flex", alignItems:"center", gap:8,
              boxShadow: filter===key ? "0 6px 20px rgba(14,165,233,0.35)" : "none",
            }}>
              {label}
              <span style={{ background:filter===key?"rgba(255,255,255,0.25)":"#e0f2fe", borderRadius:100, padding:"2px 8px", fontSize:12, fontWeight:900, color:filter===key?"#fff":"#0369a1" }}>{count}</span>
            </button>
          ))}
        </div>

        {/* Files grid */}
        {loading ? (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:20 }}>
            {[1,2,3,4,5,6].map(i => (
              <div key={i} style={{ height:320, background:"#fff", borderRadius:20, border:"2px solid #e0f2fe", position:"relative", overflow:"hidden" }}>
                <div style={{ position:"absolute", inset:0, background:"linear-gradient(90deg,#f0f9ff 25%,#e0f2fe 50%,#f0f9ff 75%)", backgroundSize:"200% 100%", animation:"shimmer 1.5s infinite" }} />
              </div>
            ))}
            <style>{`@keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }`}</style>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign:"center", padding:"80px 0", color:"#94a3b8" }}>
            <div style={{ fontSize:70, marginBottom:18 }}>📂</div>
            <h3 style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:24, color:"#64748b", marginBottom:10 }}>
              {search || filter !== "all" ? "No matching files found" : "No files uploaded yet"}
            </h3>
            <p style={{ fontSize:16, fontWeight:600, marginBottom:24 }}>
              {search || filter !== "all" ? "Try a different search word or filter" : "Upload your first file to get started!"}
            </p>
            {filter === "all" && !search && (
              <a href="/upload" style={{ display:"inline-block", padding:"14px 28px", background:"linear-gradient(135deg,#0ea5e9,#0369a1)", color:"#fff", borderRadius:14, textDecoration:"none", fontWeight:800, fontSize:16, boxShadow:"0 8px 24px rgba(14,165,233,0.4)" }}>⬆️ Upload Your First File</a>
            )}
          </div>
        ) : (
          <>
            <div style={{ marginBottom:16, fontSize:15, color:"#1e5f8e", fontWeight:700 }}>
              Showing {filtered.length} file{filtered.length !== 1 ? "s" : ""}
            </div>
            <div className="files-grid" style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:20 }}>
              {filtered.map(item => (
                <FileCard key={item.id} item={item} onDelete={id => setFiles(prev => prev.filter(f => f.id !== id))} />
              ))}
            </div>
          </>
        )}
      </main>
      <style>{`@keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }`}</style>
    </div>
  );
}
