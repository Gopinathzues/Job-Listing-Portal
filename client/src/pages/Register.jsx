import React, { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("seeker");
  
  // 1. ADDED LOADING STATE TO PREVENT CRASH
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    if (!name.trim()) {
      alert("Please enter your name/company name.");
      return;
    }

    // 2. START LOADING
    setIsLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/register",
        { name, email, password, role }
      );

      if (response.status === 201) {
        alert("Registration successful! You can now log in.");
        navigate("/login");
      }
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        "Registration failed. Please try again.";
      alert(message);
    } finally {
      // 3. STOP LOADING
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex font-sans">
      {/* LEFT SIDE: BRAND PANEL */}
      <div className="hidden lg:flex w-[40%] bg-[#0f172a] p-16 flex-col justify-between relative overflow-hidden">
        <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-emerald-500/10 rounded-full blur-[100px]"></div>
        
        <div className="relative z-10">
          <h1 className="text-3xl font-black tracking-tighter text-emerald-400">
            CORE<span className="text-white font-light">HIRE</span>
          </h1>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-[0.3em] mt-2">Join the Network</p>
        </div>

        <div className="relative z-10">
          <h2 className="text-5xl font-black text-white leading-tight tracking-tighter">
            The Future of <br /> 
            <span className="text-emerald-400">Professional Networking</span>
          </h2>
          <p className="mt-6 text-slate-400 max-w-sm text-lg font-medium leading-relaxed">
            Create your unique profile today and connect with high-impact opportunities worldwide.
          </p>
        </div>

        <div className="relative z-10 flex items-center gap-4">
          <div className="h-[1px] w-12 bg-slate-700"></div>
          <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Premium Access 2025</span>
        </div>
      </div>

      {/* RIGHT SIDE: SCROLLABLE FORM */}
      <div className="w-full lg:w-[60%] bg-white flex items-center justify-center p-8 md:p-16 overflow-y-auto">
        <div className="max-w-xl w-full">
          <div className="lg:hidden mb-10 text-center">
               <h1 className="text-3xl font-black text-[#0f172a]">CORE<span className="text-emerald-400">HIRE</span></h1>
          </div>
          
          <header className="mb-8">
            <h3 className="text-4xl font-black text-slate-900 tracking-tight mb-2">Create Account</h3>
            <p className="text-slate-500 font-medium">Start your journey with the world's most innovative job portal.</p>
          </header>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Full Name / Entity Name</label>
              <input 
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all font-bold text-slate-800" 
                placeholder="e.g., John Doe or Acme Corp"
                required 
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Email</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all font-bold text-slate-800" 
                placeholder="name@domain.com"
                required 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all font-bold text-slate-800" 
                placeholder="••••••••"
                required 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Confirm Access</label>
              <input 
                type="password" 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all font-bold text-slate-800" 
                placeholder="••••••••"
                required 
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Portal Access Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-6 py-4 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-[1.5rem] focus:outline-none focus:ring-4 focus:ring-emerald-500/10 font-black"
              >
                <option value="seeker">JOB SEEKER</option> 
                <option value="employer">EMPLOYER</option>
              </select>
            </div>

            <button 
  type="submit"
  disabled={isLoading}
  className="w-full py-5 bg-[#0f172a] text-white rounded-[2rem] font-black uppercase tracking-[0.2em] shadow-2xl shadow-slate-200 hover:bg-emerald-500 hover:shadow-emerald-200 transition-all active:scale-[0.97] disabled:opacity-50 mt-4 text-sm flex justify-center items-center gap-3"
>
  {isLoading ? (
    <>
      <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <span>Authenticating...</span>
    </>
  ) : (
    "Authorize Login"
  )}
</button>
          </form>

          <footer className="mt-10 text-center">
            <p className="text-sm font-bold text-slate-400">
              Already registered? <Link to="/login" className="text-emerald-600 hover:text-emerald-700 underline decoration-2 underline-offset-4 ml-1">Authorize Login</Link>
            </p>
          </footer>
        </div>
      </div>
    </div>
  );
};

export default Register;