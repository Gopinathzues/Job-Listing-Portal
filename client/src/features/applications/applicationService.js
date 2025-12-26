import axios from 'axios';

// ✅ FIX: Change the base URL to the general applications endpoint
const API_URL = "http://localhost:5000/api/applications/";



// Get seeker applications
const getSeekerApplications = async (token) => {
    const config = {
        headers: {
            Authorization: `Bearer ${token}`, //
        },
    };
    
    const response = await axios.get(API_URL + 'me', config);
    return response.data;
};

// Apply to job
const applyToJob = async (applicationData, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.post(API_URL, applicationData, config);
  return response.data;
};

// Employer gets applications for their jobs
const getEmployerApplications = async (token) => {
    const config = {
    headers: {
    Authorization: `Bearer ${token}`,
    },
};
  // IMPORTANT: no extra slash, no employerId
    const res = await axios.get(`${API_URL}employer`, config);
    return res.data;
};

// Employer updates application status

const updateApplicationStatus = async (applicationId, status, token) => {
  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const response = await axios.put(
    `http://localhost:5000/api/applications/${applicationId}`,
    { status },
    config
  );

  return response.data;
};
const applicationService = {
    getSeekerApplications,
    applyToJob,
    getEmployerApplications,
    updateApplicationStatus,
};

export default applicationService;