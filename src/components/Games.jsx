import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const LuckyWheelIcon = () => (
  <svg viewBox="0 0 120 120" width="100" height="100">
    <circle cx="60" cy="60" r="56" fill="#1a0533" stroke="#f5c518" strokeWidth="3" />
    {[0,1,2,3,4,5,6,7].map((i) => {
      const angle = (i * 45) * Math.PI / 180;
      const colors = ["#e74c3c","#f39c12","#2ecc71","#3498db","#9b59b6","#e74c3c","#f39c12","#2ecc71"];
      const x1 = 60 + 8 * Math.cos(angle);
      const y1 = 60 + 8 * Math.sin(angle);
      const x2 = 60 + 54 * Math.cos(angle);
      const y2 = 60 + 54 * Math.sin(angle);
      const midAngle = (i * 45 + 22.5) * Math.PI / 180;
      const mx = 60 + 35 * Math.cos(midAngle);
      const my = 60 + 35 * Math.sin(midAngle);
      const startAngle = (i * 45 - 0.5) * Math.PI / 180;
      const endAngle = ((i + 1) * 45 + 0.5) * Math.PI / 180;
      const lx1 = 60 + 10 * Math.cos(startAngle), ly1 = 60 + 10 * Math.sin(startAngle);
      const lx2 = 60 + 54 * Math.cos(startAngle), ly2 = 60 + 54 * Math.sin(startAngle);
      const lx3 = 60 + 54 * Math.cos(endAngle), ly3 = 60 + 54 * Math.sin(endAngle);
      const lx4 = 60 + 10 * Math.cos(endAngle), ly4 = 60 + 10 * Math.sin(endAngle);
      return (
        <g key={i}>
          <path d={`M${lx1},${ly1} L${lx2},${ly2} A54,54 0 0,1 ${lx3},${ly3} L${lx4},${ly4} A10,10 0 0,0 ${lx1},${ly1}`} fill={colors[i]} opacity="0.9" />
          <text x={mx} y={my} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize="11" fontWeight="bold">
            {["$","★","2×","♦","3×","$","★","♠"][i]}
          </text>
        </g>
      );
    })}
    <circle cx="60" cy="60" r="9" fill="#f5c518" stroke="#fff" strokeWidth="2" />
    <circle cx="60" cy="60" r="4" fill="#1a0533" />
    <polygon points="60,2 55,16 65,16" fill="#f5c518" />
  </svg>
);

const MinesIcon = () => (
  <svg viewBox="0 0 120 120" width="100" height="100">
    <rect x="10" y="20" width="100" height="80" rx="10" fill="#1b1b1b" stroke="#ff4d4d" strokeWidth="2" />

    {[0,1,2,3].map(i => (
      <circle
        key={i}
        cx={30 + (i%2)*40}
        cy={45 + Math.floor(i/2)*30}
        r="8"
        fill="#ff4d4d"
      />
    ))}

    <text
      x="60"
      y="100"
      textAnchor="middle"
      fontSize="10"
      fill="#ff4d4d"
      fontWeight="bold"
    >
      MINES
    </text>
  </svg>
);

