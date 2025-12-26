import React from "react";
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { logout, reset } from "./features/auth/authSlice";

// Pages
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import PostJob from "./pages/PostJob";
import EmployerApplications from "./pages/EmployerApplications";
import JobDetails from "./pages/JobDetails";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// --- 1. CLEAN SIDEBAR COMPONENT ---
const Sidebar = () => {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();
  const dispatch = useDispatch();
  const { email, role } = user || {};
  // Helper to handle logout
  const onLogout = () => {
    dispatch(logout());
    dispatch(reset());
  };

  // Helper to highlight active link
  const isActive = (path) => 
    location.pathname === path 
      ? "bg-emerald-500/10 text-emerald-500" 
      : "text-slate-400 hover:bg-white/5";

  return (
    <div className="w-64 bg-[#0f172a] text-white flex flex-col h-screen sticky top-0 flex-shrink-0 border-r border-white/5">
      <div className="p-8">
        <h1 className="text-2xl font-black tracking-tighter text-white">
          CORE<span className="text-emerald-500">HIRE</span>
        </h1>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Professional Portal</p>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] px-4 mb-4">Main Menu</p>
        
        <Link to="/dashboard" className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${isActive('/dashboard')}`}>
          Dashboard
        </Link>

        {user?.role === "employer" && (
          <>
            <Link to="/post-job" className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${isActive('/post-job')}`}>
              Post a Job
            </Link>
            <Link to="/employer/applications" className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${isActive('/employer/applications')}`}>
              Applications
            </Link>
          </>
        )}

        <Link to="/profile" className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${isActive('/profile')}`}>
          My Profile
        </Link>
      </nav>

      <div className="p-6 mt-auto">
        <div className="bg-slate-900/50 p-4 rounded-2xl mb-4 border border-white/5">
        <div className="w-10 h-10 rounded-full bg-emerald-500 flex items-center justify-center font-bold text-slate-900">
            {email.charAt(0).toUpperCase()}
          </div>
            <p className="text-sm font-bold truncate">{user?.email}</p>
            <p className="text-[10px] font-bold text-emerald-500 uppercase">{user?.role}</p>
        </div>
        <button onClick={onLogout} className="w-full py-3 rounded-xl bg-rose-500/10 text-rose-500 font-bold hover:bg-rose-500 hover:text-white transition-all">
          Logout Session
        </button>
      </div>
    </div>
  );
};

// --- 2. LAYOUT WRAPPER ---
// This handles the flex alignment for the whole app
const Layout = ({ children }) => {
  const { user } = useSelector((state) => state.auth);
  
  if (!user) return <>{children}</>;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <main className="flex-1 min-w-0 overflow-auto">
        {children}
      </main>
    </div>
  );
};

// --- 3. ROUTE GUARDS ---
const ProtectedRoute = ({ element }) => {
  const { user } = useSelector((state) => state.auth);
  return user ? <Layout>{element}</Layout> : <Navigate to="/login" replace />;
};

const EmployerRoute = ({ element }) => {
  const { user } = useSelector((state) => state.auth);
  if (!user) return <Navigate to="/login" replace />;
  return user.role === "employer" ? <Layout>{element}</Layout> : <Navigate to="/dashboard" replace />;
};

// --- 4. MAIN APP ---
const App = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/" element={<Navigate to="/dashboard" />} />

        {/* Protected Routes */}
        <Route path="/dashboard" element={<ProtectedRoute element={<Dashboard />} />} />
        <Route path="/profile" element={<ProtectedRoute element={<Profile />} />} />
        <Route path="/jobs/:id" element={<ProtectedRoute element={<JobDetails />} />} />

        {/* Employer Only */}
        <Route path="/post-job" element={<EmployerRoute element={<PostJob />} />} />
        <Route path="/employer/applications" element={<EmployerRoute element={<EmployerApplications />} />} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
      <ToastContainer position="bottom-right" autoClose={3000} theme="dark" />
    </BrowserRouter>
  );
};

export default App;