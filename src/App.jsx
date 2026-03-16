import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";
import ScratchCardPage from "./pages/ScratchCardPage";
import LuckyWheelPage from "./pages/LuckyWheelPage";

import Footer from "./components/Footer";
import { AuthProvider } from "./context/AuthContext";

import PackagePayment from "./pages/PackagePayment";
import UserProfile from "./components/UserProfiles/UserProfile";

import { Toaster } from "react-hot-toast";
import DicePage from "./pages/DicePage";
import UserRoute from "./routes/UserRoute";
import WithDrawl from "./components/UserProfiles/WithDrawl";
import SlotMachine from "./components/Slots/Slotmachine";
import SlotMachinePage from "./pages/SlotMachinePage";
import MinesPage from "./pages/MinesPage";
/* ---------------- Layout ---------------- */
const Layout = () => {
  const location = useLocation();

  const hideNavbar = location.pathname.startsWith("/admin");
  const hideFooter = location.pathname.startsWith("/admin");

  return (
    <>
      {!hideNavbar && <Navbar />}

      <Routes>
        {/* ---------- Public Routes ---------- */}
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* ---------- User Protected Routes ---------- */}

        <Route
          path="/purchase"
          element={
            <UserRoute>
              <PackagePayment />
            </UserRoute>
          }
        />
<Route
  path="/mines"
  element={
    <UserRoute>
      <MinesPage />
    </UserRoute>
  }
/>
<Route
 path="/dice"
 element={
   <UserRoute>
     <DicePage/>
   </UserRoute>
 }
/>

        <Route
          path="/scratch-card"
          element={
            <UserRoute>
              <ScratchCardPage />
            </UserRoute>
          }
        />

        <Route
          path="/lucky-wheel"
          element={
            <UserRoute>
              <LuckyWheelPage />
            </UserRoute>
          }
        />
        <Route
          path="/scratch-card"
          element={
            <UserRoute>
              <ScratchCardPage />
            </UserRoute>
          }
        />
        <Route
          path="/slots"
          element={
            <UserRoute>
              <SlotMachinePage />
            </UserRoute>
          }
        />

        <Route
          path="/lucky-wheel"
          element={
            <UserRoute>
              <LuckyWheelPage />
            </UserRoute>
          }
        />

        <Route
          path="/profile"
          element={
            <UserRoute>
              <UserProfile />
            </UserRoute>
          }
        />

        {/* ---------- Admin Login ---------- */}

        {/* ---------- Admin Protected Layout ---------- */}
      </Routes>

      {!hideFooter && <Footer />}
    </>
  );
};

/* ---------------- App ---------------- */
const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <Toaster position="top-center" reverseOrder={false} />
      <Layout />
    </AuthProvider>
  </BrowserRouter>
);

export default App;
