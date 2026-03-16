import SlotMachine from "../components/Slots/Slotmachine";

export default function SlotMachinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #0a0a0f 0%, #12091a 50%, #0a0f0a 100%)" }}>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Lato:wght@300;400&display=swap');
        @keyframes softPulse { 0%,100%{opacity:0.6} 50%{opacity:1} }
        @keyframes riseIn { from{opacity:0;transform:translateY(32px)} to{opacity:1;transform:translateY(0)} }
        @keyframes shimmer { 0%,100%{text-shadow:0 0 30px #d4af3755,0 2px 4px #00000088} 50%{text-shadow:0 0 50px #d4af3799,0 0 80px #d4af3733,0 2px 4px #00000088} }
        .rise { animation: riseIn 0.8s cubic-bezier(.22,1,.36,1) both; }
        .rise-2 { animation: riseIn 0.8s cubic-bezier(.22,1,.36,1) 0.15s both; }
        .rise-3 { animation: riseIn 0.8s cubic-bezier(.22,1,.36,1) 0.28s both; }
        .title-glow { animation: shimmer 3s ease-in-out infinite; }
        .dot-pulse { animation: softPulse 2s ease-in-out infinite; }
      `}</style>

      {/* Background texture dots */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "32px 32px" }} />

      {/* Warm glow center */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, #d4af3708 0%, transparent 70%)" }} />

      {/* Side vignette */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse at center, transparent 40%, #00000088 100%)" }} />

      {/* ── HEADER ── */}
      <div className="rise text-center mb-10 z-10 px-4">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="h-px w-16 opacity-40" style={{ background: "linear-gradient(90deg, transparent, #d4af37)" }} />
          <span className="dot-pulse text-xs tracking-[0.4em] font-light uppercase"
            style={{ color: "#d4af3799", fontFamily: "'Lato', sans-serif", letterSpacing: "0.45em" }}>
            Premium Gaming
          </span>
          <div className="h-px w-16 opacity-40" style={{ background: "linear-gradient(90deg, #d4af37, transparent)" }} />
        </div>

        <h1
          className="title-glow font-black leading-none tracking-wide"
          style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "clamp(38px, 7vw, 68px)",
            color: "#d4af37",
            letterSpacing: "0.06em",
          }}
        >
          Slot Machine
        </h1>

        <p className="mt-3 font-light tracking-widest text-xs uppercase"
          style={{ color: "#ffffff33", fontFamily: "'Lato', sans-serif", letterSpacing: "0.35em" }}>
          Spin · Match · Win
        </p>
      </div>

      {/* ── MACHINE CARD ── */}
      <div
        className="rise-2 relative z-10 rounded-3xl w-full"
        style={{
          maxWidth: 460,
          background: "linear-gradient(160deg, #1c1620 0%, #130f1a 60%, #111118 100%)",
          border: "1px solid rgba(212,175,55,0.18)",
          boxShadow: "0 32px 80px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(212,175,55,0.12)",
          padding: "36px 32px 32px",
        }}
      >
        {/* Top accent line */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-px w-32 rounded-full"
          style={{ background: "linear-gradient(90deg, transparent, #d4af37, transparent)" }} />

        <SlotMachine bet={20} />
      </div>

      {/* ── FOOTER ── */}
      <div className="rise-3 mt-8 z-10 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="w-1 h-1 rounded-full" style={{ background: "#d4af3755" }} />
          ))}
        </div>
        <p className="text-xs font-light tracking-[0.3em] uppercase"
          style={{ color: "#ffffff22", fontFamily: "'Lato', sans-serif" }}>
          Bet per spin · ₹20
        </p>
      </div>

    </div>
  );
}