const ScratchCardIcon = () => (
  <svg viewBox="0 0 120 120" width="100" height="100">
    <rect x="10" y="20" width="100" height="80" rx="8" fill="#1a3a5c" stroke="#4fc3f7" strokeWidth="2" />
    <rect x="18" y="28" width="84" height="64" rx="5" fill="#0d2137" />
    {[0,1,2].map(col => [0,1].map(row => (
      <g key={`${col}-${row}`}>
        <rect x={22 + col * 28} y={34 + row * 28} width="24" height="24" rx="4" fill="#1e5080" stroke="#4fc3f7" strokeWidth="1" />
        <text x={34 + col * 28} y={50 + row * 28} textAnchor="middle" fontSize="14" fill="#f5c518">
          {["💰","⭐","💎","🍀","💰","⭐"][col * 2 + row]}
        </text>
      </g>
    )))}
    <path d="M18 28 Q60 20 102 28 Q90 35 60 32 Q30 35 18 28Z" fill="#888" opacity="0.5" />
    <path d="M28 30 Q50 22 75 28" stroke="#aaa" strokeWidth="2" fill="none" strokeDasharray="3,2" />
    <text x="60" y="105" textAnchor="middle" fontSize="9" fill="#4fc3f7" fontWeight="bold">SCRATCH & WIN</text>
  </svg>
);
const DiceIcon = () => (
  <svg viewBox="0 0 120 120" width="100" height="100">

    {/* Dice body */}
    <rect
      x="20"
      y="20"
      width="80"
      height="80"
      rx="16"
      fill="#ffffff"
      stroke="#2c3e50"
      strokeWidth="3"
    />

    {/* Dice dots */}
    <circle cx="40" cy="40" r="6" fill="#2c3e50"/>
    <circle cx="80" cy="40" r="6" fill="#2c3e50"/>
    <circle cx="60" cy="60" r="6" fill="#2c3e50"/>
    <circle cx="40" cy="80" r="6" fill="#2c3e50"/>
    <circle cx="80" cy="80" r="6" fill="#2c3e50"/>

    {/* glow */}
    <circle
      cx="60"
      cy="60"
      r="55"
      fill="none"
      stroke="#f5c518"
      strokeWidth="2"
      opacity="0.6"
    />

  </svg>
);

const SlotMachineIcon = () => (
  <svg viewBox="0 0 120 120" width="100" height="100">
    <rect x="8" y="15" width="104" height="90" rx="10" fill="#2d1b00" stroke="#f5c518" strokeWidth="2.5" />
    <rect x="16" y="23" width="88" height="55" rx="6" fill="#1a0f00" stroke="#f5c518" strokeWidth="1.5" />
    {[0,1,2].map(i => (
      <g key={i}>
        <rect x={22 + i * 28} y={28} width="22" height="45" rx="4" fill="#fff8e1" />
        <text x={33 + i * 28} y={45} textAnchor="middle" fontSize="16">
          {["🍒","🔔","💎"][i]}
        </text>
        <text x={33 + i * 28} y={65} textAnchor="middle" fontSize="16">
          {["🔔","💎","🍒"][i]}
        </text>
      </g>
    ))}
    <rect x="16" y="47" width="88" height="8" fill="#f5c518" opacity="0.15" />
    <rect x="96" y="35" width="8" height="25" rx="4" fill="#e74c3c" stroke="#c0392b" strokeWidth="1" />
    <circle cx="100" cy="34" r="5" fill="#c0392b" />
    <rect x="20" y="85" width="80" height="12" rx="6" fill="#f5c518" />
    <text x="60" y="95" textAnchor="middle" fontSize="9" fill="#1a0f00" fontWeight="bold">INSERT COIN</text>
  </svg>
);

const games = [
  {
    id: "lucky-wheel",
    title: "Lucky Wheel",
    description: "Spin to win big prizes",
    path: "/lucky-wheel",
    Icon: LuckyWheelIcon,
    accent: "#f5c518",
    glow: "rgba(245,197,24,0.35)",
    badge: "HOT 🔥",
    badgeColor: "#e74c3c",
  },
  {
  id:"dice",
  title:"Dice Roll",
  description:"Roll the dice and win rewards",
  path:"/dice",
  Icon: DiceIcon,
  accent:"#ffffff",
  glow:"rgba(255,255,255,0.25)",
  badge:"LUCK 🎲",
  badgeColor:"#2ecc71"
},
  {
  id: "mines",
  title: "Mines",
  description: "Avoid mines & multiply rewards",
  path: "/mines",
  Icon: MinesIcon,
  accent: "#ff4d4d",
  glow: "rgba(255,77,77,0.35)",
  badge: "RISK 💣",
  badgeColor: "#e74c3c",
},
  {
    id: "scratch-card",
    title: "Scratch Card",
    description: "Scratch & reveal instant wins",
    path: "/scratch-card",
    Icon: ScratchCardIcon,
    accent: "#4fc3f7",
    glow: "rgba(79,195,247,0.3)",
    badge: "NEW ✨",
    badgeColor: "#9b59b6",
  },


  {
    id: "slots",
    title: "Slot Machine",
    description: "Line up symbols for jackpots",
    path: "/slots",
    Icon: SlotMachineIcon,
    accent: "#2ecc71",
    glow: "rgba(46,204,113,0.3)",
    badge: "JACKPOT 💰",
    badgeColor: "#f39c12",
  },
];

