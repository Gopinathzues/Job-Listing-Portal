import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import jobService from './jobService';

const initialState = {
    jobs: [],          // All jobs (for public view)
    myJobs: [],        // Jobs posted by the logged-in employer
    singleJob: null,   // 👈 ADDED: For the Job Details page
    isError: false,
    isSuccess: false,
    isLoading: false,
    message: '',
};

// --- Async Thunks ---

// 👈 NEW: Get single job by ID (This fixes your error)
export const getJobById = createAsyncThunk(
    'jobs/getOne',
    async (id, thunkAPI) => {
        try {
            // This assumes your jobService has a getJob method
            return await jobService.getJob(id); 
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const createJob = createAsyncThunk(
    'jobs/create',
    async (jobData, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user?.token; // Added .user safely
            return await jobService.createJob(jobData, token);
        } catch (error) {
            const message = error?.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const getJobs = createAsyncThunk('jobs/getAll', async (_, thunkAPI) => {
    try {
        return await jobService.getJobs();
    } catch (error) {
        const message = error.response?.data?.message || error.message;
        return thunkAPI.rejectWithValue(message);
    }
});

export const getMyJobs = createAsyncThunk(
    'jobs/getMy',
    async (_, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token;
            return await jobService.getMyJobs(token);
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

export const deleteJob = createAsyncThunk(
    'jobs/delete',
    async (id, thunkAPI) => {
        try {
            const token = thunkAPI.getState().auth.user.token;
            return await jobService.deleteJob(id, token);
        } catch (error) {
            const message = error.response?.data?.message || error.message;
            return thunkAPI.rejectWithValue(message);
        }
    }
);

// --- Slice Definition ---

export const jobSlice = createSlice({
    name: 'job',
    initialState,
    reducers: {
        reset: (state) => {
            state.isLoading = false;
            state.isError = false;
            state.isSuccess = false;
            state.message = '';
            state.singleJob = null; // Clear details on reset
        }, 
    },
    extraReducers: (builder) => {
        builder
            // 👈 NEW: GET SINGLE JOB CASES
            .addCase(getJobById.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getJobById.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.singleJob = action.payload;
            })
            .addCase(getJobById.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // CREATE JOB
            .addCase(createJob.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(createJob.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.myJobs.push(action.payload); 
            })
            .addCase(createJob.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // GET ALL JOBS
            .addCase(getJobs.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getJobs.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.jobs = action.payload;
            })
            .addCase(getJobs.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // GET MY JOBS
            .addCase(getMyJobs.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(getMyJobs.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.myJobs = action.payload;
            })
            .addCase(getMyJobs.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })
            // DELETE JOB
            .addCase(deleteJob.pending, (state) => {
                state.isLoading = true;
            })
            .addCase(deleteJob.fulfilled, (state, action) => {
                state.isLoading = false;
                state.isSuccess = true;
                state.myJobs = state.myJobs.filter(
                    (job) => job._id !== action.meta.arg // Safer to use meta.arg for IDs
                );
            })
            .addCase(deleteJob.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { reset } = jobSlice.actions;
export default jobSlice.reducer;