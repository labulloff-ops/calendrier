import { useState, useEffect } from "react";

const LOGEMENTS = [
  { id: "rossignol", nom: "Le Rossignol", emoji: "🐦", color: "#7F77DD", light: "#EEEDFE", dark: "#3C3489" },
  { id: "cigale", nom: "La Cigale", emoji: "🦗", color: "#1D9E75", light: "#E1F5EE", dark: "#085041" },
  { id: "calypso", nom: "Le Calypso", emoji: "🌊", color: "#378ADD", light: "#E6F1FB", dark: "#0C447C" },
];
const MOIS = ["Janvier","Février","Mars","Avril","Mai","Juin","Juillet","Août","Septembre","Octobre","Novembre","Décembre"];
const JOURS_SEMAINE = ["L","M","M","J","V","S","D"];
const ADMIN_PWD = "youyou83";

const STORE_KEY = "reservations_logements_v2";
function loadRes() { try { return JSON.parse(localStorage.getItem(STORE_KEY) || "[]"); } catch { return []; } }
function saveRes(r) { try { localStorage.setItem(STORE_KEY, JSON.stringify(r)); } catch {} }

function getDays(y, m) { return new Date(y, m+1, 0).getDate(); }
function getFirst(y, m) { let d = new Date(y, m, 1).getDay(); return d === 0 ? 6 : d-1; }
function ds(y, m, d) { return `${y}-${String(m+1).padStart(2,"0")}-${String(d).padStart(2,"0")}`; }
function parseD(s) { const [y,m,d] = s.split("-").map(Number); return new Date(y, m-1, d); }
function todayStr() { const t = new Date(); return ds(t.getFullYear(), t.getMonth(), t.getDate()); }
function diffDays(s) {
  const t = new Date(); t.setHours(0,0,0,0);
  const d = parseD(s); d.setHours(0,0,0,0);
  return Math.round((d - t) / 86400000);
}
function getLog(id) { return LOGEMENTS.find(l => l.id === id); }

