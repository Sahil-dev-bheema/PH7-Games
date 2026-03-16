import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../utils/axiosInstance";

const BET = 10;
const DICE_DOTS = {
  1: [[50,50]],
  2: [[25,25],[75,75]],
  3: [[25,25],[50,50],[75,75]],
  4: [[25,25],[75,25],[25,75],[75,75]],
  5: [[25,25],[75,25],[50,50],[25,75],[75,75]],
  6: [[25,25],[75,25],[25,50],[75,50],[25,75],[75,75]],
};

function DiceFace({ value, rolling }) {
  const dots = value ? DICE_DOTS[value] : [];
  const isWin = value >= 5;
  return (
    <div style={{
      width: 130, height: 130, borderRadius: 24,
      background: rolling ? "#1e2d47" : value ? (isWin ? "#15803d" : "#1a2540") : "#131e33",
      border: `2px solid ${rolling ? "#263550" : value ? (isWin ? "#16a34a" : "#263550") : "#1e2d47"}`,
      position: "relative", transition: "background .3s, border .3s",
      animation: rolling ? "dg-spin .4s linear infinite" : "none",
      flexShrink: 0,
    }}>
      {dots.map(([x, y], i) => (
        <div key={i} style={{
          position: "absolute", width: 18, height: 18, borderRadius: "50%",
          background: isWin ? "#4ade80" : "#facc15",
          left: `${x}%`, top: `${y}%`,
          transform: "translate(-50%,-50%)",
          transition: "background .3s",
        }} />
      ))}
      {!value && !rolling && (
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center",
          fontFamily:"'Rajdhani',sans-serif", fontSize:40, color:"#334155", fontWeight:700 }}>?</div>
      )}
    </div>
  );
}

