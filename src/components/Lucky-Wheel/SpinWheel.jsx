// src/pages/SpinWheel/SpinWheel.jsx
import { useState, useRef, useEffect, useMemo } from "react";
import WheelSVG from "./Wheel-Helper/WheelSVG";
import SpinButton from "./Wheel-Helper/SpinButton";
import CountdownTimer from "./Wheel-Helper/CountdownTimer";
import PayModal from "./Wheel-Helper/PayModel";
import WinPopup from "./Wheel-Helper/WinPopup";
import Confetti from "./Wheel-Helper/Confetti";
import {
  SLICES,
  TOTAL,
  SLICE_DEG,
  SPIN_COST,
  COOLDOWN_SECONDS,
} from "./Wheel-Helper/Constent.js";
import BG_IMAGE from "../../assets/images/powerplay02/BG_IMG.png";
import { useAuth } from "../../context/AuthContext.jsx";
import axiosInstance from "../../utils/axiosInstance";

export default function SpinWheel() {
  const isLoggedIn = !!localStorage.getItem("user_token");
  const { user, wallet, updateWallet } = useAuth();
  const COOLDOWN_LS_KEY = "wheel_cooldown_ends_at";

  const walletCash = Number(wallet?.cash ?? 0);
  const walletBonus = Number(wallet?.bonus ?? 0);
  const coins = useMemo(() => walletCash + walletBonus, [walletCash, walletBonus]);

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const [popVisible, setPopVisible] = useState(false);
  const [apiStatus, setApiStatus] = useState(null);
  const [bulbOn, setBulbOn] = useState(true);
  const [confetti, setConfetti] = useState([]);
  const [cooldown, setCooldown] = useState(0);
  const [showPay, setShowPay] = useState(false);
  const [history, setHistory] = useState([]);
  const [totalWon, setTotalWon] = useState(0);
  const [spinCount, setSpinCount] = useState(0);

  const rotRef = useRef(0);

  const WHEEL_BOX = 400;
  const BTN_SIZE = Math.round(WHEEL_BOX * 0.24);

  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  }, []);

  const userId =
    user?._id || user?.id || storedUser?._id || storedUser?.id ||
    localStorage.getItem("user_id") || null;

  useEffect(() => {
    const t = setInterval(() => setBulbOn((b) => !b), spinning ? 110 : 550);
    return () => clearInterval(t);
  }, [spinning]);

  useEffect(() => {
    const endsAt = Number(localStorage.getItem(COOLDOWN_LS_KEY) || 0);
    const left = endsAt ? Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)) : 0;
    setCooldown(left);
    if (left <= 0) localStorage.removeItem(COOLDOWN_LS_KEY);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => {
      const endsAt = Number(localStorage.getItem(COOLDOWN_LS_KEY) || 0);
      const left = endsAt ? Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)) : 0;
      setCooldown(left);
      if (left <= 0) localStorage.removeItem(COOLDOWN_LS_KEY);
    }, 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  async function syncWalletToBackend(nextWallet) {
    const uid = user?._id || user?.id || storedUser?._id || storedUser?.id || localStorage.getItem("user_id");
    if (!uid) return false;
    const totalAmount = Number(nextWallet?.cash ?? 0) + Number(nextWallet?.bonus ?? 0);
    try {
      await axiosInstance.post("/user/user-wallet-update", { userId: uid, amount: totalAmount });
      return true;
    } catch (err) {
      console.log("❌ wallet sync failed:", err?.response?.data || err?.message);
      return false;
    }
  }

  function spawnConfetti() {
    const colors = ["#FF4081","#FFEB3B","#4CAF50","#2196F3","#FF9800","#E91E63","#9C27B0","#00BCD4","#FFD700"];
    setConfetti(
      Array.from({ length: 55 }, (_, i) => ({
        id: i, x: 5 + Math.random() * 90, color: colors[i % colors.length],
        w: 7 + Math.random() * 9, h: 4 + Math.random() * 6,
        delay: Math.random() * 0.8, duration: 2 + Math.random() * 1.5, rotate: Math.random() * 360,
      }))
    );
    setTimeout(() => setConfetti([]), 4000);
  }

  async function deductSpinCostFromWallet() {
    const cash = Number(wallet?.cash ?? 0);
    const bonus = Number(wallet?.bonus ?? 0);
    let remaining = SPIN_COST;
    const takeCash = Math.min(cash, remaining); remaining -= takeCash;
    const takeBonus = Math.min(bonus, remaining); remaining -= takeBonus;
    if (remaining > 0) { alert("Not enough balance"); return false; }
    const nextWallet = { ...wallet, cash: cash - takeCash, bonus: bonus - takeBonus };
    const success = await syncWalletToBackend(nextWallet);
    if (success) { updateWallet(nextWallet); return true; }
    else { alert("Wallet update failed. Try again."); return false; }
  }

  async function addWinningsToWallet(amount) {
    const nextWallet = { ...wallet, cash: Number(wallet?.cash ?? 0) + Number(amount || 0) };
    const success = await syncWalletToBackend(nextWallet);
    if (success) { updateWallet(nextWallet); return true; }
    else { alert("Wallet update failed. Try again."); return false; }
  }

  function doSpin(deductCoins = false) {
    setShowPay(false);
    setSpinning(true);
    setWinner(null);
    setPopVisible(false);
    setApiStatus(null);

    if (deductCoins) {
      deductSpinCostFromWallet().then((ok) => { if (!ok) { setSpinning(false); return; } });
    }

    setSpinCount((n) => n + 1);

    const extra = 7 + Math.floor(Math.random() * 4);
    const targetIdx = Math.floor(Math.random() * TOTAL);
    const offset = SLICE_DEG / 2 - Math.random() * SLICE_DEG * 0.7;
    const totalRot = extra * 360 + targetIdx * SLICE_DEG + offset;
    const startRot = rotRef.current;
    const dur = 4200 + Math.random() * 1400;
    const t0 = performance.now();
    const ease = (t) => 1 - Math.pow(1 - t, 4.2);

    async function frame(now) {
      const t = Math.min((now - t0) / dur, 1);
      const cur = startRot + totalRot * ease(t);
      rotRef.current = cur;
      setRotation(cur);

      if (t < 1) { requestAnimationFrame(frame); return; }

      rotRef.current = startRot + totalRot;
      setRotation(startRot + totalRot);

      const norm = (360 - ((startRot + totalRot) % 360) + 360) % 360;
      const idx = Math.floor(norm / SLICE_DEG) % TOTAL;
      const won = SLICES[idx];

      setWinner(won);
      setSpinning(false);
      setPopVisible(true);

      if (!won.isLuck) {
        spawnConfetti();
        await addWinningsToWallet(won.amount);
        setTotalWon((w) => w + Number(won.amount || 0));
      }

      setHistory((h) => [won, ...h].slice(0, 6));
      const endsAt = Date.now() + COOLDOWN_SECONDS * 1000;
      localStorage.setItem(COOLDOWN_LS_KEY, String(endsAt));
      setCooldown(COOLDOWN_SECONDS);
    }

    requestAnimationFrame(frame);
  }

  async function handleSpinClick() {
    if (!isLoggedIn) return alert("Please login to play");
    if (!userId) return alert("User ID missing. Please login again.");
    if (spinning) return;
    if (cooldown > 0) { setShowPay(true); return; }
    doSpin(false);
  }

  return (
    <div
      className="min-h-screen w-full overflow-hidden relative flex items-center justify-center"
      style={{
        backgroundImage: `url(${BG_IMAGE})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        fontFamily: "'Cinzel', serif",
      }}
    >
      {/* Deep layered overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse at 50% 40%, #1a0a2e 0%, #0a0010 55%, #000 100%)",
          opacity: 0.93,
        }}
      />

      {/* Gold art-deco corner ornaments */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {/* Top-left */}
        <svg className="absolute top-0 left-0" width="180" height="180" viewBox="0 0 180 180">
          <path d="M0,0 L140,0 L0,140 Z" fill="none" stroke="#c9972255" strokeWidth="1"/>
          <path d="M0,0 L90,0 L0,90 Z" fill="none" stroke="#c9972233" strokeWidth="1"/>
          <line x1="0" y1="30" x2="30" y2="0" stroke="#c99722" strokeWidth="0.8" opacity="0.4"/>
          <line x1="0" y1="60" x2="60" y2="0" stroke="#c99722" strokeWidth="0.8" opacity="0.3"/>
          <circle cx="0" cy="0" r="8" fill="none" stroke="#c99722" strokeWidth="1.5" opacity="0.5"/>
        </svg>
        {/* Top-right */}
        <svg className="absolute top-0 right-0" width="180" height="180" viewBox="0 0 180 180" style={{transform:"scaleX(-1)"}}>
          <path d="M0,0 L140,0 L0,140 Z" fill="none" stroke="#c9972255" strokeWidth="1"/>
          <path d="M0,0 L90,0 L0,90 Z" fill="none" stroke="#c9972233" strokeWidth="1"/>
          <circle cx="0" cy="0" r="8" fill="none" stroke="#c99722" strokeWidth="1.5" opacity="0.5"/>
        </svg>
        {/* Bottom-left */}
        <svg className="absolute bottom-0 left-0" width="180" height="180" viewBox="0 0 180 180" style={{transform:"scaleY(-1)"}}>
          <path d="M0,0 L140,0 L0,140 Z" fill="none" stroke="#c9972255" strokeWidth="1"/>
          <circle cx="0" cy="0" r="8" fill="none" stroke="#c99722" strokeWidth="1.5" opacity="0.5"/>
        </svg>
        {/* Bottom-right */}
        <svg className="absolute bottom-0 right-0" width="180" height="180" viewBox="0 0 180 180" style={{transform:"scale(-1,-1)"}}>
          <path d="M0,0 L140,0 L0,140 Z" fill="none" stroke="#c9972255" strokeWidth="1"/>
          <circle cx="0" cy="0" r="8" fill="none" stroke="#c99722" strokeWidth="1.5" opacity="0.5"/>
        </svg>

        {/* Horizontal gold line dividers */}
        <div style={{
          position:"absolute", top:"12%", left:"5%", right:"5%", height:"1px",
          background:"linear-gradient(90deg, transparent, #c9972266, #c99722aa, #c9972266, transparent)"
        }}/>
        <div style={{
          position:"absolute", bottom:"12%", left:"5%", right:"5%", height:"1px",
          background:"linear-gradient(90deg, transparent, #c9972266, #c99722aa, #c9972266, transparent)"
        }}/>
      </div>

      {/* Subtle radial spotlight behind wheel */}
      <div className="absolute pointer-events-none" style={{
        top:"50%", left:"50%", transform:"translate(-50%,-50%)",
        width:"600px", height:"600px", borderRadius:"50%",
        background:"radial-gradient(circle, #7c3aed18 0%, transparent 70%)",
      }}/>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@400;600;700;900&family=Cinzel+Decorative:wght@700&family=Nunito:wght@600;700;900&display=swap');

        @keyframes fadeSlideUp {
          from { opacity:0; transform:translateY(28px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes wheelGlow {
          0%,100% { filter: drop-shadow(0 0 20px #c9972255) drop-shadow(0 0 44px #7c3aed22); }
          50%     { filter: drop-shadow(0 0 36px #c99722aa) drop-shadow(0 0 70px #7c3aed44); }
        }
        @keyframes titleShimmer {
          0%,100% { text-shadow: 0 0 18px #c99722, 0 0 40px #c9972266, 0 2px 0 #3d2800; }
          50%     { text-shadow: 0 0 28px #ffd700, 0 0 60px #c99722aa, 0 2px 0 #3d2800; }
        }
        @keyframes pointerBounce {
          0%,100% { transform: translateX(-50%) translateY(0); }
          50%     { transform: translateX(-50%) translateY(4px); }
        }
        @keyframes statsFloat {
          0%,100% { transform: translateY(0); }
          50%     { transform: translateY(-3px); }
        }
        @keyframes historyPill {
          from { opacity:0; transform:scale(0.8) translateX(-8px); }
          to   { opacity:1; transform:scale(1) translateX(0); }
        }
        @keyframes orbFloat {
          0%,100% { transform: translateY(0) scale(1); opacity:0.18; }
          50%     { transform: translateY(-18px) scale(1.1); opacity:0.26; }
        }

        .wheel-wrap { animation: wheelGlow 2.5s ease-in-out infinite; }
        .title-shimmer { animation: titleShimmer 2.2s ease-in-out infinite; }
        .stats-float { animation: statsFloat 3.5s ease-in-out infinite; }
        .page-enter { animation: fadeSlideUp 0.7s ease both; }
        .pointer-bounce { animation: pointerBounce 1.2s ease-in-out infinite; }
        .orb { animation: orbFloat 5s ease-in-out infinite; }
        .history-pill { animation: historyPill 0.35s ease both; }

        .spin-btn-ring {
          transition: box-shadow 0.3s ease, transform 0.2s ease;
        }
        .spin-btn-ring:hover:not(:disabled) {
          transform: scale(1.04);
        }
      `}</style>

      <Confetti pieces={confetti} />

      {/* Floating ambient orbs */}
      <div className="absolute pointer-events-none inset-0 overflow-hidden">
        <div className="orb absolute" style={{width:280,height:280,borderRadius:"50%",background:"#7c3aed",top:"8%",left:"3%",filter:"blur(80px)"}}/>
        <div className="orb absolute" style={{width:200,height:200,borderRadius:"50%",background:"#c99722",bottom:"10%",right:"4%",filter:"blur(90px)",animationDelay:"2s"}}/>
        <div className="orb absolute" style={{width:160,height:160,borderRadius:"50%",background:"#1e3a8a",top:"55%",left:"1%",filter:"blur(70px)",animationDelay:"1s"}}/>
      </div>

      {/* MAIN CONTENT */}
      <div className="relative z-10 w-full max-w-2xl mx-auto px-4 py-10 flex flex-col items-center gap-6 page-enter">

        {/* ── HEADER ── */}
        <div className="text-center flex flex-col items-center gap-1">
          {/* Diamond row */}
          <div className="flex items-center gap-3 mb-1">
            <div style={{width:24,height:24,background:"#c99722",clipPath:"polygon(50% 0%,100% 50%,50% 100%,0% 50%)",opacity:0.7}}/>
            <div style={{width:14,height:14,background:"#c99722",clipPath:"polygon(50% 0%,100% 50%,50% 100%,0% 50%)",opacity:0.5}}/>
            <div style={{width:24,height:24,background:"#c99722",clipPath:"polygon(50% 0%,100% 50%,50% 100%,0% 50%)",opacity:0.7}}/>
          </div>

          <h1
            className="title-shimmer font-black tracking-widest uppercase"
            style={{
              fontFamily:"'Cinzel Decorative', serif",
              color:"#c99722",
              fontSize:"clamp(26px, 5vw, 44px)",
              letterSpacing:"0.12em",
            }}
          >
            Fortune Wheel
          </h1>
          <p style={{
            fontFamily:"'Cinzel', serif",
            color:"#c9972288",
            fontSize:"11px",
            letterSpacing:"0.5em",
            textTransform:"uppercase",
            marginTop:2,
          }}>
            Spin · Win · Repeat
          </p>

          {/* Gold rule */}
          <div style={{
            width:200,height:1,marginTop:10,
            background:"linear-gradient(90deg,transparent,#c99722,transparent)"
          }}/>
        </div>

        {/* ── STATS ROW ── */}
        <div className="stats-float flex gap-4 flex-wrap justify-center">
          {[
            { label:"Balance", value:`₹ ${coins.toLocaleString()}`, icon:"◈" },
            { label:"Spins",   value:spinCount,                      icon:"↻" },
            { label:"Won",     value:`₹ ${totalWon.toLocaleString()}`, icon:"★" },
          ].map(({ label, value, icon }) => (
            <div
              key={label}
              style={{
                background:"rgba(201,151,34,0.07)",
                border:"1px solid rgba(201,151,34,0.25)",
                borderRadius:12,
                padding:"10px 20px",
                textAlign:"center",
                minWidth:90,
                backdropFilter:"blur(8px)",
              }}
            >
              <div style={{ color:"#c99722", fontSize:16, marginBottom:2 }}>{icon}</div>
              <div style={{ color:"#fff", fontFamily:"'Cinzel',serif", fontSize:15, fontWeight:700 }}>{value}</div>
              <div style={{ color:"#c9972288", fontFamily:"'Cinzel',serif", fontSize:9, letterSpacing:"0.2em", textTransform:"uppercase" }}>{label}</div>
            </div>
          ))}
        </div>

        {/* ── WHEEL AREA ── */}
        <div style={{ position:"relative", display:"flex", alignItems:"center", justifyContent:"center" }}>

          {/* Outer decorative ring */}
          <div style={{
            position:"absolute",
            width: WHEEL_BOX + 48,
            height: WHEEL_BOX + 48,
            borderRadius:"50%",
            border:"1px solid rgba(201,151,34,0.18)",
            pointerEvents:"none",
          }}/>
          <div style={{
            position:"absolute",
            width: WHEEL_BOX + 28,
            height: WHEEL_BOX + 28,
            borderRadius:"50%",
            border:"1px dashed rgba(201,151,34,0.12)",
            pointerEvents:"none",
          }}/>

          <div
            className="relative flex items-center justify-center wheel-wrap"
            style={{ width: WHEEL_BOX, height: WHEEL_BOX }}
          >
            {/* Pointer */}
            <div
              className="pointer-bounce absolute z-20 pointer-events-none"
              style={{
                top: -14,
                left: "45%",
                transform: "translateX(-50%)",
                filter: "drop-shadow(0 4px 14px #c9972299)",
              }}
            >
              <svg width="36" height="48" viewBox="0 0 44 56">
                <defs>
                  <linearGradient id="ptrGold" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ffd700"/>
                    <stop offset="100%" stopColor="#a06800"/>
                  </linearGradient>
                </defs>
                <path
                  d="M22 54 L2 6 Q22 -4 42 6 Z"
                  fill="url(#ptrGold)"
                  stroke="#fff8"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
                <ellipse cx="22" cy="9" rx="9" ry="5" fill="#ffd700" opacity="0.35"/>
              </svg>
            </div>

            <WheelSVG rotation={rotation} bulbOn={bulbOn} size={WHEEL_BOX} />

            {/* Spin button */}
            <div
              className="absolute z-30"
              style={{ top:"45%", left:"45%", transform:"translate(-50%,-50%)" }}
            >
              <SpinButton spinning={spinning} onClick={handleSpinClick} size={BTN_SIZE} />
            </div>
          </div>
        </div>

        {/* ── COOLDOWN TIMER ── */}
        {cooldown > 0 && (
          <div
            style={{
              background:"rgba(201,151,34,0.07)",
              border:"1px solid rgba(201,151,34,0.3)",
              borderRadius:16,
              padding:"14px 32px",
              backdropFilter:"blur(10px)",
              display:"flex",
              alignItems:"center",
              gap:12,
            }}
          >
            <span style={{ color:"#c99722", fontSize:18 }}>⏳</span>
            <CountdownTimer secondsLeft={cooldown} />
            <span style={{
              color:"#c9972288",
              fontFamily:"'Cinzel',serif",
              fontSize:11,
              letterSpacing:"0.2em",
            }}>
              NEXT FREE SPIN
            </span>
          </div>
        )}

        {/* ── SPIN HISTORY ── */}
        {history.length > 0 && (
          <div style={{ textAlign:"center", width:"100%" }}>
            <p style={{
              color:"#c9972266",
              fontFamily:"'Cinzel',serif",
              fontSize:10,
              letterSpacing:"0.4em",
              textTransform:"uppercase",
              marginBottom:10,
            }}>
              Recent Spins
            </p>
            <div style={{ display:"flex", gap:8, flexWrap:"wrap", justifyContent:"center" }}>
              {history.map((h, i) => (
                <span
                  key={i}
                  className="history-pill"
                  style={{
                    animationDelay: `${i * 0.06}s`,
                    background: h.isLuck
                      ? "rgba(255,255,255,0.05)"
                      : "rgba(201,151,34,0.12)",
                    border: `1px solid ${h.isLuck ? "rgba(255,255,255,0.1)" : "rgba(201,151,34,0.35)"}`,
                    borderRadius: 20,
                    padding:"5px 14px",
                    fontFamily:"'Cinzel',serif",
                    fontSize:12,
                    color: h.isLuck ? "#ffffff55" : "#c99722",
                  }}
                >
                  {h.isLuck ? "No luck" : `+₹${h.amount}`}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ── BOTTOM GOLD RULE ── */}
        <div style={{ display:"flex", alignItems:"center", gap:12, opacity:0.4 }}>
          <div style={{flex:1, height:1, background:"linear-gradient(90deg,transparent,#c99722)"}}/>
          <div style={{width:8,height:8,background:"#c99722",clipPath:"polygon(50% 0%,100% 50%,50% 100%,0% 50%)"}}/>
          <div style={{flex:1, height:1, background:"linear-gradient(90deg,#c99722,transparent)"}}/>
        </div>

      </div>

      {/* ── MODALS ── */}
      {showPay && (
        <PayModal
          coins={coins}
          cost={SPIN_COST}
          title="Pay to Spin!"
          subtitle="Spin early by paying coins"
          onPay={async () => {
            const ok = await deductSpinCostFromWallet();
            if (!ok) return;
            doSpin(false);
          }}
          onClose={() => setShowPay(false)}
        />
      )}

      {popVisible && winner && (
        <WinPopup winner={winner} apiStatus={apiStatus} onClose={() => setPopVisible(false)} />
      )}
    </div>
  );
}