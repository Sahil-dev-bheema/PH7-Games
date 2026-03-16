import { useEffect, useState, useCallback } from "react";
import MinesPayModal from "./MinesPayModal";
import { useAuth } from "../../context/AuthContext";
import axiosInstance from "../../utils/axiosInstance";

const GRID_SIZE = 5;
const TOTAL_TILES = GRID_SIZE * GRID_SIZE;
const MINES_COUNT = 5;
const DAY_MS = 24 * 60 * 60 * 1000;
const LS_KEY = "mines_last_played_at";
const PLAY_COST = 25;

/* ── tiny helpers ── */
const fmt = (n) => Number(n.toFixed(2));
const fmtTime = (ms) => {
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  return `${h}h ${m}m ${s}s`;
};

/* ── styles (scoped inline objects) ── */
const S = {
  root: {
    width: "fit-content",
    background: "#0a0e1a",
    borderRadius: 14,
    padding: "16px 16px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: 10,
    color: "#e2e8f0",
    fontFamily: "'DM Sans', sans-serif",
  },
  title: {
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: 22,
    fontWeight: 700,
    letterSpacing: 2,
    color: "#facc15",
    textTransform: "uppercase",
  },
  sub: { fontSize: 11, color: "#94a3b8" },
  wallet: {
    display: "flex",
    alignItems: "center",
    gap: 6,
    background: "#151c2e",
    border: "1px solid #1e2d47",
    borderRadius: 8,
    padding: "5px 12px",
    fontSize: 12,
    fontWeight: 500,
  },
  grid: {
    display: "grid",
    gridTemplateColumns: `repeat(${GRID_SIZE}, 52px)`,
    gap: 6,
  },
  infoRow: { display: "flex", gap: 8, width: "100%" },
  infoCard: {
    flex: 1,
    background: "#151c2e",
    border: "1px solid #1e2d47",
    borderRadius: 8,
    padding: "6px 10px",
    textAlign: "center",
  },
  infoLabel: {
    fontSize: 10,
    color: "#64748b",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  infoVal: {
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: 20,
    fontWeight: 700,
    color: "#facc15",
    marginTop: 1,
  },
  btn: (color) => ({
    width: "100%",
    padding: "9px 0",
    borderRadius: 10,
    border: "none",
    cursor: "pointer",
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: 15,
    fontWeight: 700,
    letterSpacing: 1,
    background: color === "green"
      ? "linear-gradient(135deg,#16a34a,#15803d)"
      : "linear-gradient(135deg,#7c3aed,#4f46e5)",
    color: "#fff",
  }),
  msg: (type) => ({
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: 14,
    fontWeight: 700,
    letterSpacing: 1,
    padding: "6px 16px",
    borderRadius: 8,
    textAlign: "center",
    background: type === "win" ? "#14532d" : "#450a0a",
    color: type === "win" ? "#4ade80" : "#f87171",
  }),
  howto: {
    width: "100%",
    background: "#0f172a",
    border: "1px solid #1e2d47",
    borderRadius: 10,
    overflow: "hidden",
  },
  howtoToggle: {
    width: "100%",
    background: "none",
    border: "none",
    color: "#94a3b8",
    fontSize: 12,
    padding: "7px 12px",
    cursor: "pointer",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    fontFamily: "'DM Sans', sans-serif",
  },
  howtoBody: { padding: "0 12px 10px", display: "flex", flexDirection: "column", gap: 6 },
  step: { display: "flex", gap: 8, alignItems: "flex-start", fontSize: 11, color: "#94a3b8", lineHeight: 1.4 },
  stepNum: {
    minWidth: 18,
    height: 18,
    borderRadius: "50%",
    background: "#1e2d47",
    color: "#facc15",
    fontSize: 10,
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  cooldown: { fontSize: 11, color: "#f87171" },
};

function Tile({ index, grid, revealed, gameOver, onClick }) {
  const isOpen = revealed.includes(index);
  const isMine = grid[index] === "mine";

  const base = {
    width: 52,
    height: 52,
    borderRadius: 12,
    border: "none",
    cursor: isOpen || gameOver ? "default" : "pointer",
    fontSize: 22,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontWeight: 700,
    transition: "transform .12s, background .15s",
    background: isOpen
      ? isMine ? "#991b1b" : "#15803d"
      : "#1e2d47",
    color: isOpen ? "#fff" : "#64748b",
  };

  return (
    <button
      style={base}
      disabled={isOpen || gameOver}
      onClick={() => onClick(index)}
      onMouseEnter={(e) => { if (!isOpen && !gameOver) e.currentTarget.style.background = "#263550"; }}
      onMouseLeave={(e) => { if (!isOpen && !gameOver) e.currentTarget.style.background = "#1e2d47"; }}
    >
      {isOpen ? (isMine ? "💣" : "💎") : ""}
    </button>
  );
}

const HOW_TO_STEPS = [
  "Click Play — costs 25 coins (free once per day).",
  "Click tiles on the 5×5 grid. 💎 = safe, 💣 = game over.",
  "Each safe tile adds +0.3× to your multiplier.",
  "Hit Cash Out anytime to collect 25 × multiplier coins.",
  "Hit a mine and you lose — no payout. 5 mines hidden in 25 tiles.",
];

export default function MinesGame() {
  const { user, wallet, updateWallet } = useAuth();

  const walletCash = Number(wallet?.cash ?? 0);
  const walletBonus = Number(wallet?.bonus ?? 0);
  const coins = walletCash + walletBonus;
  const userId = user?._id || user?.id;

  const [grid, setGrid] = useState([]);
  const [revealed, setRevealed] = useState([]);
  const [multiplier, setMultiplier] = useState(1);
  const [gameOver, setGameOver] = useState(true);
  const [showPay, setShowPay] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [msg, setMsg] = useState(null); // { text, type }
  const [showHowTo, setShowHowTo] = useState(false);

  const canPlayFree = timeLeft <= 0;

  /* ── cooldown init ── */
  useEffect(() => {
    const last = Number(localStorage.getItem(LS_KEY) || 0);
    setTimeLeft(last ? Math.max(0, DAY_MS - (Date.now() - last)) : 0);
  }, []);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setInterval(() => {
      const last = Number(localStorage.getItem(LS_KEY) || 0);
      setTimeLeft(last ? Math.max(0, DAY_MS - (Date.now() - last)) : 0);
    }, 1000);
    return () => clearInterval(t);
  }, [timeLeft]);

  /* ── wallet helpers ── */
  const syncWallet = useCallback(async (next) => {
    if (!userId) return false;
    try {
      await axiosInstance.post("/user/user-wallet-update", {
        userId,
        amount: Number(next?.cash ?? 0) + Number(next?.bonus ?? 0),
      });
      return true;
    } catch { return false; }
  }, [userId]);

  const deduct = useCallback(async (cost) => {
    let rem = cost;
    const takeCash = Math.min(walletCash, rem); rem -= takeCash;
    const takeBonus = Math.min(walletBonus, rem); rem -= takeBonus;
    if (rem > 0) return false;
    const next = { ...wallet, cash: walletCash - takeCash, bonus: walletBonus - takeBonus };
    if (!await syncWallet(next)) return false;
    updateWallet(next); return true;
  }, [wallet, walletCash, walletBonus, syncWallet, updateWallet]);

  const addWin = useCallback(async (amount) => {
    const next = { ...wallet, cash: walletCash + amount };
    if (!await syncWallet(next)) return false;
    updateWallet(next); return true;
  }, [wallet, walletCash, syncWallet, updateWallet]);

  /* ── game logic ── */
  function createBoard() {
    const mines = new Set();
    while (mines.size < MINES_COUNT) mines.add(Math.floor(Math.random() * TOTAL_TILES));
    const g = Array(TOTAL_TILES).fill("safe");
    mines.forEach((m) => (g[m] = "mine"));
    setGrid(g); setRevealed([]); setMultiplier(1); setGameOver(false); setMsg(null);
  }

  const handlePlay = () => {
    if (!canPlayFree) { setShowPay(true); return; }
    localStorage.setItem(LS_KEY, Date.now());
    setTimeLeft(DAY_MS);
    createBoard();
  };

  const handlePayPlay = async () => {
    if (!await deduct(PLAY_COST)) return;
    setShowPay(false);
    localStorage.setItem(LS_KEY, Date.now());
    setTimeLeft(DAY_MS);
    createBoard();
  };

  const handleTileClick = async (index) => {
    if (revealed.includes(index) || gameOver) return;
    const newRevealed = [...revealed, index];
    setRevealed(newRevealed);
    if (grid[index] === "mine") {
      setGameOver(true);
      setMsg({ text: "💥 Boom! You hit a mine.", type: "lose" });
      return;
    }
    const newMult = fmt(multiplier + 0.3);
    setMultiplier(newMult);
  };

  const handleCashout = async () => {
    if (gameOver || revealed.length === 0) return;
    const win = Math.floor(PLAY_COST * multiplier);
    await addWin(win);
    setGameOver(true);
    setMsg({ text: `💰 Cashed out! +${win} coins`, type: "win" });
  };

  return (
    <>
      {/* Google Fonts */}
      <link href="https://fonts.googleapis.com/css2?family=Rajdhani:wght@600;700&family=DM+Sans:wght@400;500&display=swap" rel="stylesheet" />

      <div style={S.root}>
        <h1 style={S.title}>💣 Mines</h1>
        <p style={S.sub}>Reveal diamonds. Avoid bombs. Cash out in time.</p>

        {/* Wallet */}
        <div style={S.wallet}>
          🪙 <span>{coins}</span> coins
          <span style={{ color: "#334155", margin: "0 4px" }}>|</span>
          Cost: <b style={{ color: "#facc15", marginLeft: 4 }}>25</b>
        </div>

        {/* Grid */}
        <div style={S.grid}>
          {Array.from({ length: TOTAL_TILES }).map((_, i) => (
            <Tile key={i} index={i} grid={grid} revealed={revealed} gameOver={gameOver} onClick={handleTileClick} />
          ))}
        </div>

        {/* Stats */}
        <div style={S.infoRow}>
          <div style={S.infoCard}>
            <div style={S.infoLabel}>Multiplier</div>
            <div style={S.infoVal}>{multiplier.toFixed(2)}×</div>
          </div>
          <div style={S.infoCard}>
            <div style={S.infoLabel}>Potential Win</div>
            <div style={S.infoVal}>{Math.floor(PLAY_COST * multiplier)}</div>
          </div>
        </div>

        {/* Message */}
        {msg && <div style={S.msg(msg.type)}>{msg.text}</div>}

        {/* Cashout */}
        {!gameOver && revealed.length > 0 && (
          <button style={S.btn("green")} onClick={handleCashout}>💰 Cash Out</button>
        )}

        {/* Play */}
        {gameOver && (
          <button style={S.btn("purple")} onClick={handlePlay}>▶ Play (25 coins)</button>
        )}

        {/* Cooldown */}
        {timeLeft > 0 && (
          <p style={S.cooldown}>Next free play in {fmtTime(timeLeft)}</p>
        )}

        {/* How to play */}
        <div style={S.howto}>
          <button style={S.howtoToggle} onClick={() => setShowHowTo((p) => !p)}>
            <span>ℹ How to play</span>
            <span>{showHowTo ? "▲" : "▼"}</span>
          </button>
          {showHowTo && (
            <div style={S.howtoBody}>
              {HOW_TO_STEPS.map((step, i) => (
                <div key={i} style={S.step}>
                  <div style={S.stepNum}>{i + 1}</div>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Pay modal */}
        {showPay && (
          <MinesPayModal
            coins={coins}
            cost={PLAY_COST}
            onPay={handlePayPlay}
            onClose={() => setShowPay(false)}
          />
        )}
      </div>
    </>
  );
}