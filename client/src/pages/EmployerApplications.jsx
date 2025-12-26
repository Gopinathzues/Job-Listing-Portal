import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { fetchEmployerApplications as getEmployerApps } from '../features/applications/applicationSlice';

const EmployerApplications = () => {
    const dispatch = useDispatch();
    const { applications, isLoading } = useSelector((state) => state.applications);

    useEffect(() => {
        dispatch(getEmployerApps());
    }, [dispatch]);

    // Function to handle secure download
    const handleDownload = (appId) => {
        window.open(`${import.meta.env.VITE_API_URL}/api/users/downloadResume/${appId}`, '_blank');
    };

    if (isLoading) return <div className="p-20 text-center animate-pulse font-black text-slate-300">SCANNING TALENT...</div>;

    return (
        <div className="min-h-screen bg-[#f8fafc] p-6 lg:p-12">
            <div className="max-w-7xl mx-auto">
                <header className="mb-12">
                    <span className="text-emerald-500 font-black tracking-[0.4em] uppercase text-[10px]">Talent Pipeline</span>
                    <h1 className="text-5xl font-black text-[#0f172a] tracking-tighter mt-2">
                        Active <span className="text-emerald-500">Candidates</span>
                    </h1>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                    {applications.length > 0 ? (
                        applications.map((app) => (
                            <div key={app._id} className="bg-white/70 backdrop-blur-lg p-8 rounded-[2.5rem] shadow-xl border border-white hover:border-emerald-500/30 transition-all group">
                                <div className="flex items-start justify-between mb-6">
                                    <div className="h-14 w-14 bg-[#0f172a] rounded-2xl flex items-center justify-center text-emerald-400 text-xl font-black shadow-lg">
                                        {app.seeker?.name.charAt(0)}
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                                        app.status === 'pending' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'
                                    }`}>
                                        {app.status}
                                    </span>
                                </div>

                                <h3 className="text-xl font-black text-[#0f172a] mb-1">{app.seeker?.name}</h3>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-tighter mb-4">
                                    Applied for: <span className="text-slate-600">{app.job?.position}</span>
                                </p>

                                <div className="space-y-3 mb-8">
                                    <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                                        <span>📍</span> {app.seeker?.location || 'Remote'}
                                    </div>
                                    <div className="flex items-center gap-2 text-slate-500 text-sm font-medium">
                                        <span>📧</span> {app.seeker?.email}
                                    </div>
                                </div>

                                <button 
                                    onClick={() => handleDownload(app._id)}
                                    className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-emerald-500 hover:text-[#0f172a] transition-all flex items-center justify-center gap-2"
                                >
                                    <h3 className="text-xl font-black text-[#0f172a] mb-1">
  {app.seeker?.name || "Anonymous Candidate"}
</h3>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                                    Retrieve Resume
                                </button>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full py-20 text-center bg-white/50 rounded-[3rem] border-2 border-dashed border-slate-200">
                            <p className="text-slate-400 font-bold uppercase tracking-widest">No candidates have deployed resumes yet.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EmployerApplications;