function Countdown({ reservations }) {
  const today = todayStr();
  const upcoming = reservations
    .filter(r => r.fin >= today)
    .map(r => ({ ...r, diff: diffDays(r.debut <= today ? today : r.debut), isNow: r.debut <= today && r.fin >= today }))
    .sort((a, b) => a.diff - b.diff)
    .slice(0, 3);

  const [tick, setTick] = useState(0);
  useEffect(() => { const i = setInterval(() => setTick(t => t+1), 1000); return () => clearInterval(i); }, []);

  const now = new Date();
  const secsInDay = 24*3600 - now.getHours()*3600 - now.getMinutes()*60 - now.getSeconds();
  const hh = String(Math.floor(secsInDay/3600)).padStart(2,"0");
  const mm = String(Math.floor((secsInDay%3600)/60)).padStart(2,"0");
  const ss = String(secsInDay%60).padStart(2,"0");

  if (upcoming.length === 0) return (
    <div style={{ margin:"16px 12px 0", background:"#EEEDFE", borderRadius:18, padding:"20px", textAlign:"center", color:"#534AB7" }}>
      <div style={{ fontSize:32 }}>🌴</div>
      <div style={{ fontWeight:600, marginTop:8 }}>Aucun séjour à venir</div>
    </div>
  );

  return (
    <div style={{ margin:"16px 12px 0" }}>
      <div style={{ fontWeight:700, color:"#3C3489", fontSize:14, marginBottom:10 }}>⏳ Compte à rebours</div>
      {upcoming.map(r => {
        const l = getLog(r.logement);
        return (
          <div key={r.id} style={{ background: l.light, borderRadius:16, padding:"14px 16px", marginBottom:10, border:`2px solid ${l.color}55`, display:"flex", alignItems:"center", gap:14 }}>
            <div style={{ fontSize:30 }}>{l.emoji}</div>
            <div style={{ flex:1 }}>
              <div style={{ fontWeight:700, color:l.dark, fontSize:14 }}>{l.nom}</div>
              <div style={{ fontSize:12, color:"#5F5E5A" }}>👥 {r.personnes} pers. · {r.auteur}</div>
              <div style={{ fontSize:12, color:"#5F5E5A" }}>📅 {r.debut} → {r.fin}</div>
            </div>
            <div style={{ textAlign:"center", background:"white", borderRadius:12, padding:"10px 14px", border:`1.5px solid ${l.color}44` }}>
              {r.isNow ? (
                <>
                  <div style={{ fontSize:11, color:l.dark, fontWeight:600 }}>EN COURS</div>
                  <div style={{ fontSize:13, fontWeight:700, color:l.color, fontVariantNumeric:"tabular-nums" }}>{hh}:{mm}:{ss}</div>
                  <div style={{ fontSize:10, color:"#888" }}>avant demain</div>
                </>
              ) : r.diff === 0 ? (
                <>
                  <div style={{ fontSize:11, color:l.dark, fontWeight:600 }}>AUJOURD'HUI</div>
                  <div style={{ fontSize:13, fontWeight:700, color:l.color, fontVariantNumeric:"tabular-nums" }}>{hh}:{mm}:{ss}</div>
                </>
              ) : (
                <>
                  <div style={{ fontSize:22, fontWeight:800, color:l.color }}>{r.diff}</div>
                  <div style={{ fontSize:11, color:l.dark, fontWeight:600 }}>jour{r.diff>1?"s":""}</div>
                </>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Modal({ form, setForm, onSave, onClose, editId }) {
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:100, padding:16 }}>
      <div style={{ background:"white", borderRadius:20, padding:"24px", width:"100%", maxWidth:400, maxHeight:"90vh", overflowY:"auto" }}>
        <h2 style={{ margin:"0 0 18px", color:"#3C3489", fontSize:18 }}>{editId ? "✏️ Modifier le séjour" : "➕ Nouveau séjour"}</h2>
        <label style={{ fontSize:13, fontWeight:600, color:"#534AB7" }}>Logement</label>
        <div style={{ display:"flex", gap:8, margin:"8px 0 16px" }}>
          {LOGEMENTS.map(l => (
            <button key={l.id} onClick={() => setForm(f => ({ ...f, logement:l.id }))}
              style={{ flex:1, padding:"10px 4px", borderRadius:12, border:form.logement===l.id?`3px solid ${l.color}`:"2px solid #ddd", background:form.logement===l.id?l.light:"white", cursor:"pointer", fontSize:13, fontWeight:600, color:l.dark }}>
              {l.emoji}<br /><span style={{ fontSize:10 }}>{l.nom.replace(/^L[ae] /,"")}</span>
            </button>
          ))}
        </div>
        <label style={{ fontSize:13, fontWeight:600, color:"#534AB7" }}>Date d'arrivée</label>
        <input type="date" value={form.debut} onChange={e => setForm(f => ({ ...f, debut:e.target.value }))}
          style={{ width:"100%", padding:"10px", borderRadius:10, border:"1.5px solid #CECBF6", fontSize:15, margin:"8px 0 14px", boxSizing:"border-box" }} />
        <label style={{ fontSize:13, fontWeight:600, color:"#534AB7" }}>Date de départ</label>
        <input type="date" value={form.fin} onChange={e => setForm(f => ({ ...f, fin:e.target.value }))}
          style={{ width:"100%", padding:"10px", borderRadius:10, border:"1.5px solid #CECBF6", fontSize:15, margin:"8px 0 14px", boxSizing:"border-box" }} />
        <label style={{ fontSize:13, fontWeight:600, color:"#534AB7" }}>Nombre de personnes</label>
        <div style={{ display:"flex", alignItems:"center", gap:12, margin:"8px 0 14px" }}>
          <button onClick={() => setForm(f => ({ ...f, personnes:Math.max(1,f.personnes-1) }))} style={{ width:36, height:36, borderRadius:10, border:"none", background:"#EEEDFE", fontSize:20, cursor:"pointer", color:"#534AB7" }}>−</button>
          <span style={{ fontSize:20, fontWeight:700, color:"#3C3489", minWidth:32, textAlign:"center" }}>{form.personnes}</span>
          <button onClick={() => setForm(f => ({ ...f, personnes:f.personnes+1 }))} style={{ width:36, height:36, borderRadius:10, border:"none", background:"#EEEDFE", fontSize:20, cursor:"pointer", color:"#534AB7" }}>+</button>
        </div>
        <label style={{ fontSize:13, fontWeight:600, color:"#534AB7" }}>Note (facultatif) 💬</label>
        <textarea value={form.note} onChange={e => setForm(f => ({ ...f, note:e.target.value }))}
          placeholder="Ex: linge à changer, piscine ouverte…"
          style={{ width:"100%", padding:"10px", borderRadius:10, border:"1.5px solid #CECBF6", fontSize:14, margin:"8px 0 20px", boxSizing:"border-box", resize:"vertical", minHeight:60 }} />
        <div style={{ display:"flex", gap:10 }}>
          <button onClick={onClose} style={{ flex:1, padding:"12px", borderRadius:12, background:"#f0f0f0", color:"#666", border:"none", fontSize:15, cursor:"pointer" }}>Annuler</button>
          <button onClick={onSave} disabled={!form.debut||!form.fin}
            style={{ flex:2, padding:"12px", borderRadius:12, background:form.debut&&form.fin?"linear-gradient(135deg,#7F77DD,#1D9E75)":"#ccc", color:"white", border:"none", fontSize:15, fontWeight:700, cursor:form.debut&&form.fin?"pointer":"not-allowed" }}>
            {editId ? "💾 Enregistrer" : "✅ Valider"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null); // "Flora" | "Hamid" | "admin"
  const [input, setInput] = useState("");
  const [pwdInput, setPwdInput] = useState("");
  const [loginMode, setLoginMode] = useState("user"); // "user" | "admin"
  const [erreur, setErreur] = useState("");
  const [reservations, setReservations] = useState([]);
  const [annee, setAnnee] = useState(new Date().getFullYear());
  const [mois, setMois] = useState(new Date().getMonth());
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState({ logement:"rossignol", debut:"", fin:"", personnes:1, note:"" });
  const [editId, setEditId] = useState(null);
  const [confirmDel, setConfirmDel] = useState(null);
  const [adminTab, setAdminTab] = useState("all"); // "all" | logement id

  useEffect(() => { setReservations(loadRes()); }, []);

  function login() {
    if (loginMode === "admin") {
      if (pwdInput === ADMIN_PWD) { setUser("admin"); setErreur(""); }
      else setErreur("Mot de passe incorrect 🔐");
    } else {
      const n = input.trim().toLowerCase();
      if (n === "flora" || n === "hamid") { setUser(n.charAt(0).toUpperCase()+n.slice(1)); setErreur(""); }
      else setErreur("Seuls Flora et Hamid peuvent se connecter 😊");
    }
  }

  function sauvegarder() {
    if (!form.debut || !form.fin) return;
    const nouv = { id: editId || Date.now().toString(), logement:form.logement, debut:form.debut, fin:form.fin, personnes:Number(form.personnes), note:form.note, auteur: user === "admin" ? "Admin" : user };
    const r = editId ? reservations.map(x => x.id===editId ? nouv : x) : [...reservations, nouv];
    setReservations(r); saveRes(r);
    setModal(false); setEditId(null);
    setForm({ logement:"rossignol", debut:"", fin:"", personnes:1, note:"" });
  }

  function supprimer(id) {
    const r = reservations.filter(x => x.id !== id);
    setReservations(r); saveRes(r); setConfirmDel(null);
  }

  function editer(res) {
    setForm({ logement:res.logement, debut:res.debut, fin:res.fin, personnes:res.personnes, note:res.note||"" });
    setEditId(res.id); setModal(true);
  }

  function getResForDay(logId, y, m, d) {
    const day = ds(y, m, d);
    return reservations.filter(r => r.logement===logId && r.debut<=day && r.fin>=day);
  }

  const totalJours = getDays(annee, mois);
  const premierJour = getFirst(annee, mois);
  const today = todayStr();

  // ─── LOGIN SCREEN ───
  if (!user) {
    return (
      <div style={{ minHeight:480, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"2rem", background:"linear-gradient(135deg,#EEEDFE 0%,#E1F5EE 50%,#E6F1FB 100%)" }}>
        <div style={{ fontSize:56, marginBottom:12 }}>🏠</div>
        <h1 style={{ fontSize:26, fontWeight:700, color:"#3C3489", marginBottom:4, textAlign:"center" }}>Calendrier des Logements</h1>
        <p style={{ color:"#5F5E5A", marginBottom:24, textAlign:"center", fontSize:15 }}>Le Rossignol 🐦 · La Cigale 🦗 · Le Calypso 🌊</p>

        {/* Tabs */}
        <div style={{ display:"flex", gap:8, marginBottom:16 }}>
          <button onClick={() => { setLoginMode("user"); setErreur(""); }} style={{ padding:"8px 20px", borderRadius:10, border:"none", background:loginMode==="user"?"#7F77DD":"#ddd", color:loginMode==="user"?"white":"#555", fontWeight:600, cursor:"pointer" }}>👨‍👩‍👧 Famille</button>
          <button onClick={() => { setLoginMode("admin"); setErreur(""); }} style={{ padding:"8px 20px", borderRadius:10, border:"none", background:loginMode==="admin"?"#D85A30":"#ddd", color:loginMode==="admin"?"white":"#555", fontWeight:600, cursor:"pointer" }}>🔐 Admin</button>
        </div>

        <div style={{ background:"white", borderRadius:20, padding:"2rem", boxShadow:"0 4px 32px #7F77DD22", width:"100%", maxWidth:360 }}>
          {loginMode === "user" ? (
            <>
              <p style={{ fontWeight:600, color:"#534AB7", marginBottom:12, fontSize:15 }}>Qui êtes-vous ?</p>
              <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key==="Enter"&&login()}
                placeholder="Écrivez votre prénom…"
                style={{ width:"100%", padding:"12px 16px", borderRadius:12, border:"2px solid #CECBF6", fontSize:16, marginBottom:12, boxSizing:"border-box" }} autoFocus />
              {erreur && <p style={{ color:"#D85A30", fontSize:13, marginBottom:10 }}>{erreur}</p>}
              <button onClick={login} style={{ width:"100%", padding:"12px", borderRadius:12, background:"#7F77DD", color:"white", border:"none", fontSize:16, fontWeight:600, cursor:"pointer" }}>Entrer ✨</button>
              <div style={{ display:"flex", gap:12, marginTop:14 }}>
                {["Flora 🌸","Hamid 🌟"].map(n => (
                  <button key={n} onClick={() => setInput(n.split(" ")[0])} style={{ flex:1, padding:"10px", borderRadius:12, background:"#EEEDFE", color:"#534AB7", border:"none", fontSize:14, fontWeight:500, cursor:"pointer" }}>{n}</button>
                ))}
              </div>
            </>
          ) : (
            <>
              <p style={{ fontWeight:600, color:"#D85A30", marginBottom:12, fontSize:15 }}>🔐 Accès administrateur</p>
              <input type="password" value={pwdInput} onChange={e => setPwdInput(e.target.value)} onKeyDown={e => e.key==="Enter"&&login()}
                placeholder="Mot de passe…"
                style={{ width:"100%", padding:"12px 16px", borderRadius:12, border:"2px solid #F5C4B3", fontSize:16, marginBottom:12, boxSizing:"border-box" }} autoFocus />
              {erreur && <p style={{ color:"#D85A30", fontSize:13, marginBottom:10 }}>{erreur}</p>}
              <button onClick={login} style={{ width:"100%", padding:"12px", borderRadius:12, background:"#D85A30", color:"white", border:"none", fontSize:16, fontWeight:600, cursor:"pointer" }}>Connexion 🔐</button>
            </>
          )}
        </div>
      </div>
    );
  }

  // ─── ADMIN PANEL ───
  if (user === "admin") {
    const filtered = adminTab === "all" ? reservations : reservations.filter(r => r.logement === adminTab);
    const sorted = [...filtered].sort((a,b) => a.debut.localeCompare(b.debut));
    return (
      <div style={{ fontFamily:"sans-serif", maxWidth:720, margin:"0 auto", paddingBottom:"2rem" }}>
        <div style={{ background:"linear-gradient(135deg,#D85A30,#993C1D)", padding:"20px 24px", borderRadius:"0 0 24px 24px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div>
            <div style={{ fontSize:20, fontWeight:700, color:"white" }}>🔐 Panel Admin</div>
            <div style={{ color:"rgba(255,255,255,0.85)", fontSize:13 }}>Gestion complète des réservations</div>
          </div>
          <button onClick={() => setUser(null)} style={{ background:"rgba(255,255,255,0.2)", border:"none", color:"white", borderRadius:10, padding:"8px 14px", cursor:"pointer", fontSize:13 }}>Déconnexion 🚪</button>
        </div>

        {/* Stats */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, padding:"16px 12px 0" }}>
          {LOGEMENTS.map(l => {
            const cnt = reservations.filter(r => r.logement===l.id && r.fin>=today).length;
            return (
              <div key={l.id} style={{ background:l.light, borderRadius:14, padding:"12px", textAlign:"center", border:`1.5px solid ${l.color}44` }}>
                <div style={{ fontSize:24 }}>{l.emoji}</div>
                <div style={{ fontSize:11, fontWeight:600, color:l.dark }}>{l.nom}</div>
                <div style={{ fontSize:20, fontWeight:800, color:l.color }}>{cnt}</div>
                <div style={{ fontSize:10, color:"#888" }}>séjour{cnt>1?"s":""} à venir</div>
              </div>
            );
          })}
        </div>

        {/* Filtres */}
        <div style={{ display:"flex", gap:8, padding:"14px 12px 0", flexWrap:"wrap" }}>
          {[{id:"all",nom:"Tous",emoji:"📋"},...LOGEMENTS].map(l => (
            <button key={l.id} onClick={() => setAdminTab(l.id)}
              style={{ padding:"8px 14px", borderRadius:10, border:"none", background:adminTab===l.id?"#D85A30":"#f0f0f0", color:adminTab===l.id?"white":"#555", fontWeight:600, cursor:"pointer", fontSize:13 }}>
              {l.emoji} {l.nom}
            </button>
          ))}
        </div>

        {/* Bouton ajouter */}
        <div style={{ padding:"12px 12px 0" }}>
          <button onClick={() => { setForm({ logement:"rossignol",debut:"",fin:"",personnes:1,note:"" }); setEditId(null); setModal(true); }}
            style={{ width:"100%", padding:"12px", background:"linear-gradient(135deg,#D85A30,#993C1D)", color:"white", border:"none", borderRadius:14, fontSize:15, fontWeight:600, cursor:"pointer" }}>
            ➕ Ajouter une réservation
          </button>
        </div>

        {/* Liste toutes réservations */}
        <div style={{ padding:"14px 12px 0" }}>
          {sorted.length === 0 && <div style={{ textAlign:"center", color:"#888", padding:"2rem" }}>Aucune réservation 🌴</div>}
          {sorted.map(r => {
            const l = getLog(r.logement);
            const past = r.fin < today;
            return (
              <div key={r.id} style={{ background:past?"#f9f9f9":l.light, borderRadius:16, padding:"12px 14px", marginBottom:10, border:`1.5px solid ${past?"#ddd":l.color+"44"}`, display:"flex", alignItems:"flex-start", gap:10, opacity:past?0.6:1 }}>
                <div style={{ fontSize:24 }}>{l.emoji}</div>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <span style={{ fontWeight:700, color:l.dark, fontSize:14 }}>{l.nom}</span>
                    {past && <span style={{ fontSize:10, background:"#ddd", color:"#777", borderRadius:6, padding:"2px 7px" }}>passé</span>}
                    {r.debut<=today&&r.fin>=today && <span style={{ fontSize:10, background:l.color, color:"white", borderRadius:6, padding:"2px 7px" }}>en cours</span>}
                  </div>
                  <div style={{ fontSize:13, color:"#5F5E5A" }}>📅 {r.debut} → {r.fin}</div>
                  <div style={{ fontSize:13, color:"#5F5E5A" }}>👥 {r.personnes} pers. · par {r.auteur}</div>
                  {r.note && <div style={{ fontSize:12, color:"#888", marginTop:3, fontStyle:"italic" }}>💬 {r.note}</div>}
                </div>
                <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                  <button onClick={() => editer(r)} style={{ background:"#7F77DD", color:"white", border:"none", borderRadius:8, padding:"6px 12px", fontSize:12, cursor:"pointer" }}>✏️ Modifier</button>
                  <button onClick={() => setConfirmDel(r.id)} style={{ background:"#D85A30", color:"white", border:"none", borderRadius:8, padding:"6px 12px", fontSize:12, cursor:"pointer" }}>🗑️ Supprimer</button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Countdown admin */}
        <Countdown reservations={reservations} />

        {modal && <Modal form={form} setForm={setForm} onSave={sauvegarder} onClose={() => { setModal(false); setEditId(null); }} editId={editId} />}
        {confirmDel && (
          <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:200, padding:16 }}>
            <div style={{ background:"white", borderRadius:20, padding:"24px", width:"100%", maxWidth:320, textAlign:"center" }}>
              <div style={{ fontSize:40, marginBottom:12 }}>🗑️</div>
              <p style={{ fontWeight:600, color:"#D85A30", marginBottom:20 }}>Supprimer ce séjour ?</p>
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={() => setConfirmDel(null)} style={{ flex:1, padding:"12px", borderRadius:12, background:"#f0f0f0", color:"#666", border:"none", fontSize:15, cursor:"pointer" }}>Non</button>
                <button onClick={() => supprimer(confirmDel)} style={{ flex:1, padding:"12px", borderRadius:12, background:"#D85A30", color:"white", border:"none", fontSize:15, fontWeight:700, cursor:"pointer" }}>Supprimer</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─── USER VIEW ───
  const resMois = reservations.filter(r => {
    const cur = `${annee}-${String(mois+1).padStart(2,"0")}`;
    return r.debut.slice(0,7)<=cur && r.fin.slice(0,7)>=cur;
  });

  return (
    <div style={{ fontFamily:"sans-serif", maxWidth:720, margin:"0 auto", paddingBottom:"2rem" }}>
      <div style={{ background:"linear-gradient(135deg,#7F77DD,#1D9E75)", padding:"20px 24px", borderRadius:"0 0 24px 24px", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <div style={{ fontSize:20, fontWeight:700, color:"white" }}>🏠 Nos Logements</div>
          <div style={{ color:"rgba(255,255,255,0.85)", fontSize:13 }}>Bonjour {user==="Flora"?"🌸":"🌟"} {user} !</div>
        </div>
        <button onClick={() => setUser(null)} style={{ background:"rgba(255,255,255,0.2)", border:"none", color:"white", borderRadius:10, padding:"8px 14px", cursor:"pointer", fontSize:13 }}>Changer 🔄</button>
      </div>

      <div style={{ display:"flex", gap:10, padding:"16px 16px 0" }}>
        {LOGEMENTS.map(l => (
          <div key={l.id} style={{ flex:1, background:l.light, borderRadius:14, padding:"10px 8px", textAlign:"center", border:`2px solid ${l.color}22` }}>
            <div style={{ fontSize:22 }}>{l.emoji}</div>
            <div style={{ fontSize:12, fontWeight:600, color:l.dark }}>{l.nom}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:16, padding:"16px 16px 8px" }}>
        <button onClick={() => { if(mois===0){setMois(11);setAnnee(a=>a-1);}else setMois(m=>m-1); }} style={{ background:"#EEEDFE", border:"none", borderRadius:10, width:36, height:36, fontSize:18, cursor:"pointer", color:"#534AB7" }}>‹</button>
        <span style={{ fontWeight:700, fontSize:17, color:"#3C3489", minWidth:160, textAlign:"center" }}>{MOIS[mois]} {annee}</span>
        <button onClick={() => { if(mois===11){setMois(0);setAnnee(a=>a+1);}else setMois(m=>m+1); }} style={{ background:"#EEEDFE", border:"none", borderRadius:10, width:36, height:36, fontSize:18, cursor:"pointer", color:"#534AB7" }}>›</button>
      </div>

      <div style={{ margin:"0 12px", background:"white", borderRadius:18, border:"1.5px solid #CECBF6", overflow:"hidden" }}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", background:"#7F77DD" }}>
          {JOURS_SEMAINE.map((j,i) => <div key={i} style={{ textAlign:"center", padding:"8px 0", color:"white", fontSize:13, fontWeight:600 }}>{j}</div>)}
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)" }}>
          {Array.from({ length:premierJour }).map((_,i) => <div key={"v"+i} style={{ minHeight:68, borderBottom:"0.5px solid #EEEDFE", borderRight:"0.5px solid #EEEDFE" }} />)}
          {Array.from({ length:totalJours }).map((_,i) => {
            const d = i+1;
            const isToday = ds(annee,mois,d) === today;
            const resas = [];
            LOGEMENTS.forEach(l => getResForDay(l.id,annee,mois,d).forEach(r => resas.push({ ...r, log:l })));
            return (
              <div key={d} style={{ minHeight:68, borderBottom:"0.5px solid #EEEDFE", borderRight:"0.5px solid #EEEDFE", padding:"4px 4px 2px" }}>
                <div style={{ fontSize:12, fontWeight:isToday?700:400, color:isToday?"white":"#444", background:isToday?"#7F77DD":"transparent", borderRadius:"50%", width:22, height:22, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:2 }}>{d}</div>
                {resas.map((r,ri) => (
                  <div key={ri} style={{ background:r.log.color, borderRadius:5, padding:"1px 4px", fontSize:10, color:"white", marginBottom:1, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                    {r.log.emoji} {r.personnes}p
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ padding:"16px 12px 0" }}>
        <button onClick={() => { setForm({ logement:"rossignol",debut:"",fin:"",personnes:1,note:"" }); setEditId(null); setModal(true); }}
          style={{ width:"100%", padding:"14px", background:"linear-gradient(135deg,#7F77DD,#1D9E75)", color:"white", border:"none", borderRadius:14, fontSize:15, fontWeight:600, cursor:"pointer" }}>
          ➕ Ajouter un séjour
        </button>
      </div>

      {resMois.length > 0 && (
        <div style={{ padding:"16px 12px 0" }}>
          <div style={{ fontWeight:700, color:"#3C3489", fontSize:14, marginBottom:10 }}>📋 Séjours ce mois</div>
          {resMois.map(r => {
            const l = getLog(r.logement);
            return (
              <div key={r.id} style={{ background:l.light, borderRadius:14, padding:"12px 14px", marginBottom:10, border:`1.5px solid ${l.color}44`, display:"flex", alignItems:"flex-start", gap:10 }}>
                <div style={{ fontSize:24 }}>{l.emoji}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, color:l.dark, fontSize:14 }}>{l.nom}</div>
                  <div style={{ fontSize:13, color:"#5F5E5A" }}>📅 {r.debut} → {r.fin}</div>
                  <div style={{ fontSize:13, color:"#5F5E5A" }}>👥 {r.personnes} pers. · par {r.auteur}</div>
                  {r.note && <div style={{ fontSize:12, color:"#888", marginTop:4, fontStyle:"italic" }}>💬 {r.note}</div>}
                </div>
                {r.auteur === user && (
                  <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
                    <button onClick={() => editer(r)} style={{ background:"#7F77DD", color:"white", border:"none", borderRadius:8, padding:"5px 10px", fontSize:12, cursor:"pointer" }}>✏️</button>
                    <button onClick={() => setConfirmDel(r.id)} style={{ background:"#D85A30", color:"white", border:"none", borderRadius:8, padding:"5px 10px", fontSize:12, cursor:"pointer" }}>🗑️</button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Countdown reservations={reservations} />

      {modal && <Modal form={form} setForm={setForm} onSave={sauvegarder} onClose={() => { setModal(false); setEditId(null); }} editId={editId} />}
      {confirmDel && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.45)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:200, padding:16 }}>
          <div style={{ background:"white", borderRadius:20, padding:"24px", width:"100%", maxWidth:320, textAlign:"center" }}>
            <div style={{ fontSize:40, marginBottom:12 }}>🗑️</div>
            <p style={{ fontWeight:600, color:"#D85A30", marginBottom:20 }}>Supprimer ce séjour ?</p>
            <div style={{ display:"flex", gap:10 }}>
              <button onClick={() => setConfirmDel(null)} style={{ flex:1, padding:"12px", borderRadius:12, background:"#f0f0f0", color:"#666", border:"none", fontSize:15, cursor:"pointer" }}>Non</button>
              <button onClick={() => supprimer(confirmDel)} style={{ flex:1, padding:"12px", borderRadius:12, background:"#D85A30", color:"white", border:"none", fontSize:15, fontWeight:700, cursor:"pointer" }}>Supprimer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
