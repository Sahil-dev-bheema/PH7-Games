export default function DiceDisplay({ value }) {

  const faces = ["⚀","⚁","⚂","⚃","⚄","⚅"];

  return (
    <div
      style={{
        fontSize: "80px",
        transition: "all 0.3s",
      }}
    >
      {value ? faces[value-1] : "🎲"}
    </div>
  );
}