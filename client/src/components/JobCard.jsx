import React from 'react';
import { Link } from 'react-router-dom';

const JobCard = ({ job }) => {
  return (
    <div className="group relative bg-white/70 backdrop-blur-lg p-8 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-white/40 transition-all duration-500 hover:-translate-y-2 hover:shadow-2xl hover:shadow-emerald-500/10 hover:border-emerald-500/30">
      
      {/* Top Section: Role & Company */}
      <div className="flex justify-between items-start mb-6">
        <div>
          <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full">
            {job.jobType}
          </span>
          <h3 className="text-2xl font-black text-[#0f172a] mt-3 tracking-tight group-hover:text-emerald-600 transition-colors">
            {job.position}
          </h3>
          <p className="text-slate-500 font-bold text-sm">{job.company}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-black text-[#0f172a]">${job.salary.toLocaleString()}</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">per annum</p>
        </div>
      </div>

      {/* Middle Section: Requirements Tags */}
      <div className="flex flex-wrap gap-2 mb-8">
        {job.requirements.map((req, index) => (
          <span key={index} className="text-[10px] font-bold px-3 py-1 bg-slate-100 text-slate-600 rounded-lg border border-slate-200 group-hover:border-emerald-200 group-hover:bg-emerald-50/50 transition-all">
            {req}
          </span>
        ))}
      </div>

      {/* Bottom Section: CTA */}
      <div className="flex items-center justify-between pt-6 border-t border-slate-100">
        <div className="flex items-center gap-2 text-slate-400">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          <span className="text-xs font-bold">{job.location}</span>
        </div>
        <Link 
          to={`/jobs/${job._id}`}
          className="px-6 py-3 bg-[#0f172a] text-white text-xs font-black uppercase tracking-widest rounded-xl hover:bg-emerald-500 hover:text-[#0f172a] transition-all transform active:scale-95"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

export default JobCard;