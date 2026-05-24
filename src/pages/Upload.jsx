import { useState, useRef } from "react";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { storage, db } from "../firebase/config";
import Sidebar from "../components/Sidebar";

const typeOf = (file) => {
  if (file.type.startsWith("image")) return "image";
  if (file.type.startsWith("video")) return "video";
  if (file.type.includes("pdf")) return "pdf";
  return "file";
};

const fileIcon = { image:"🖼️", video:"🎬", pdf:"📄", file:"📁" };
const fileLabel = { image:"Image", video:"Video", pdf:"PDF", file:"File" };

export default function Upload({ user }) {
  const [file, setFile] = useState(null);
  const [title, setTitle] = useState("");
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef();

  const handleFile = (f) => {
    if (!f) return;
    setFile(f);
    if (!title) setTitle(f.name.replace(/\.[^/.]+$/, ""));
    setError(""); setSuccess(false);
  };

  const uploadFile = async () => {
    if (!file)        { setError("Please select a file first."); return; }
    if (!title.trim()){ setError("Please enter a title for this file."); return; }
    setUploading(true); setProgress(0); setError("");

    try {
      const storageRef = ref(storage, `training_materials/${Date.now()}_${file.name}`);
      const task = uploadBytesResumable(storageRef, file);

      task.on("state_changed", (snap) => {
        setProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
      });

      await task;
      const fileUrl = await getDownloadURL(storageRef);

      await addDoc(collection(db, "training_materials"), {
        title: title.trim(), fileUrl,
        fileName: file.name, type: typeOf(file),
        fileSize: file.size, createdAt: serverTimestamp(),
      });

      setSuccess(true); setFile(null); setTitle(""); setProgress(0);
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  };

  const fmtSize = (bytes) => {
    if (!bytes) return "";
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div style={{ display:"flex", minHeight:"100vh", background:"#f0f9ff" }}>
      <Sidebar user={user} />
      <main className="main-content" style={{ marginLeft:280, flex:1, padding:"32px 36px", maxWidth:"calc(100vw - 280px)" }}>

        {/* Header */}
        <div className="fade-up" style={{ marginBottom:32 }}>
          <h1 className="page-title" style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:34, color:"#0c2d48", marginBottom:8 }}>
            ⬆️ Upload a File
          </h1>
          <p style={{ color:"#64748b", fontSize:16, fontWeight:600 }}>
            You can upload images, videos, PDFs, and other files here
          </p>
        </div>

        <div className="upload-grid" style={{ display:"grid", gridTemplateColumns:"1fr 360px", gap:28, alignItems:"start" }}>

          {/* Upload form */}
          <div className="card fade-up-1">

            {/* Step 1: Choose file */}
            <div style={{ marginBottom:28 }}>
              <div style={{
                display:"flex", alignItems:"center", gap:12, marginBottom:16,
                padding:"14px 18px", background:"linear-gradient(135deg,#0ea5e9,#0369a1)",
                borderRadius:14,
              }}>
                <span style={{ width:34, height:34, borderRadius:10, background:"rgba(255,255,255,0.25)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:900, color:"#fff" }}>1</span>
                <span style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:17, color:"#fff" }}>Choose Your File</span>
              </div>

              {/* Drop zone */}
              <div
                onClick={() => !uploading && inputRef.current.click()}
                onDragOver={e => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) handleFile(f); }}
                style={{
                  border: `3px dashed ${dragging ? "#0ea5e9" : file ? "#22c55e" : "#bae6fd"}`,
                  borderRadius:18, padding:"40px 24px", textAlign:"center",
                  cursor: uploading ? "not-allowed" : "pointer",
                  background: dragging ? "rgba(14,165,233,0.06)" : file ? "rgba(34,197,94,0.04)" : "rgba(14,165,233,0.02)",
                  transition:"all 0.25s",
                }}
              >
                <input ref={inputRef} type="file" style={{ display:"none" }} onChange={e => handleFile(e.target.files[0])} disabled={uploading} />

                {file ? (
                  <div>
                    <div style={{ fontSize:52, marginBottom:12 }}>{fileIcon[typeOf(file)]}</div>
                    <div style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:18, color:"#0c2d48", marginBottom:6 }}>{file.name}</div>
                    <div style={{ fontSize:14, color:"#64748b", fontWeight:600 }}>
                      Size: {fmtSize(file.size)} · Type: {fileLabel[typeOf(file)]}
                    </div>
                    {!uploading && (
                      <button
                        onClick={e => { e.stopPropagation(); setFile(null); setTitle(""); }}
                        style={{ marginTop:14, background:"rgba(239,68,68,0.1)", border:"2px solid rgba(239,68,68,0.25)", borderRadius:10, color:"#dc2626", fontSize:14, fontWeight:800, padding:"8px 18px", cursor:"pointer" }}
                      >✕ Remove File</button>
                    )}
                  </div>
                ) : (
                  <>
                    <div style={{ fontSize:60, marginBottom:16, animation:"bounce 2s infinite" }}>📤</div>
                    <div style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:20, color:"#0c2d48", marginBottom:8 }}>
                      Tap here to choose a file
                    </div>
                    <div style={{ fontSize:15, color:"#64748b", fontWeight:600, marginBottom:16 }}>
                      OR drag and drop your file here
                    </div>
                    <div style={{ display:"flex", justifyContent:"center", gap:8, flexWrap:"wrap" }}>
                      {["🖼️ Images","🎬 Videos","📄 PDFs","📁 Documents"].map(t => (
                        <span key={t} style={{ fontSize:13, color:"#0284c7", background:"rgba(14,165,233,0.1)", padding:"6px 14px", borderRadius:100, border:"1.5px solid rgba(14,165,233,0.2)", fontWeight:700 }}>{t}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Step 2: Title */}
            <div style={{ marginBottom:28 }}>
              <div style={{
                display:"flex", alignItems:"center", gap:12, marginBottom:16,
                padding:"14px 18px", background:"linear-gradient(135deg,#22c55e,#16a34a)",
                borderRadius:14,
              }}>
                <span style={{ width:34, height:34, borderRadius:10, background:"rgba(255,255,255,0.25)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:900, color:"#fff" }}>2</span>
                <span style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:17, color:"#fff" }}>Give It a Name</span>
              </div>
              <div className="input-wrap">
                <span className="input-icon">✏️</span>
                <input
                  className="input-field"
                  type="text"
                  placeholder="e.g. Math Chapter 1, Training Video..."
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  disabled={uploading}
                />
              </div>
              <div style={{ marginTop:8, fontSize:13, color:"#64748b", fontWeight:600 }}>
                💡 Choose a name that helps you remember what this file is about
              </div>
            </div>

            {/* Step 3: Upload */}
            <div>
              <div style={{
                display:"flex", alignItems:"center", gap:12, marginBottom:16,
                padding:"14px 18px", background:"linear-gradient(135deg,#a855f7,#7c3aed)",
                borderRadius:14,
              }}>
                <span style={{ width:34, height:34, borderRadius:10, background:"rgba(255,255,255,0.25)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:18, fontWeight:900, color:"#fff" }}>3</span>
                <span style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:17, color:"#fff" }}>Upload!</span>
              </div>

              {/* Progress */}
              {uploading && (
                <div style={{ marginBottom:18 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                    <span style={{ fontSize:15, fontWeight:700, color:"#0c2d48" }}>Uploading your file... Please wait ⏳</span>
                    <span style={{ fontSize:15, fontWeight:900, color:"#0284c7" }}>{progress}%</span>
                  </div>
                  <div style={{ height:14, background:"#e0f2fe", borderRadius:7, overflow:"hidden" }}>
                    <div style={{
                      height:"100%", width:`${progress}%`,
                      background:"linear-gradient(90deg,#0ea5e9,#22c55e)",
                      borderRadius:7, transition:"width 0.3s ease",
                    }} />
                  </div>
                </div>
              )}

              {error   && <div className="alert-error"   style={{ marginBottom:16 }}>⚠️ {error}</div>}
              {success && <div className="alert-success" style={{ marginBottom:16 }}>🎉 File uploaded successfully! You can find it in View Files.</div>}

              <button
                onClick={uploadFile}
                disabled={uploading || !file}
                className="btn btn-primary"
                style={{ width:"100%", justifyContent:"center", fontSize:18, padding:"18px", opacity:(uploading||!file)?0.6:1 }}
              >
                {uploading ? `⏳ Uploading... ${progress}%` : "⬆️ Upload File Now"}
              </button>
            </div>
          </div>

          {/* Tips panel */}
          <div style={{ display:"flex", flexDirection:"column", gap:20 }}>
            <div className="card fade-up-2">
              <h3 style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:18, color:"#0c2d48", marginBottom:18 }}>
                📋 What Can You Upload?
              </h3>
              {[
                { icon:"🖼️", label:"Images",    detail:"JPG, PNG, GIF, WebP" },
                { icon:"🎬", label:"Videos",    detail:"MP4, MOV, AVI" },
                { icon:"📄", label:"PDFs",      detail:"Documents, Books" },
                { icon:"📁", label:"Any File",  detail:"All other file types" },
              ].map(({ icon, label, detail }) => (
                <div key={label} style={{ display:"flex", alignItems:"center", gap:14, padding:"14px 0", borderBottom:"1.5px solid #e0f2fe" }}>
                  <div style={{ width:46, height:46, borderRadius:14, background:"#e0f2fe", display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, flexShrink:0 }}>{icon}</div>
                  <div>
                    <div style={{ fontSize:15, fontWeight:800, color:"#0c2d48" }}>{label}</div>
                    <div style={{ fontSize:13, color:"#64748b", fontWeight:600 }}>{detail}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="card fade-up-3" style={{ background:"linear-gradient(135deg,#f0f9ff,#e0f2fe)", border:"2px solid #bae6fd" }}>
              <div style={{ fontSize:36, marginBottom:10 }}>💡</div>
              <h3 style={{ fontFamily:"'Baloo 2',sans-serif", fontWeight:800, fontSize:16, color:"#0c2d48", marginBottom:12 }}>Helpful Tips</h3>
              {[
                "Use a simple, clear name for the file",
                "Your files are saved safely in the cloud",
                "Large video files may take a little longer",
                "After uploading, go to View Files to see it",
              ].map(tip => (
                <div key={tip} style={{ display:"flex", gap:8, marginBottom:10, alignItems:"flex-start" }}>
                  <span style={{ color:"#0284c7", fontSize:16, flexShrink:0 }}>✅</span>
                  <span style={{ fontSize:14, color:"#1e5f8e", fontWeight:600, lineHeight:1.5 }}>{tip}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
      <style>{`@keyframes bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }`}</style>
    </div>
  );
}
