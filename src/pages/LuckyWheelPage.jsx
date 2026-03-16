import SpinWheel from "../components/Lucky-Wheel/SpinWheel";

export default function LuckyWheelPage() {
  return (
    <div className="min-h-screen flex justify-center items-center">
     <SpinWheel showOnlyWheel={true} />;
    </div>
  );
}