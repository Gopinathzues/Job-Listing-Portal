import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, reset } from "../features/auth/authSlice";
import { Link } from "react-router-dom";
const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.auth
  );

  // After successful login, go to dashboard
  useEffect(() => {
    if (isSuccess && user) {
      alert("Login successful!");
      navigate("/dashboard");
      dispatch(reset());
    }
    if (isError && message) {
      alert(message);
      dispatch(reset());
    }
  }, [isSuccess, isError, user, message, navigate, dispatch]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    dispatch(loginUser({ email, password }));
  };

  return (
  <div className="min-h-screen flex font-sans">
    {/* --- LEFT SIDE: THE UNIQUE COREHIRE BRAND PANEL --- */}
    <div className="hidden lg:flex w-[45%] bg-[#0f172a] p-16 flex-col justify-between relative overflow-hidden">
      {/* Dynamic Background Element */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[120px]"></div>
      
      <div className="relative z-10">
        <h1 className="text-3xl font-black tracking-tighter text-emerald-400">
          CORE<span className="text-white font-light">HIRE</span>
        </h1>
        <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em] mt-2">Professional Portal</p>
      </div>

      <div className="relative z-10">
        <h2 className="text-6xl font-black text-white leading-none tracking-tighter">
          Elevate Your <br /> 
          <span className="text-emerald-400">Career Journey</span>
        </h2>
        <p className="mt-6 text-slate-400 max-w-sm text-lg font-medium leading-relaxed">
          Access the premium gateway for top-tier talent and industry-leading employers.
        </p>
      </div>

      <div className="relative z-10 flex items-center gap-4">
        <div className="h-[1px] w-12 bg-slate-700"></div>
        <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">© 2025 CoreHire Inc.</span>
      </div>
    </div>

    {/* --- RIGHT SIDE: THE MINIMALIST LOGIN FORM --- */}
    <div className="w-full lg:w-[55%] bg-white flex items-center justify-center p-8 md:p-20">
      <div className="max-w-md w-full">
        {/* Mobile-Only Logo */}
        <div className="lg:hidden mb-12 text-center">
             <h1 className="text-4xl font-black text-[#0f172a]">CORE<span className="text-emerald-400">HIRE</span></h1>
        </div>
        
        <header className="mb-10">
          <h3 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Sign In</h3>
          <p className="text-slate-500 font-medium">Please enter your credentials to access your workspace.</p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email Input */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Official Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white focus:border-emerald-500/20 transition-all font-bold text-slate-800 placeholder-slate-300" 
              placeholder="name@company.com"
              required 
            />
          </div>

          {/* Password Input */}
          <div className="space-y-2">
            <div className="flex justify-between items-center px-1">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Security Code</label>
              <a href="#" className="text-[10px] font-black text-emerald-600 hover:text-emerald-700 uppercase tracking-widest">Forgot?</a>
            </div>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-6 py-5 bg-slate-50 border border-slate-100 rounded-[2rem] focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white focus:border-emerald-500/20 transition-all font-bold text-slate-800 placeholder-slate-300" 
              placeholder="••••••••"
              required 
            />
          </div>

          {/* Action Button */}
          <button 
            type="submit"
            disabled={isLoading}
            className="w-full py-5 bg-[#0f172a] text-white rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-2xl shadow-slate-200 hover:bg-emerald-500 hover:shadow-emerald-200 transition-all active:scale-[0.97] disabled:opacity-50 mt-4 text-sm"
          >
            {isLoading ? "Authenticating..." : "Authorize Login"}
          </button>
        </form>

        <footer className="mt-12 text-center">
          <p className="text-sm font-bold text-slate-400">
            New to the portal? <Link to="/register" className="text-emerald-600 hover:text-emerald-700 underline decoration-2 underline-offset-4 ml-1">Create an Account</Link>
          </p>
        </footer>
      </div>
    </div>
  </div>
);
};

export default Login;
