import { createPortal } from "react-dom";

export default function MinesPayModal({
  coins,
  cost,
  onPay,
  onClose
}) {

  const canAfford = coins >= cost;

  return createPortal(
    <div
      className="fixed inset-0 flex items-center justify-center bg-black/60"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl p-6 w-[320px]"
        onClick={(e) => e.stopPropagation()}
      >

        <h3 className="text-xl font-bold text-center">
          💣 Play Mines
        </h3>

        <p className="text-center text-sm mt-2">
          Cost: 🪙 {cost}
        </p>

        <p className="text-center text-sm">
          Balance: 🪙 {coins}
        </p>

        <button
          disabled={!canAfford}
          onClick={() => onPay(cost)}
          className="w-full mt-4 py-3 bg-red-500 text-white rounded-xl"
        >
          Pay & Play
        </button>

        <button
          onClick={onClose}
          className="w-full mt-2 py-2 bg-gray-200 rounded-xl"
        >
          Cancel
        </button>

      </div>
    </div>,
    document.body
  );
}