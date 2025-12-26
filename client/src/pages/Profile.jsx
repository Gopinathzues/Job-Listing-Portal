import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-toastify';
import { updateUserState } from '../features/auth/authSlice';

const Profile = () => {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const { user } = useSelector((state) => state.auth);
    
    // --- NEW STATE INITIALIZATION ---
    // 1. Initial state derived from Redux user (or placeholders)
    const [formData, setFormData] = useState({
        name: user?.name || '',
        email: user?.email || '',
        location: user?.location || '',
        password: '',
        password2: '',
    });
    
    // 2. State for file uploads
    const [resumeFile, setResumeFile] = useState(null);
    const [logoFile, setLogoFile] = useState(null); // <-- NEW STATE FOR LOGO
    
    // 3. State for current file paths (from server response)
    const [currentResumePath, setCurrentResumePath] = useState(user?.resumePath || null);
    const [currentLogoPath, setCurrentLogoPath] = useState(user?.logoPath || null); // <-- NEW STATE FOR LOGO PATH
    
    const [isLoading, setIsLoading] = useState(false);
    // ------------------------------------

    // Destructure form data for easy access
    const { name, email, location, password, password2 } = formData;
    
    // Redirect logic: if no user, go to login
    useEffect(() => {
        if (!user) {
            navigate('/login');
        }
    }, [user, navigate]);

    // Handler for text input changes
    const onChange = (e) => {
        setFormData((prevState) => ({
            ...prevState,
            [e.target.name]: e.target.value,
        }));
    };

    // Handler for Seeker Resume file input change
    const onFileChange = (e) => {
        setResumeFile(e.target.files[0]);
    };
    
    // Handler for Employer Logo file input change <-- NEW HANDLER
    const onLogoFileChange = (e) => {
        setLogoFile(e.target.files[0]);
    };

    // Handler for form submission
    const onSubmit = async (e) => {
        e.preventDefault();

        if (password !== password2) {
            toast.error('Passwords do not match');
            return;
        }

        setIsLoading(true);

        // --- Build the FormData object for text and file upload ---
        const data = new FormData();
        data.append('name', name);
        data.append('email', email);
        data.append('location', location);
        
        if (password) {
            data.append('password', password);
        }
        
        // Conditional file uploads:
        if (resumeFile) {
            // 'resume' matches the Multer field name in uploadMiddleware
            data.append('resume', resumeFile); 
        }
        
        if (logoFile) {
            // 'logo' matches the Multer field name in uploadMiddleware
            data.append('logo', logoFile); // <-- NEW LOGO APPEND
        }
        // ----------------------------------------------------------

        try {
    const token = user.token;
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data", // Essential for files
        },
    };

            // Send PUT request to update the profile
            const response = await axios.put('/api/users/profile', data, config);
            const updatedUser = { ...user, ...response.data };
            dispatch(updateUserState(updatedUser));
            localStorage.setItem('user', JSON.stringify(updatedUser));
            
            setIsLoading(false);
            toast.success(response.data.message || 'Profile updated successfully!');
            
            // Update local state with the new file paths if they were uploaded
            if (response.data.resumePath) {
                setCurrentResumePath(response.data.resumePath);
            }
            if (response.data.logoPath) {
                setCurrentLogoPath(response.data.logoPath); // <-- UPDATE LOGO PATH
            }
            
            // Clear the temporary file states after successful upload
            setResumeFile(null);
            setLogoFile(null);

        } catch (error) {
            setIsLoading(false);
            const message = error.response?.data?.message || error.message;
            toast.error(message);
        }
    };

    return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-10 font-sans">
      <div className="max-w-3xl mx-auto">
        {/* --- HEADER --- */}
        <header className="mb-10">
          <h1 className="text-4xl font-black text-[#0f172a] tracking-tight">
            {user?.role === 'employer' ? 'Company' : 'Professional'} <span className="text-emerald-500">Profile</span>
          </h1>
          <p className="text-slate-500 font-medium mt-2">Manage your core identity and public presence.</p>
        </header>

        <form onSubmit={onSubmit} className="space-y-8">
          {/* --- SECTION 1: IDENTITY --- */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100">
            <h2 className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
              <span className="w-8 h-[2px] bg-emerald-500"></span>
              Core Identity
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                  {user?.role === 'employer' ? 'Entity Name' : 'Legal Name'}
                </label>
                <input
                  type="text"
                  name="name"
                  value={name}
                  onChange={onChange}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all font-bold text-slate-800"
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Secure Email</label>
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={onChange}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all font-bold text-slate-800"
                  disabled={isLoading}
                />
              </div>

              <div className="md:col-span-2 space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Operating Location</label>
                <input
                  type="text"
                  name="location"
                  value={location}
                  onChange={onChange}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-emerald-500/10 focus:bg-white transition-all font-bold text-slate-800"
                  placeholder="e.g. London, UK"
                  disabled={isLoading}
                />
              </div>
            </div>
          </div>

          {/* --- SECTION 2: ASSETS (LOGO OR RESUME) --- */}
<div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100">
  <h2 className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
    <span className="w-8 h-[2px] bg-emerald-500"></span>
    {user?.role === 'employer' ? 'Corporate Branding' : 'Professional Credentials'}
  </h2>

  {user?.role === 'employer' ? (
    <div className="space-y-4">
      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 text-outline">Company Logo</label>
      <input
        type="file"
        name="logo"
        onChange={onLogoFileChange}
        accept="image/*"
        className="w-full text-sm text-slate-500 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-[#0f172a] file:text-white hover:file:bg-emerald-500 transition-all cursor-pointer"
      />
      {currentLogoPath && (
        <div className="flex items-center gap-2 mt-2">
            <div className="w-10 h-10 rounded-lg bg-slate-100 overflow-hidden border border-slate-200">
                <img src={`http://localhost:5000/${currentLogoPath}`} alt="logo" className="w-full h-full object-cover" />
            </div>
            <p className="text-[10px] font-bold text-emerald-600 uppercase">Logo Synchronized</p>
        </div>
      )}
    </div>
  ) : (
    <div className="space-y-4">
      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 text-outline">Resume (PDF Only)</label>
      <input
        type="file"
        name="resume"
        onChange={onFileChange}
        accept=".pdf"
        className="w-full text-sm text-slate-500 file:mr-4 file:py-3 file:px-6 file:rounded-full file:border-0 file:text-xs file:font-black file:bg-[#0f172a] file:text-white hover:file:bg-emerald-500 transition-all cursor-pointer"
      />
      {currentResumePath && <p className="text-[10px] font-bold text-emerald-600 uppercase mt-2">✓ Active Resume: {currentResumePath.split('\\').pop().split('/').pop()}</p>}
    </div>
  )}
</div>

          {/* --- SECTION 3: SECURITY --- */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-slate-100">
             <h2 className="text-[10px] font-black text-rose-500 uppercase tracking-[0.3em] mb-8 flex items-center gap-3">
              <span className="w-8 h-[2px] bg-rose-500"></span>
              Security Update
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <input
                  type="password"
                  name="password"
                  value={password}
                  onChange={onChange}
                  placeholder="New Password"
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-rose-500/10 transition-all font-bold text-slate-800"
                />
                <input
                  type="password"
                  name="password2"
                  value={password2}
                  onChange={onChange}
                  placeholder="Confirm Password"
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-4 focus:ring-rose-500/10 transition-all font-bold text-slate-800"
                />
            </div>
          </div>

          {/* --- SUBMIT --- */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-6 bg-[#0f172a] text-white rounded-[2.5rem] font-black uppercase tracking-[0.2em] shadow-2xl hover:bg-emerald-500 transition-all active:scale-[0.98] flex justify-center items-center gap-3"
          >
            {isLoading ? (
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full"></div>
            ) : "Synchronize Profile"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Profile;