export default function DicePage() {
  const { wallet, updateWallet } = useAuth();
  const cash = Number(wallet?.cash ?? 0);

  const [dice, setDice]       = useState(null);
  const [rolling, setRolling] = useState(false);
  const [msg, setMsg]         = useState(null);
  const [showHow, setShowHow] = useState(false);

  const sync = async (w) => {
    const uid = localStorage.getItem("user_id");
    if (!uid) return;
    try { await axiosInstance.post("/user/user-wallet-update", { userId: uid, amount: Number(w?.cash??0)+Number(w?.bonus??0) }); }
    catch (e) { console.error(e); }
  };

  const roll = async () => {
    if (rolling) return;
    if (!localStorage.getItem("user_token")) { toast.error("Login to play"); return; }
    if (cash < BET) { toast.error("Not enough balance"); return; }
    const afterBet = { ...wallet, cash: cash - BET };
    await sync(afterBet); updateWallet(afterBet);
    setRolling(true); setMsg(null); setDice(null);
    setTimeout(async () => {
      const result = Math.floor(Math.random() * 6) + 1;
      setDice(result);
      if (result >= 5) {
        const win = BET * 2;
        const afterWin = { ...afterBet, cash: afterBet.cash + win };
        await sync(afterWin); updateWallet(afterWin);
        setMsg({ t: "win", s: `🎉 You rolled ${result}! +₹${win}` });
      } else {
        setMsg({ t: "lose", s: `😞 You rolled ${result}. Better luck next time!` });
      }
      setRolling(false);
    }, 1500);
  };

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@700&family=DM+Sans:wght@400;500&display=swap" rel="stylesheet" />
      <style>{`
        @keyframes dg-spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
        @keyframes dg-pop{0%{transform:scale(.85);opacity:0}100%{transform:scale(1);opacity:1}}
        @keyframes dg-fadein{0%{opacity:0;transform:translateY(8px)}100%{opacity:1;transform:translateY(0)}}
        .dg-page{
          min-height:100vh;
          background:radial-gradient(ellipse at 50% -10%,#131b35 0%,#07090f 65%);
          display:grid;
          grid-template-columns:1fr 1fr;
          align-items:center;
          gap:0;
          font-family:'DM Sans',sans-serif;
          color:#e2e8f0;
          padding:40px;
          box-sizing:border-box;
        }
        @media(max-width:720px){
          .dg-page{grid-template-columns:1fr;padding:24px 16px;align-items:flex-start}
          .dg-right{border-left:none!important;border-top:1px solid #1a2540;padding-left:0!important;padding-top:32px!important}
        }
        .dg-left{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:28px;padding-right:40px}
        .dg-right{display:flex;flex-direction:column;gap:20px;padding-left:40px;border-left:1px solid #1a2540}
        .dg-title{font-family:'Rajdhani',sans-serif;font-size:48px;font-weight:700;letter-spacing:4px;color:#facc15;text-transform:uppercase;margin:0;line-height:1}
        .dg-sub{font-size:14px;color:#64748b;margin:0}
        .dg-wallet{display:flex;align-items:center;gap:8px;background:#111827;border:1px solid #1e2d47;border-radius:10px;padding:8px 18px;font-size:14px}
        .dg-dice-wrap{display:flex;flex-direction:column;align-items:center;gap:12px}
        .dg-result{font-family:'Rajdhani',sans-serif;font-size:36px;font-weight:700;letter-spacing:2px;animation:dg-pop .25s ease;min-height:44px;display:flex;align-items:center}
        .dg-odds{display:flex;gap:8px;justify-content:center}
        .dg-pip{width:44px;height:44px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-family:'Rajdhani',sans-serif;font-size:18px;font-weight:700;border:1px solid #1e2d47;transition:transform .2s,box-shadow .2s}
        .dg-pip.w{background:#14532d;color:#4ade80;border-color:#16a34a}
        .dg-pip.l{background:#1e2d47;color:#475569}
        .dg-pip.active{transform:scale(1.25)}
        .dg-pip.active.w{box-shadow:0 0 0 2px #16a34a}
        .dg-pip.active.l{box-shadow:0 0 0 2px #ef4444}
        .dg-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
        .dg-stat{background:#111827;border:1px solid #1a2540;border-radius:10px;padding:10px 12px;text-align:center}
        .dg-stat-lbl{font-size:10px;color:#475569;text-transform:uppercase;letter-spacing:1px}
        .dg-stat-val{font-family:'Rajdhani',sans-serif;font-size:22px;font-weight:700;color:#facc15}
        .dg-btn{width:100%;padding:15px 0;border-radius:12px;border:none;cursor:pointer;font-family:'Rajdhani',sans-serif;font-size:20px;font-weight:700;letter-spacing:1px;color:#fff;background:linear-gradient(135deg,#d97706,#b45309);transition:opacity .15s,transform .1s}
        .dg-btn:hover:not(:disabled){opacity:.9}
        .dg-btn:active:not(:disabled){transform:scale(.97)}
        .dg-btn:disabled{opacity:.35;cursor:default}
        .dg-msg{text-align:center;font-family:'Rajdhani',sans-serif;font-size:16px;font-weight:700;padding:10px 16px;border-radius:10px;animation:dg-fadein .2s ease}
        .dg-msg.win{background:#14532d;color:#4ade80}
        .dg-msg.lose{background:#450a0a;color:#f87171}
        .dg-howto{background:#0a0f1e;border:1px solid #1a2540;border-radius:12px;overflow:hidden}
        .dg-ht-btn{width:100%;background:none;border:none;color:#64748b;font-size:13px;padding:10px 14px;cursor:pointer;display:flex;justify-content:space-between;font-family:'DM Sans',sans-serif}
        .dg-ht-btn:hover{color:#e2e8f0}
        .dg-ht-body{padding:4px 14px 12px;display:flex;flex-direction:column;gap:8px}
        .dg-step{display:flex;gap:10px;align-items:flex-start;font-size:13px;color:#94a3b8;line-height:1.5}
        .dg-step-n{min-width:20px;height:20px;border-radius:50%;background:#1e2d47;color:#facc15;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px}
        .dg-section-title{font-family:'Rajdhani',sans-serif;font-size:13px;color:#475569;letter-spacing:2px;text-transform:uppercase;margin:0}
      `}</style>

      <div className="dg-page">

        {/* LEFT — dice + visual */}
        <div className="dg-left">
          <div style={{textAlign:"center"}}>
            <h1 className="dg-title">🎲 Dice Roll</h1>
            <p className="dg-sub">Roll 5 or 6 to win 2× your bet</p>
          </div>

          <div className="dg-dice-wrap">
            <DiceFace value={dice} rolling={rolling} />
            <div className="dg-result" style={{color: !dice ? "#334155" : dice>=5 ? "#4ade80" : "#f87171"}}>
              {rolling ? "Rolling…" : dice ? (dice>=5 ? "★ WIN" : "✕ MISS") : "Ready"}
            </div>
          </div>

          <div className="dg-odds">
            {[1,2,3,4,5,6].map(n => (
              <div key={n} className={`dg-pip ${n>=5?"w":"l"} ${dice===n?"active":""}`}>{n}</div>
            ))}
          </div>

          <p className="dg-section-title">Winning numbers</p>
        </div>

        {/* RIGHT — controls */}
        <div className="dg-right">
          <div className="dg-wallet">
            🪙 <strong>{cash}</strong> balance
            <span style={{color:"#1e2d47",margin:"0 8px"}}>|</span>
            Bet: <strong style={{color:"#facc15",marginLeft:4}}>₹{BET}</strong>
          </div>

          <div className="dg-stats">
            <div className="dg-stat"><div className="dg-stat-lbl">Bet</div><div className="dg-stat-val">₹{BET}</div></div>
            <div className="dg-stat"><div className="dg-stat-lbl">Win Odds</div><div className="dg-stat-val">2/6</div></div>
            <div className="dg-stat"><div className="dg-stat-lbl">Payout</div><div className="dg-stat-val">₹{BET*2}</div></div>
          </div>

          {msg && <div className={`dg-msg ${msg.t}`}>{msg.s}</div>}

          <button className="dg-btn" disabled={rolling || cash < BET} onClick={roll}>
            {rolling ? "🎲 Rolling..." : `🎲 Roll Dice · ₹${BET}`}
          </button>

          {cash < BET && <p style={{fontSize:12,color:"#f87171",margin:0,textAlign:"center"}}>Insufficient balance to play</p>}

          <div className="dg-howto">
            <button className="dg-ht-btn" onClick={()=>setShowHow(p=>!p)}>
              <span>ℹ How to play</span><span>{showHow?"▲":"▼"}</span>
            </button>
            {showHow && (
              <div className="dg-ht-body">
                {[
                  "Click Roll Dice — ₹10 is deducted from your balance.",
                  "The dice rolls a random number from 1 to 6.",
                  "Roll a 5 or 6 to win ₹20 (2× your bet).",
                  "Roll 1–4 and you lose your ₹10 bet.",
                  "Win odds: 2 in 6 (~33%). Play responsibly!",
                ].map((s,i)=>(
                  <div key={i} className="dg-step">
                    <div className="dg-step-n">{i+1}</div><span>{s}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </>
  );
}