export default function GamesSection() {
  const navigate = useNavigate();

  const handleGameClick = (path) => {
    const token = localStorage.getItem("user_token");
    if (!token) {
      toast.error("Login to play");
      return;
    }
    navigate(path);
  };

  return (
    <div style={{ padding: "2rem 1rem" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: "1.5rem",
          maxWidth: "900px",
          margin: "0 auto",
        }}
      >
        {games.map(({ id, title, description, path, Icon, accent, glow, badge, badgeColor }) => (
          <div
            key={id}
            onClick={() => handleGameClick(path)}
            style={{
              position: "relative",
              background: "linear-gradient(145deg, #0f0f1a 0%, #1a1a2e 60%, #16213e 100%)",
              border: `1.5px solid ${accent}44`,
              borderRadius: "18px",
              padding: "2rem 1.5rem 1.5rem",
              cursor: "pointer",
              transition: "transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "1rem",
              boxShadow: `0 4px 24px ${glow}`,
              overflow: "hidden",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = "translateY(-6px) scale(1.025)";
              e.currentTarget.style.boxShadow = `0 12px 40px ${glow}, 0 0 0 2px ${accent}88`;
              e.currentTarget.style.borderColor = accent;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = "translateY(0) scale(1)";
              e.currentTarget.style.boxShadow = `0 4px 24px ${glow}`;
              e.currentTarget.style.borderColor = `${accent}44`;
            }}
          >
            {/* Badge */}
            <span
              style={{
                position: "absolute",
                top: "14px",
                right: "14px",
                background: badgeColor,
                color: "#fff",
                fontSize: "10px",
                fontWeight: "700",
                letterSpacing: "0.05em",
                padding: "3px 9px",
                borderRadius: "20px",
              }}
            >
              {badge}
            </span>

            {/* Glow blob behind icon */}
            <div
              style={{
                position: "absolute",
                top: "20px",
                left: "50%",
                transform: "translateX(-50%)",
                width: "120px",
                height: "120px",
                borderRadius: "50%",
                background: glow,
                filter: "blur(28px)",
                pointerEvents: "none",
              }}
            />

            {/* Icon */}
            <div style={{ position: "relative", zIndex: 1 }}>
              <Icon />
            </div>

            {/* Text */}
            <div style={{ textAlign: "center", zIndex: 1 }}>
              <p
                style={{
                  margin: "0 0 6px",
                  fontSize: "18px",
                  fontWeight: "700",
                  color: accent,
                  letterSpacing: "0.02em",
                  fontFamily: "'Georgia', serif",
                }}
              >
                {title}
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  color: "#a0aec0",
                  lineHeight: 1.4,
                }}
              >
                {description}
              </p>
            </div>

            {/* Play button */}
            <button
              style={{
                marginTop: "4px",
                padding: "9px 32px",
                borderRadius: "30px",
                border: `1.5px solid ${accent}`,
                background: "transparent",
                color: accent,
                fontWeight: "700",
                fontSize: "13px",
                cursor: "pointer",
                letterSpacing: "0.06em",
                transition: "background 0.18s, color 0.18s",
                zIndex: 1,
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = accent;
                e.currentTarget.style.color = "#0f0f1a";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = accent;
              }}
            >
              PLAY NOW
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}