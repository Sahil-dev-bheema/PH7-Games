export default function DicePayModal({ cost, balance, onPay, onClose }) {

  return (
    <div
      style={{
        position:"fixed",
        inset:0,
        background:"rgba(0,0,0,0.75)",
        display:"flex",
        alignItems:"center",
        justifyContent:"center",
        zIndex:1000
      }}
    >

      <div
        style={{
          background:"#141414",
          padding:"24px",
          borderRadius:"12px",
          width:"320px",
          textAlign:"center",
          border:"1px solid #f5c518"
        }}
      >

        <h2 style={{color:"#f5c518"}}>🎲 Roll Dice</h2>

        <p style={{marginTop:"10px"}}>
          Bet Amount: <b>₹{cost}</b>
        </p>

        <p style={{fontSize:"12px",opacity:0.7}}>
          Wallet Balance: ₹{balance}
        </p>

        <div
          style={{
            display:"flex",
            justifyContent:"center",
            gap:"10px",
            marginTop:"20px"
          }}
        >

          <button
            onClick={onClose}
            style={{
              padding:"8px 16px",
              background:"#444",
              color:"#fff",
              borderRadius:"6px"
            }}
          >
            Cancel
          </button>

          <button
            onClick={onPay}
            style={{
              padding:"8px 16px",
              background:"#f5c518",
              color:"#000",
              borderRadius:"6px",
              fontWeight:"bold"
            }}
          >
            Pay & Roll
          </button>

        </div>

      </div>

    </div>
  );
}