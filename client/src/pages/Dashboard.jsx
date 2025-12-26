import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";

import {
  getSeekerApplications,
  fetchEmployerApplications,
  reset,
  applyToJob,
  withdrawApplication,
} from "../features/applications/applicationSlice";
import JobForm from "../components/JobForm";
import EmployerApplicationList from "../components/EmployerApplicationList";
import JobFilter from "../components/JobFilter";

const Dashboard = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // auth slice
  const { user, token } = useSelector((state) => state.auth);

  // applications slice
  const {
    seekerApps,
    isLoading: appsLoading,
    isError,
    message,
  } = useSelector((state) => state.applications);

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingJob, setEditingJob] = useState(null);
  const [jobFilters, setJobFilters] = useState({
    location: "",
    jobType: "",
    minSalary: "",
  });

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      navigate("/login");
    }
  }, [user, navigate]);

  const handleFilterChange = (newFilters) => {
    setJobFilters(newFilters);
  };

  // Fetch jobs (with filters for seekers)
  const fetchJobs = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      let url =
        user.role?.toLowerCase() === "employer"
          ? "http://localhost:5000/api/jobs/myjobs"
          : "http://localhost:5000/api/jobs/all";

      const headers = { Authorization: `Bearer ${token}` };

      if (user.role?.toLowerCase() !== "employer") {
        const params = new URLSearchParams();
        if (jobFilters.location) params.append("location", jobFilters.location);
        if (jobFilters.jobType) params.append("jobType", jobFilters.jobType);
        if (jobFilters.minSalary)
          params.append("minSalary", jobFilters.minSalary);
        if (params.toString()) url = `${url}?${params.toString()}`;
      }

      const response = await axios.get(url, { headers });
      setJobs(response.data);
    } catch (error) {
      console.error("Error fetching jobs:", error);
      toast.error(
        error?.response?.data?.message || "Failed to load jobs from server."
      );
    } finally {
      setLoading(false);
    }
  }, [token, user, jobFilters]);

  // Initial fetch: jobs + role-based applications
  useEffect(() => {
    if (!user) return;

    const initialFetch = async () => {
      await fetchJobs();
      if (user && user.role) {
        const role = user.role.toLowerCase();
        if (role === "seeker") {
          dispatch(getSeekerApplications());
        } else if (role === "employer") {
          dispatch(fetchEmployerApplications());
        }
      }
    };

    initialFetch();

    return () => {
      dispatch(reset());
    };
  }, [user, fetchJobs, dispatch]);

  if (!user) return null;

  const { email, role } = user;
  const isEmployer = role.toLowerCase() === "employer";

  // --- Job CRUD (Employer) ---
  const handleCreateJob = async (data) => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/jobs",
        data,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.status === 201) {
        toast.success("Job created successfully!");
        fetchJobs();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create job.");
    }
  };

  const handleUpdateJob = async (data) => {
    if (!editingJob) return;
    try {
      const response = await axios.put(
        `http://localhost:5000/api/jobs/${editingJob._id}`,
        data,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.status === 200) {
        toast.success("Job updated successfully!");
        setEditingJob(null);
        fetchJobs();
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to update job.");
    }
  };

  const handleEditClick = (job) => {
    setEditingJob(job);
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/jobs/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Job deleted!");
      fetchJobs();
    } catch (error) {
      toast.error("Failed to delete job.");
    }
  };

  // --- Applications (Seeker) ---
  const handleApplyToJob = (jobId) => {
    dispatch(applyToJob({ jobId, resume: null }));
  };

  const handleWithdrawApplication = (applicationId) => {
    if (window.confirm("Withdraw this application?")) {
      dispatch(withdrawApplication(applicationId));
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "/login";
  };
  

  return (
  <div className="min-h-screen bg-[#f8fafc] flex font-sans text-slate-900">
    {/* --- UNIQUE SIDEBAR NAVIGATION --- */}
    <aside className="w- bg-[#0f172a] text-white p-8 flex flex-col fixed h-full shadow-2xl">
      

      <nav className="flex-1 space-y-3">
        
        {isEmployer && (
          <Link to="/post-job" className="w-full flex items-center gap-4 text-slate-400 p-4 hover:bg-slate-800 rounded-2xl transition-all">
            Post New Job
          </Link>
        )}
      </nav>

    
      
        
    
    </aside>

    {/* --- MAIN CONTENT AREA --- */}
    <main className="ml-72 flex-1 p-10 bg-slate-50/50">
      <div className="max-w-6xl mx-auto">
        
        {/* HEADER SECTION */}
        <div className="flex justify-between items-end mb-12">
          <div>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight">
              Welcome, <span className="text-emerald-500">{isEmployer ? "Partner" : "Talent"}</span>
            </h2>
            <p className="text-slate-500 font-medium mt-1">Here is what's happening with your workspace today.</p>
          </div>
          <div className="hidden lg:flex gap-4">
            <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 text-center min-w-[120px]">
              <p className="text-2xl font-black text-slate-900">{jobs.length}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase">Live Jobs</p>
            </div>
            {!isEmployer && (
              <div className="bg-white p-4 rounded-3xl shadow-sm border border-slate-100 text-center min-w-[120px]">
                <p className="text-2xl font-black text-emerald-500">{seekerApps?.length || 0}</p>
                <p className="text-[10px] font-bold text-slate-400 uppercase">Applications</p>
              </div>
            )}
          </div>
        </div>

        {isEmployer ? (
          /* --- EMPLOYER VIEW --- */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            <section className="lg:col-span-1">
              <h3 className="text-lg font-bold mb-5 flex items-center gap-2">
                <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                {editingJob ? "Update Listing" : "Quick List Job"}
              </h3>
              <div className="bg-white p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-white">
                <JobForm onSubmit={editingJob ? handleUpdateJob : handleCreateJob} defaultValues={editingJob} />
                {editingJob && (
                  <button onClick={() => setEditingJob(null)} className="mt-4 w-full py-3 text-slate-400 font-bold text-sm hover:text-slate-600">
                    Cancel Edit
                  </button>
                )}
              </div>
            </section>

            <section className="lg:col-span-2 space-y-6">
              <h3 className="text-lg font-bold flex items-center gap-2">
                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                Active Listings
              </h3>
              <div className="grid gap-4">
                {jobs.map((job) => (
                  <div key={job._id} className="bg-white p-6 rounded-[2rem] border border-slate-100 flex justify-between items-center hover:scale-[1.01] transition-transform shadow-sm">
                    <div>
                      <h4 className="font-bold text-slate-900">{job.position}</h4>
                      <p className="text-xs text-slate-400 font-medium">{job.company} • {job.jobType}</p>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleEditClick(job)} className="p-3 text-blue-500 hover:bg-blue-50 rounded-xl transition-colors font-bold text-xs uppercase">Edit</button>
                      <button onClick={() => handleDeleteJob(job._id)} className="p-3 text-rose-500 hover:bg-rose-50 rounded-xl transition-colors font-bold text-xs uppercase">Delete</button>
                    </div>
                  </div>
                ))}
              </div>
              <EmployerApplicationList />
            </section>
          </div>
        ) : (
          /* --- SEEKER VIEW --- */
          <div className="space-y-12">
            {/* MY APPLICATIONS GLASS-CARD */}
            <section>
              <h3 className="text-xl font-bold mb-6 flex items-center gap-3 text-slate-800">
                Current Submissions <span className="bg-emerald-500 text-white text-[10px] px-2 py-0.5 rounded-full">{seekerApps?.length || 0}</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {seekerApps?.map((app) => (
                  <div key={app._id} className="bg-white/60 backdrop-blur-md p-6 rounded-[2rem] border border-white shadow-sm flex flex-col justify-between group hover:bg-white transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="font-black text-slate-900">{app.job?.position || "Loading..."}</h4>
                        <p className="text-sm font-medium text-slate-500">{app.job?.company}</p>
                      </div>
                      <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        app.status === "accepted" ? "bg-emerald-100 text-emerald-700" : 
                        app.status === "rejected" ? "bg-rose-100 text-rose-700" : "bg-blue-100 text-blue-700"
                      }`}>
                        {app.status}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-50">
                      <span className="text-[10px] font-bold text-slate-300">Applied {new Date(app.createdAt).toLocaleDateString()}</span>
                      <button 
                        onClick={() => handleWithdrawApplication(app._id)}
                        disabled={["hired", "rejected", "withdrawn"].includes(app.status)}
                        className="text-rose-500 text-[10px] font-black uppercase tracking-tighter hover:underline disabled:opacity-0"
                      >
                        Withdraw
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* FILTER BAR */}
            <div className="bg-[#0f172a] p-2 rounded-[2.5rem] shadow-xl">
               <JobFilter onFilterChange={handleFilterChange} />
            </div>

            {/* AVAILABLE JOBS - THE SHOWCASE */}
            <section>
              <h3 className="text-xl font-bold mb-8 text-slate-800">Opportunities for You</h3>
              <div className="grid grid-cols-1 gap-6">
                {jobs.map((job) => (
                  <div key={job._id} className="group bg-white p-2 rounded-[2.5rem] border border-slate-100 hover:border-emerald-200 transition-all shadow-sm hover:shadow-xl hover:shadow-emerald-900/5">
                    <div className="bg-white rounded-[2.3rem] p-8 flex flex-col md:flex-row justify-between items-center gap-6">
                      <div className="flex gap-6 items-center">
                        <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center text-3xl font-black text-slate-200 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-500">
                          {job.position.charAt(0)}
                        </div>
                        <div>
                          <h4 className="text-2xl font-black text-slate-900 group-hover:text-emerald-600 transition-colors">{job.position}</h4>
                          <div className="flex flex-wrap gap-3 mt-2">
                            <span className="text-sm font-bold text-slate-400 uppercase tracking-tighter">{job.company}</span>
                            <span className="text-slate-200">|</span>
                            <span className="text-sm font-bold text-emerald-500">${job.salary?.toLocaleString()}</span>
                            <span className="bg-slate-100 px-3 py-1 rounded-lg text-[10px] font-black text-slate-500 uppercase">{job.jobType}</span>
                          </div>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleApplyToJob(job._id)}
                        className="w-full md:w-auto bg-[#0f172a] text-white px-10 py-5 rounded-[1.8rem] font-black text-sm uppercase tracking-widest hover:bg-emerald-500 hover:scale-105 transition-all shadow-xl shadow-slate-200 active:scale-95"
                      >
                        Express Interest
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  </div>
);
};

export default Dashboard;
