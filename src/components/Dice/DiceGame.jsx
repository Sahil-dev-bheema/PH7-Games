import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";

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
      width: 110, height: 110, borderRadius: 20,
      background: rolling ? "#1e2d47" : value ? (isWin ? "#15803d" : "#1e2d47") : "#131e33",
      border: `2px solid ${rolling ? "#263550" : value ? (isWin ? "#16a34a" : "#263550") : "#1e2d47"}`,
      position: "relative", transition: "background .3s, border .3s",
      animation: rolling ? "spin .4s linear infinite" : "none",
    }}>
      {dots.map(([x, y], i) => (
        <div key={i} style={{
          position: "absolute", width: 16, height: 16, borderRadius: "50%",
          background: isWin ? "#4ade80" : "#facc15",
          left: `${x}%`, top: `${y}%`,
          transform: "translate(-50%,-50%)",
          transition: "background .3s",
        }} />
      ))}
      {!value && !rolling && (
        <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center",
          fontFamily:"'Rajdhani',sans-serif", fontSize:32, color:"#334155", fontWeight:700 }}>?</div>
      )}
    </div>
  );
}

export default function DiceGame() {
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
        @keyframes spin{0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}}
        @keyframes pop{0%{transform:scale(.8);opacity:0}100%{transform:scale(1);opacity:1}}
        .dg-root{width:fit-content;background:#0a0e1a;border-radius:14px;padding:20px 20px;display:flex;flex-direction:column;align-items:center;gap:12px;color:#e2e8f0;font-family:'DM Sans',sans-serif}
        .dg-title{font-family:'Rajdhani',sans-serif;font-size:26px;font-weight:700;letter-spacing:3px;color:#facc15;text-transform:uppercase;margin:0}
        .dg-sub{font-size:11px;color:#64748b;margin:0}
        .dg-wallet{display:flex;align-items:center;gap:6px;background:#151c2e;border:1px solid #1e2d47;border-radius:8px;padding:5px 14px;font-size:12px;font-weight:500}
        .dg-dice-wrap{display:flex;flex-direction:column;align-items:center;gap:8px}
        .dg-result-badge{font-family:'Rajdhani',sans-serif;font-size:28px;font-weight:700;animation:pop .25s ease}
        .dg-stats{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;width:100%}
        .dg-stat{background:#151c2e;border:1px solid #1e2d47;border-radius:8px;padding:7px 10px;text-align:center}
        .dg-stat-label{font-size:10px;color:#64748b;text-transform:uppercase;letter-spacing:1px}
        .dg-stat-val{font-family:'Rajdhani',sans-serif;font-size:20px;font-weight:700;color:#facc15}
        .dg-btn{width:100%;padding:10px 0;border-radius:10px;border:none;cursor:pointer;font-family:'Rajdhani',sans-serif;font-size:16px;font-weight:700;letter-spacing:1px;color:#fff;background:linear-gradient(135deg,#d97706,#b45309);transition:opacity .15s,transform .1s}
        .dg-btn:hover:not(:disabled){opacity:.9}
        .dg-btn:active:not(:disabled){transform:scale(.97)}
        .dg-btn:disabled{opacity:.4;cursor:default}
        .dg-btn-roll{background:linear-gradient(135deg,#d97706,#b45309)}
        .dg-msg{width:100%;text-align:center;font-family:'Rajdhani',sans-serif;font-size:15px;font-weight:700;padding:7px 14px;border-radius:8px;animation:pop .2s ease}
        .dg-msg.win{background:#14532d;color:#4ade80}
        .dg-msg.lose{background:#450a0a;color:#f87171}
        .dg-howto{width:100%;background:#0f172a;border:1px solid #1e2d47;border-radius:10px;overflow:hidden}
        .dg-ht-toggle{width:100%;background:none;border:none;color:#94a3b8;font-size:12px;padding:7px 12px;cursor:pointer;display:flex;justify-content:space-between;font-family:'DM Sans',sans-serif}
        .dg-ht-toggle:hover{color:#e2e8f0}
        .dg-ht-body{padding:4px 12px 10px;display:flex;flex-direction:column;gap:6px}
        .dg-step{display:flex;gap:8px;align-items:flex-start;font-size:11px;color:#94a3b8;line-height:1.4}
        .dg-step-n{min-width:18px;height:18px;border-radius:50%;background:#1e2d47;color:#facc15;font-size:10px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:1px}
        .dg-odds{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
        .dg-pip{width:36px;height:36px;border-radius:8px;display:flex;align-items:center;justify-content:center;font-family:'Rajdhani',sans-serif;font-size:16px;font-weight:700;border:1px solid #1e2d47}
        .dg-pip.win-pip{background:#14532d;color:#4ade80;border-color:#16a34a}
        .dg-pip.lose-pip{background:#1e2d47;color:#64748b}
      `}</style>

      <div className="dg-root">
        <h1 className="dg-title">🎲 Dice Roll</h1>
        <p className="dg-sub">Roll 5 or 6 to win 2× your bet</p>

        <div className="dg-wallet">
          🪙 <strong>{cash}</strong> balance
          <span style={{color:"#1e2d47",margin:"0 6px"}}>|</span>
          Bet: <strong style={{color:"#facc15",marginLeft:4}}>₹{BET}</strong>
        </div>

        {/* Dice */}
        <div className="dg-dice-wrap">
          <DiceFace value={dice} rolling={rolling} />
          {dice && !rolling && (
            <div className="dg-result-badge" style={{color: dice>=5?"#4ade80":"#f87171"}}>
              {dice >= 5 ? "WIN" : "MISS"}
            </div>
          )}
        </div>

        {/* Odds visual */}
        <div className="dg-odds">
          {[1,2,3,4,5,6].map(n => (
            <div key={n} className={`dg-pip ${n>=5?"win-pip":"lose-pip"} ${dice===n?"current":""}`}
              style={dice===n?{transform:"scale(1.2)",boxShadow:`0 0 0 2px ${n>=5?"#16a34a":"#ef4444"}`}:{}}
            >{n}</div>
          ))}
        </div>

        {/* Stats */}
        <div className="dg-stats">
          <div className="dg-stat"><div className="dg-stat-label">Bet</div><div className="dg-stat-val">₹{BET}</div></div>
          <div className="dg-stat"><div className="dg-stat-label">Win Odds</div><div className="dg-stat-val">2/6</div></div>
          <div className="dg-stat"><div className="dg-stat-label">Payout</div><div className="dg-stat-val">₹{BET*2}</div></div>
        </div>

        {msg && <div className={`dg-msg ${msg.t}`}>{msg.s}</div>}

        <button className="dg-btn dg-btn-roll" disabled={rolling || cash < BET} onClick={roll}>
          {rolling ? "🎲 Rolling..." : `🎲 Roll Dice · ₹${BET}`}
        </button>

        {cash < BET && <p style={{fontSize:11,color:"#f87171",margin:0}}>Insufficient balance to play</p>}

        {/* How to play */}
        <div className="dg-howto">
          <button className="dg-ht-toggle" onClick={() => setShowHow(p=>!p)}>
            <span>ℹ How to play</span><span>{showHow?"▲":"▼"}</span>
          </button>
          {showHow && (
            <div className="dg-ht-body">
              {["Click Roll Dice — ₹10 is deducted from your balance.",
                "The dice rolls a random number from 1 to 6.",
                "Roll a 5 or 6 to win ₹20 (2× your bet).",
                "Roll 1–4 and you lose your ₹10 bet.",
                "Win odds: 2 in 6 (~33%). Play responsibly!"
              ].map((s,i)=>(
                <div key={i} className="dg-step">
                  <div className="dg-step-n">{i+1}</div><span>{s}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}