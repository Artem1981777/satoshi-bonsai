import { useState, useEffect } from "react";

const BONSAI_TYPES = [
  { name: "Halving Sakura", emoji: "🌸", color: "#ff6b9d", rare: false },
  { name: "Block Oak", emoji: "🌳", color: "#22c55e", rare: false },
  { name: "Satoshi Pine", emoji: "🌲", color: "#16a34a", rare: true },
  { name: "Dust Fern", emoji: "🌿", color: "#84cc16", rare: false },
  { name: "Ancient Legend", emoji: "🎋", color: "#eab308", rare: true },
];

const STAGES = ["Seed", "Sprout", "Sapling", "Young", "Mature", "Elder", "Ancient Legend"];
const STAGE_XP = [0, 50, 150, 300, 500, 750, 1000];

function getStage(xp: number): number {
  for (let i = STAGES.length - 1; i >= 0; i--) {
    if (xp >= STAGE_XP[i]) return i;
  }
  return 0;
}

const STAGE_EMOJIS = ["🌱", "🌿", "🪴", "🌳", "🌲", "🎋", "✨🎋✨"];

export default function App() {
  const [bonsai, setBonsai] = useState<any>(null);
  const [xp, setXp] = useState(0);
  const [water, setWater] = useState(100);
  const [staked, setStaked] = useState(0);
  const [yieldBtc, setYieldBtc] = useState(0);
  const [meditation, setMeditation] = useState(0);
  const [connected, setConnected] = useState(false);
  const [address, setAddress] = useState("");
  const [notification, setNotification] = useState("");
  const [tab, setTab] = useState("home");
  const [blocks, setBlocks] = useState(5420);
  const [marketBonsai] = useState(() => BONSAI_TYPES.map((b, i) => ({ ...b, id: i, price: (i + 1) * 2000, stage: Math.floor(Math.random() * 4) })));

  const stage = getStage(xp);
  const nextStageXp = STAGE_XP[stage + 1] || 9999;
  const progress = stage < 6 ? ((xp - STAGE_XP[stage]) / (nextStageXp - STAGE_XP[stage])) * 100 : 100;

  useEffect(() => {
    const t = setInterval(() => {
      setBlocks(b => b + 1);
      if (bonsai) {
        if (water > 0) {
          setWater(w => Math.max(0, w - 1));
          if (staked > 0) setYieldBtc(y => +(y + staked * 0.00005).toFixed(5));
        } else {
          setMeditation(m => m + 1);
        }
      }
    }, 4000);
    return () => clearInterval(t);
  }, [bonsai, water, staked]);

  const notify = (msg: string) => { setNotification(msg); setTimeout(() => setNotification(""), 3500); };

  const mint = () => {
    const b = BONSAI_TYPES[Math.floor(Math.random() * BONSAI_TYPES.length)];
    setBonsai(b); setXp(0); setWater(100); setMeditation(0);
    notify("🌱 " + b.name + " planted on Bitcoin L1!");
  };

  const water_ = () => {
    if (!bonsai) return;
    const bonus = meditation > 5 ? meditation * 2 : 0;
    setWater(w => Math.min(100, w + 25));
    setXp(x => x + 15 + bonus);
    if (bonus > 0) { setYieldBtc(y => +(y + bonus * 0.0001).toFixed(5)); notify("🧘 Meditation bonus! +" + bonus + " XP + yield boost!"); setMeditation(0); }
    else notify("💧 Watered! +15 XP");
  };

  const stake_ = () => {
    if (!bonsai) return;
    setStaked(s => s + 1000);
    setXp(x => x + 8);
    notify("💰 Staked 1000 sats! Bonsai growing faster...");
  };

  const harvest = () => {
    if (!bonsai || stage < 2) return;
    const reward = +(stage * 0.0005).toFixed(5);
    setYieldBtc(y => +(y + reward).toFixed(5));
    notify("🍃 Harvested " + reward + " BTC yield!");
  };

  const battle = () => {
    if (!bonsai) return;
    const win = Math.random() > 0.45;
    if (win) { setXp(x => x + 40); notify("🏆 Zen Battle WON! +40 XP Your bonsai is most beautiful!"); }
    else notify("🌸 Zen Battle lost... Keep growing with patience.");
  };

  const connect = async () => {
    try {
      const w = (window as any).opnet || (window as any).unisat;
      if (!w) { notify("⚠️ Install OP_WALLET!"); return; }
      const acc = await w.requestAccounts();
      setAddress(acc[0]); setConnected(true); notify("✅ Wallet connected!");
    } catch { notify("❌ Connection failed"); }
  };

  const stageEmoji = STAGE_EMOJIS[stage] || "🌱";
  const bonsaiSize = bonsai ? 40 + stage * 15 : 40;

  return (
    <div style={{ minHeight:"100vh", background:"#0a1a0a", color:"#d4f4d4", fontFamily:"monospace", padding:"1rem", maxWidth:480, margin:"0 auto" }}>
      <style>{`
        @import url(https://fonts.googleapis.com/css2?family=Share+Tech+Mono&display=swap);
        * { box-sizing: border-box; }
        .card { background: #0f2a0f; border: 1px solid #22c55e33; border-radius: 16px; padding: 1rem; }
        .btn { background: linear-gradient(135deg,#15803d,#22c55e); border:none; color:#fff; padding:0.6rem 1.2rem; border-radius:10px; cursor:pointer; font-family:monospace; font-size:0.85rem; }
        .btn-sm { background:#0a1a0a; border:1px solid #22c55e55; color:#86efac; padding:0.4rem 0.8rem; border-radius:8px; cursor:pointer; font-family:monospace; font-size:0.78rem; }
        @keyframes sway { 0%,100%{transform:rotate(-3deg)} 50%{transform:rotate(3deg)} }
        @keyframes glow { 0%,100%{filter:brightness(1)} 50%{filter:brightness(1.3)} }
        .bar { background:#0a1a0a; border-radius:99px; height:8px; overflow:hidden; }
        .bar-fill { height:100%; border-radius:99px; transition:width 0.5s; }
      `}</style>

      {notification && <div style={{ position:"fixed", top:"1rem", right:"1rem", left:"1rem", background:"#0f2a0f", border:"1px solid #22c55e", borderRadius:"12px", padding:"0.8rem", zIndex:999, textAlign:"center", fontSize:"0.85rem" }}>{notification}</div>}

      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"1rem" }}>
        <div>
          <div style={{ fontSize:"1.4rem", fontWeight:"bold", color:"#22c55e" }}>🎋 SatoshiBonsai</div>
          <div style={{ fontSize:"0.65rem", color:"#15803d" }}>Bitcoin L1 Zen Garden • OPNet • Block #{blocks}</div>
        </div>
        {connected ? <div style={{ fontSize:"0.7rem", background:"#0f2a0f", border:"1px solid #22c55e44", padding:"0.3rem 0.7rem", borderRadius:"8px" }}>{address.slice(0,8)}...</div> : <button className="btn" onClick={connect}>Connect</button>}
      </div>

      <div style={{ display:"flex", gap:"0.5rem", marginBottom:"1rem" }}>
        {["home","garden","market"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ flex:1, padding:"0.5rem", borderRadius:"8px", border:"1px solid #22c55e44", background:tab===t?"#15803d":"#0f2a0f", color:tab===t?"#fff":"#86efac", cursor:"pointer", fontFamily:"monospace", fontSize:"0.78rem" }}>
            {t==="home"?"🏠 Home":t==="garden"?"⚔️ Zen Arena":"🛒 Market"}
          </button>
        ))}
      </div>

      {tab==="home" && !bonsai && (
        <div className="card" style={{ textAlign:"center", padding:"2rem" }}>
          <div style={{ fontSize:"4rem", marginBottom:"1rem", animation:"sway 3s infinite" }}>🌱</div>
          <div style={{ color:"#22c55e", marginBottom:"0.5rem" }}>Plant your SatoshiBonsai!</div>
          <div style={{ fontSize:"0.7rem", color:"#15803d", marginBottom:"1.5rem" }}>5 rare species • Grows with Bitcoin blocks<br/>Patience = more yield 🧘</div>
          <button className="btn" onClick={mint}>🎲 Plant Random Bonsai</button>
        </div>
      )}

      {tab==="home" && bonsai && (
        <div className="card" style={{ textAlign:"center" }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:"0.5rem" }}>
            <span style={{ color:"#22c55e", fontSize:"0.85rem" }}>{bonsai.name}</span>
            <span style={{ background:"#0a1a0a", padding:"0.2rem 0.6rem", borderRadius:"6px", color:stage===6?"#eab308":"#86efac", fontSize:"0.75rem" }}>{STAGES[stage]}</span>
          </div>

          <div style={{ padding:"1.5rem 0", animation:stage===6?"glow 2s infinite":"sway 4s infinite", fontSize:bonsaiSize }}>
            {stageEmoji}
          </div>

          {meditation > 3 && <div style={{ color:"#eab308", fontSize:"0.75rem", marginBottom:"0.5rem" }}>🧘 Meditating... bonus ready! ({meditation}x)</div>}

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0.5rem", marginBottom:"0.8rem" }}>
            <div><div style={{ fontSize:"0.65rem", color:"#15803d", marginBottom:"0.3rem" }}>💧 Water</div><div className="bar"><div className="bar-fill" style={{ width:water+"%", background:water>50?"#22c55e":water>20?"#eab308":"#ef4444" }}/></div></div>
            <div><div style={{ fontSize:"0.65rem", color:"#15803d", marginBottom:"0.3rem" }}>🌱 Growth</div><div className="bar"><div className="bar-fill" style={{ width:progress+"%", background:"#22c55e" }}/></div></div>
          </div>

          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:"0.4rem", fontSize:"0.7rem", marginBottom:"1rem" }}>
            <div className="card" style={{ padding:"0.4rem" }}><div style={{ color:"#22c55e" }}>{xp}</div><div style={{ color:"#15803d", fontSize:"0.6rem" }}>XP</div></div>
            <div className="card" style={{ padding:"0.4rem" }}><div style={{ color:"#f7931a" }}>{staked}</div><div style={{ color:"#15803d", fontSize:"0.6rem" }}>Staked</div></div>
            <div className="card" style={{ padding:"0.4rem" }}><div style={{ color:"#86efac" }}>{yieldBtc}</div><div style={{ color:"#15803d", fontSize:"0.6rem" }}>Yield</div></div>
            <div className="card" style={{ padding:"0.4rem" }}><div style={{ color:"#eab308" }}>{meditation}</div><div style={{ color:"#15803d", fontSize:"0.6rem" }}>Zen</div></div>
          </div>

          <div style={{ display:"flex", gap:"0.4rem", justifyContent:"center", flexWrap:"wrap" }}>
            <button className="btn-sm" onClick={water_}>💧 Water</button>
            <button className="btn-sm" onClick={stake_}>💰 Stake 1k</button>
            <button className="btn-sm" onClick={harvest}>🍃 Harvest</button>
            <button className="btn-sm" onClick={mint}>🎲 New</button>
          </div>
        </div>
      )}

      {tab==="garden" && (
        <div className="card" style={{ textAlign:"center" }}>
          <div style={{ fontSize:"2rem", marginBottom:"0.5rem" }}>⚔️</div>
          <div style={{ color:"#22c55e", marginBottom:"0.3rem" }}>Zen Battle Arena</div>
          <div style={{ fontSize:"0.75rem", color:"#15803d", marginBottom:"1.5rem" }}>Beauty contest between bonsais<br/>Winner takes part of opponent stake<br/>Result via Bitcoin block hash (provably fair)</div>
          {bonsai ? <button className="btn" onClick={battle}>🌸 Enter Zen Battle</button> : <div style={{ color:"#15803d" }}>Plant a bonsai first!</div>}
        </div>
      )}

      {tab==="market" && (
        <div>
          <div style={{ fontSize:"0.85rem", color:"#22c55e", marginBottom:"0.8rem" }}>🛒 Bonsai Marketplace</div>
          <div style={{ display:"flex", flexDirection:"column", gap:"0.6rem" }}>
            {marketBonsai.map(b => (
              <div key={b.id} className="card" style={{ display:"flex", alignItems:"center", gap:"0.8rem" }}>
                <div style={{ fontSize:"2rem" }}>{b.emoji}</div>
                <div style={{ flex:1 }}>
                  <div style={{ color:b.rare?"#eab308":"#86efac", fontSize:"0.85rem" }}>{b.name}{b.rare?" ⭐":""}</div>
                  <div style={{ color:"#15803d", fontSize:"0.7rem" }}>{STAGES[b.stage]} stage</div>
                </div>
                <button className="btn-sm" onClick={() => notify("🎋 Bought " + b.name + "!")}>Buy {b.price}</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ textAlign:"center", marginTop:"1.5rem", fontSize:"0.65rem", color:"#0f2a0f" }}>
        SatoshiBonsai • Bitcoin L1 Zen Garden • OPNet
      </div>
    </div>
  );
}
