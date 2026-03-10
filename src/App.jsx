import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar";

import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";






import Footer from "./components/Footer";
import { AuthProvider } from "./context/AuthContext";

import PackagePayment from "./pages/PackagePayment";
import UserProfile from "./components/UserProfiles/UserProfile";

import { Toaster } from "react-hot-toast";

import UserRoute from "./routes/UserRoute"; 
import WithDrawl from "./components/UserProfiles/WithDrawl";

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
