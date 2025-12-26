import React, { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchEmployerApplications,
  updateApplicationStatus,
  getStatusColor,
} from "../features/applications/applicationSlice";

const statusOptions = ["pending", "reviewed", "interview", "hired", "rejected"];

const EmployerApplicationList = () => {
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);

  const {
    employerApps: applications,
    loading: isLoading,
    error: isError,
    message,
  } = useSelector((state) => state.applications);

  useEffect(() => {
  // Only fetch if the role is confirmed to prevent 403 errors
  if (user && user.role?.toLowerCase() === "employer") {
    dispatch(fetchEmployerApplications());
  }
}, [user, dispatch]);

  const handleStatusChange = (applicationId, newStatus) => {
    const currentApp = (applications || []).find(
      (app) => app._id === applicationId
    );
    if (!currentApp || newStatus === currentApp.status) return;

    dispatch(updateApplicationStatus({ appId: app._id, 
  status: 'accepted' }));
  };

  const applicationsByJob = useMemo(() => {
    return (applications || []).reduce((acc, application) => {
      const jobId = application.job?._id;
      const jobTitle = application.job?.position || "Job Not Found";

      if (!jobId) return acc;

      if (!acc[jobId]) {
        acc[jobId] = {
          title: jobTitle,
          list: [],
        };
      }
      acc[jobId].list.push(application);
      return acc;
    }, {});
  }, [applications]);

  if (isLoading) {
    return <p className="text-blue-600 font-medium">Loading applications...</p>;
  }

  if (isError) {
    return (
      <p className="text-red-500 font-medium">
        Error loading applications: {message}
      </p>
    );
  }

  const jobIds = Object.keys(applicationsByJob);
  const getStatusColor = (status) => {
  switch (status) {
    case 'accepted': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
    case 'rejected': return 'bg-rose-100 text-rose-700 border-rose-200';
    default: return 'bg-blue-100 text-blue-700 border-blue-200';
  }
};
  return (
    <div className="space-y-6">
      <h3 className="text-2xl font-bold text-gray-800 border-b pb-3">
        Applicant Tracking ({(applications || []).length} Total Applicants)
      </h3>

      {jobIds.length === 0 ? (
        <p className="text-gray-600">
          No applications received yet for your active jobs.
        </p>
      ) : (
        <div className="space-y-8">
          {jobIds.map((jobId) => (
            <div
              key={jobId}
              className="bg-white p-6 rounded-lg shadow-xl border border-gray-100"
            >
              <h4 className="text-xl font-semibold text-gray-900 mb-4 border-b pb-2">
                Applicants for: {applicationsByJob[jobId].title}
                <span className="text-sm font-normal text-gray-500 ml-2">
                  ({applicationsByJob[jobId].list.length})
                </span>
              </h4>

              <div className="space-y-4">
                {applicationsByJob[jobId].list.map((application) => (
                  <div
                    key={application._id}
                    className="p-4 border border-gray-200 rounded-lg flex justify-between items-center transition duration-150 hover:bg-gray-50"
                  >
                    <div>
                      <p className="text-lg font-medium text-gray-800">
                        Applicant:{" "}
                        {application.applicant?.name ||
                          application.applicant?.email ||
                          "N/A"}
                      </p>
                      <p className="text-sm text-gray-500">
                        Applied On:{" "}
                        {new Date(application.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="flex items-center space-x-4">
                      <select
                        value={application.status}
                        onChange={(e) =>
                          handleStatusChange(application._id, e.target.value)
                        }
                        className={`p-2 border rounded-lg text-sm font-semibold capitalize transition duration-150 ${
                          application.status === "pending"
                            ? "bg-yellow-100 border-yellow-300 text-yellow-800"
                            : application.status === "hired"
                            ? "bg-green-100 border-green-300 text-green-800"
                            : application.status === "rejected"
                            ? "bg-red-100 border-red-300 text-red-800"
                            : "bg-blue-100 border-blue-300 text-blue-800"
                        }`}
                      >
                        {statusOptions.map((status) => (
                          <option key={status} value={status}>
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                          </option>
                        ))}
                      </select>

                      <button className="text-blue-500 hover:text-blue-700 text-sm font-medium">
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EmployerApplicationList;
