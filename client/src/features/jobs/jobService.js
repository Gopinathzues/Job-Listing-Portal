import axios from 'axios';

// The base URL for your job endpoints
const API_URL = "http://localhost:5000/api/jobs/";;

// Create new job
const createJob = async (jobData, token) => {
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    // POST request to /api/jobs/
    const response = await axios.post(API_URL, jobData, config);

    return response.data;
};

// Get all jobs (for seekers/public)
const getJobs = async () => {
    // GET request to /api/jobs/
    const response = await axios.get(API_URL);

    return response.data;
};

// Get employer-specific jobs (for the dashboard)
const getMyJobs = async (token) => {
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };
    
    // GET request to /api/jobs/myjobs
    const response = await axios.get(API_URL + 'myjobs', config);

    return response.data;
};
const getJob = async (id) => {
    const response = await axios.get('/api/jobs/' + id);
    return response.data;
};


// Delete job
const deleteJob = async (jobId, token) => {
    const config = {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    };

    // DELETE request to /api/jobs/:jobId
    const response = await axios.delete(API_URL + jobId, config);

    return response.data;
};


const jobService = {
    createJob,
    getJobs,
    getMyJobs,
    deleteJob,
    getJob,
};

export default jobService;