import { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../utils/axiosInstance";

const TOTAL = 25, MINES = 5, COST = 25, DAY = 86400000, LS = "mines_lp";
const fmtTime = ms => { const h = Math.floor(ms/3600000), m = Math.floor(ms%3600000/60000), s = Math.floor(ms%60000/1000); return `${h}h ${m}m ${s}s`; };
const HOW_TO = [
  "Click Play — 25 coins (free once per day).",
  "Tap tiles on the 5×5 grid. 💎 safe · 💣 game over.",
  "Each safe tile adds +0.3× to your multiplier.",
  "Cash Out anytime to collect 25 × multiplier coins.",
  "5 mines hidden in 25 tiles — go as far as you dare.",
];

function buildGrid() {
  const mines = new Set();
  while (mines.size < MINES) mines.add(Math.floor(Math.random() * TOTAL));
  return Array.from({ length: TOTAL }, (_, i) => mines.has(i) ? "mine" : "safe");
}

export default function MinesPage() {
  const { user, wallet, updateWallet } = useAuth();
  const cash = Number(wallet?.cash ?? 0), bonus = Number(wallet?.bonus ?? 0);
  const coins = cash + bonus;
  const uid = user?._id || user?.id;

  const [grid, setGrid]         = useState([]);
  const [revealed, setRevealed] = useState([]);
  const [mult, setMult]         = useState(1);
  const [over, setOver]         = useState(true);
  const [msg, setMsg]           = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showHow, setShowHow]   = useState(false);
  const [showPay, setShowPay]   = useState(false);

  useEffect(() => {
    const last = +localStorage.getItem(LS) || 0;
    setTimeLeft(last ? Math.max(0, DAY - (Date.now() - last)) : 0);
  }, []);
  useEffect(() => {
    if (!timeLeft) return;
    const t = setInterval(() => { const l = +localStorage.getItem(LS)||0; setTimeLeft(l ? Math.max(0,DAY-(Date.now()-l)) : 0); }, 1000);
    return () => clearInterval(t);
  }, [timeLeft]);

  const sync = useCallback(async (w) => {
    if (!uid) return false;
    try { await axiosInstance.post("/user/user-wallet-update", { userId: uid, amount: Number(w?.cash??0)+Number(w?.bonus??0) }); return true; }
    catch { return false; }
  }, [uid]);

  const deduct = useCallback(async () => {
    let r = COST, tc = Math.min(cash,r); r -= tc; const tb = Math.min(bonus,r); r -= tb;
    if (r > 0) return false;
    const w = { ...wallet, cash: cash-tc, bonus: bonus-tb };
    if (!await sync(w)) return false;
    updateWallet(w); return true;
  }, [wallet, cash, bonus, sync, updateWallet]);

  const addWin = useCallback(async (amt) => {
    const w = { ...wallet, cash: cash+amt };
    if (!await sync(w)) return; updateWallet(w);
  }, [wallet, cash, sync, updateWallet]);

  const startBoard = () => { setGrid(buildGrid()); setRevealed([]); setMult(1); setOver(false); setMsg(null); localStorage.setItem(LS, Date.now()); setTimeLeft(DAY); };
  const play    = () => timeLeft <= 0 ? startBoard() : setShowPay(true);
  const payPlay = async () => { if (await deduct()) { setShowPay(false); startBoard(); } };

  const clickTile = (i) => {
    if (revealed.includes(i) || over) return;
    const r = [...revealed, i]; setRevealed(r);
    if (grid[i] === "mine") { setOver(true); setMsg({ t:"lose", s:"💥 Boom! You hit a mine." }); return; }
    setMult(m => +((m + 0.3).toFixed(2)));
  };

  const cashout = async () => {
    if (over || !revealed.length) return;
    const win = Math.floor(COST * mult); await addWin(win);
    setOver(true); setMsg({ t:"win", s:`💰 Cashed out! +${win} coins` });
  };

  const potWin = Math.floor(COST * mult);
  const safeCount = revealed.filter(i => grid[i] === "safe").length;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Rajdhani:wght@700&family=DM+Sans:wght@400;500&display=swap');
        *{box-sizing:border-box}
        .mg-page{
          min-height:100vh;
          background:radial-gradient(ellipse at 50% -10%,#131b35 0%,#07090f 65%);
          display:grid;
          grid-template-columns:1fr 1fr;
          align-items:center;
          font-family:'DM Sans',sans-serif;
          color:#e2e8f0;
          padding:40px;
          gap:0;
        }
        @media(max-width:768px){
          .mg-page{grid-template-columns:1fr;padding:24px 16px;align-items:flex-start}
          .mg-right{border-left:none!important;border-top:1px solid #1a2540;padding-left:0!important;padding-top:28px!important;margin-top:8px}
          .mg-left{padding-right:0!important}
        }
        .mg-left{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:24px;padding-right:40px}
        .mg-right{display:flex;flex-direction:column;gap:18px;padding-left:40px;border-left:1px solid #1a2540}
        .mg-title{font-family:'Rajdhani',sans-serif;font-size:48px;font-weight:700;letter-spacing:4px;color:#facc15;text-transform:uppercase;margin:0;line-height:1}
        .mg-sub{font-size:14px;color:#64748b;margin:0}
        .mg-wallet{display:flex;align-items:center;gap:8px;background:#111827;border:1px solid #1e2d47;border-radius:10px;padding:8px 18px;font-size:14px;color:#e2e8f0}
        .mg-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;width:100%}
        .mg-tile{aspect-ratio:1;border-radius:12px;border:none;font-size:24px;cursor:pointer;background:#131e33;color:#334155;transition:transform .1s,background .15s;display:flex;align-items:center;justify-content:center}
        .mg-tile:hover:not(:disabled){background:#1e2d47;transform:scale(1.07)}
        .mg-tile.safe{background:#15803d!important;color:#fff;cursor:default}
        .mg-tile.mine{background:#991b1b!important;color:#fff;cursor:default;animation:mg-shake .25s}
        .mg-tile:disabled{cursor:default}
        @keyframes mg-shake{0%,100%{transform:translateX(0)}25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
        @keyframes mg-pop{0%{transform:scale(.85);opacity:0}100%{transform:scale(1);opacity:1}}
        .mg-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
        .mg-stat{background:#111827;border:1px solid #1a2540;border-radius:10px;padding:10px 12px;text-align:center}
        .mg-stat-lbl{font-size:10px;color:#475569;text-transform:uppercase;letter-spacing:1px}
        .mg-stat-val{font-family:'Rajdhani',sans-serif;font-size:24px;font-weight:700;color:#facc15}
        .mg-msg{width:100%;text-align:center;font-family:'Rajdhani',sans-serif;font-size:16px;font-weight:700;padding:10px 16px;border-radius:10px;animation:mg-pop .2s ease}
        .mg-msg.win{background:#14532d;color:#4ade80}
        .mg-msg.lose{background:#450a0a;color:#f87171}
        .mg-btn{width:100%;padding:15px;border-radius:12px;border:none;cursor:pointer;font-family:'Rajdhani',sans-serif;font-size:20px;font-weight:700;letter-spacing:1px;color:#fff;transition:opacity .15s,transform .1s}
        .mg-btn:active{transform:scale(.97)}
        .mg-btn:disabled{opacity:.35;cursor:default}
        .mg-btn-play{background:linear-gradient(135deg,#7c3aed,#4338ca)}
        .mg-btn-cash{background:linear-gradient(135deg,#16a34a,#15803d)}
        .mg-howto{background:#0a0f1e;border:1px solid #1a2540;border-radius:12px;overflow:hidden}
        .mg-ht-toggle{width:100%;background:none;border:none;color:#64748b;font-size:13px;padding:10px 14px;cursor:pointer;display:flex;justify-content:space-between;font-family:'DM Sans',sans-serif}
        .mg-ht-toggle:hover{color:#e2e8f0}
        .mg-ht-body{padding:4px 14px 12px;display:flex;flex-direction:column;gap:8px}
        .mg-step{display:flex;gap:10px;align-items:flex-start;font-size:13px;color:#94a3b8;line-height:1.5}
        .mg-step-n{min-width:20px;height:20px;border-radius:50%;background:#1e2d47;color:#facc15;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px}
        .mg-cd{font-size:12px;color:#f87171;margin:0;text-align:center}
        .mg-section-lbl{font-family:'Rajdhani',sans-serif;font-size:11px;color:#475569;letter-spacing:2px;text-transform:uppercase;margin:0}
        .mg-progress{width:100%;height:6px;background:#1e2d47;border-radius:4px;overflow:hidden}
        .mg-progress-bar{height:100%;background:linear-gradient(90deg,#facc15,#f59e0b);border-radius:4px;transition:width .3s}
        .mg-overlay{position:fixed;inset:0;background:rgba(0,0,0,.75);display:flex;align-items:center;justify-content:center;z-index:50;padding:16px}
        .mg-modal{background:#0d1322;border:1px solid #1a2540;border-radius:16px;padding:28px 24px;max-width:320px;width:100%;text-align:center;display:flex;flex-direction:column;gap:16px;color:#e2e8f0}
        .mg-modal h3{font-family:'Rajdhani',sans-serif;font-size:24px;color:#facc15;margin:0}
        .mg-modal p{font-size:14px;color:#94a3b8;margin:0}
        .mg-modal-btns{display:grid;grid-template-columns:1fr 1fr;gap:10px}
      `}</style>

      <div className="mg-page">

        {/* LEFT — grid */}
        <div className="mg-left">
          <div style={{textAlign:"center"}}>
            <h1 className="mg-title">💣 Mines</h1>
            <p className="mg-sub">Reveal diamonds · Avoid bombs · Cash out in time</p>
          </div>

          <div className="mg-grid">
            {Array.from({length:TOTAL},(_,i)=>{
              const isOpen = revealed.includes(i);
              const isMine = grid[i]==="mine";
              return (
                <button
                  key={i}
                  className={`mg-tile${isOpen?(isMine?" mine":" safe"):""}`}
                  disabled={isOpen||over}
                  onClick={()=>clickTile(i)}
                >{isOpen?(isMine?"💣":"💎"):""}</button>
              );
            })}
          </div>

          {!over && (
            <div style={{width:"100%"}}>
              <p className="mg-section-lbl" style={{marginBottom:6}}>Progress: {safeCount} / {TOTAL - MINES} safe tiles</p>
              <div className="mg-progress">
                <div className="mg-progress-bar" style={{width:`${(safeCount/(TOTAL-MINES))*100}%`}} />
              </div>
            </div>
          )}
        </div>

        {/* RIGHT — controls */}
        <div className="mg-right">
          <div className="mg-wallet">
            🪙 <strong>{coins}</strong> coins
            <span style={{color:"#1e2d47",margin:"0 8px"}}>|</span>
            Cost: <strong style={{color:"#facc15",marginLeft:4}}>25</strong>
          </div>

          <div className="mg-stats">
            <div className="mg-stat"><div className="mg-stat-lbl">Multiplier</div><div className="mg-stat-val">{mult.toFixed(2)}×</div></div>
            <div className="mg-stat"><div className="mg-stat-lbl">Potential Win</div><div className="mg-stat-val">{potWin}</div></div>
            <div className="mg-stat"><div className="mg-stat-lbl">Safe Tiles</div><div className="mg-stat-val">{safeCount}</div></div>
          </div>

          {msg && <div className={`mg-msg ${msg.t}`}>{msg.s}</div>}

          {!over && revealed.length > 0 && <button className="mg-btn mg-btn-cash" onClick={cashout}>💰 Cash Out</button>}
          {over && <button className="mg-btn mg-btn-play" onClick={play}>▶ Play (25 coins)</button>}
          {timeLeft > 0 && <p className="mg-cd">Next free play in {fmtTime(timeLeft)}</p>}

          <div className="mg-howto">
            <button className="mg-ht-toggle" onClick={()=>setShowHow(p=>!p)}>
              <span>ℹ How to play</span><span>{showHow?"▲":"▼"}</span>
            </button>
            {showHow && (
              <div className="mg-ht-body">
                {HOW_TO.map((s,i)=>(
                  <div key={i} className="mg-step">
                    <div className="mg-step-n">{i+1}</div><span>{s}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showPay && (
        <div className="mg-overlay" onClick={()=>setShowPay(false)}>
          <div className="mg-modal" onClick={e=>e.stopPropagation()}>
            <h3>💳 Pay to Play</h3>
            <p>Your free play is on cooldown.<br/>Spend <strong style={{color:"#facc15"}}>25 coins</strong> to play now?</p>
            <p style={{fontSize:13}}>Your balance: 🪙 <strong>{coins}</strong></p>
            {coins < COST
              ? <p style={{color:"#f87171",fontSize:13}}>Not enough coins!</p>
              : <div className="mg-modal-btns">
                  <button className="mg-btn mg-btn-play" onClick={()=>setShowPay(false)}>Cancel</button>
                  <button className="mg-btn mg-btn-cash" onClick={payPlay}>Confirm</button>
                </div>
            }
          </div>
        </div>
      )}
    </>
  );
}