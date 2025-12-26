import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

const API_BASE = "http://localhost:5000/api/applications";

// --- 1. UNIFIED THUNKS ---

// This matches what JobDetails.jsx is looking for
export const applyToJob = createAsyncThunk(
  "applications/apply",
  async (jobId, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token; 
      if (!token) return thunkAPI.rejectWithValue("No token found. Please login.");
      const applyForJob = applyToJob;

      const config = {
        headers: { Authorization: `Bearer ${token}` },
      };
      
      const response = await axios.post(`${API_BASE}/${jobId}`, {}, config);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);

export const fetchEmployerApplications = createAsyncThunk(
  "applications/fetchEmployer",
  async (_, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token;
      const config = { headers: { Authorization: `Bearer ${token}` } };
      const { data } = await axios.get(`${API_BASE}/employer`, config);
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);
export const getEmployerApps = fetchEmployerApplications;

export const withdrawApplication = createAsyncThunk(
  "applications/withdraw",
  async (appId, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token;
      const { data } = await axios.delete(`${API_BASE}/${appId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      return appId; // Return the ID so we can filter it out of state
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// Get seeker applications
export const getSeekerApplications = createAsyncThunk(
  'applications/getSeeker',
  async (_, thunkAPI) => {
    try {
      // 1. Extract token from the auth slice state
      const token = thunkAPI.getState().auth.user?.token;
      

      if (!token) {
        return thunkAPI.rejectWithValue('No token found');
      }

      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const response = await axios.get('http://localhost:5000/api/applications/me', config);
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || error.message;
      return thunkAPI.rejectWithValue(message);
    }
  }
);
export const updateApplicationStatus = createAsyncThunk(
  "applications/updateStatus",
  async ({ appId, status }, thunkAPI) => {
    try {
      const token = thunkAPI.getState().auth.user?.token;
      const { data } = await axios.put(
        `${API_BASE}/${appId}/status`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      return data;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || error.message);
    }
  }
);

// --- 2. THE SLICE ---

const applicationSlice = createSlice({
  name: "applications",
  initialState: {
    applications: [],   // General list
    employerApps: [],   // Employer dashboard specific
    seekerApps: [],     // Seeker dashboard specific
    isLoading: false,
    isSuccess: false,
    isError: false,
    message: "",
  },
  reducers: {
    reset: (state) => {
      state.isLoading = false;
      state.isSuccess = false;
      state.isError = false;
      state.message = "";
    },
  },
  extraReducers: (builder) => {
    builder
      // Apply to Job
      .addCase(applyToJob.fulfilled, (state, action) => {
        state.isLoading = false;
        state.isSuccess = true;
        state.message = "Application deployed successfully!";
      })
      // Fetch Employer Apps
      .addCase(fetchEmployerApplications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.employerApps = action.payload;
        state.applications = action.payload;
      })
      // Fetch Seeker Apps
      .addCase(getSeekerApplications.fulfilled, (state, action) => {
        state.isLoading = false;
        state.seekerApps = action.payload;
      })
      // Withdraw
      .addCase(withdrawApplication.fulfilled, (state, action) => {
        state.isLoading = false;
        state.seekerApps = state.seekerApps.filter((app) => app._id !== action.payload);
      })
      // Update Status
      .addCase(updateApplicationStatus.fulfilled, (state, action) => {
        state.isLoading = false;
        const updated = action.payload.application || action.payload;
        state.employerApps = state.employerApps.map((app) =>
          app._id === updated._id ? updated : app
        );
      })
      // Global Loading/Error Matchers
      .addMatcher(
        (action) => action.type.endsWith("/pending"),
        (state) => {
          state.isLoading = true;
          state.isError = false;
        }
      )
      .addMatcher(
        (action) => action.type.endsWith("/rejected"),
        (state, action) => {
          state.isLoading = false;
          state.isError = true;
          state.message = action.payload;
        }
      );
  },
});

export const { reset } = applicationSlice.actions;
export default applicationSlice.reducer;