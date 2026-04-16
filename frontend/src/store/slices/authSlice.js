import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../api/axios";

// Async thunks for auth operations
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async ({ identifier, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post("/users/login", {
        identifier,
        password,
      });

      if (response.data?.success) {
        const userData = response.data.user;
        const token = response.data.token || null;

        // Store to localStorage
        const store = token ? { user: userData, token } : { user: userData };
        localStorage.setItem("chat-user", JSON.stringify(store));

        // Set auth header
        if (token) {
          axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        }

        return {
          user: userData,
          token: token,
          message: response.data.message,
        };
      }

      return rejectWithValue(response.data?.message || "Login failed");
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Login failed");
    }
  }
);

export const signupUser = createAsyncThunk(
  "auth/signupUser",
  async ({ fullname, username, email, password }, { rejectWithValue }) => {
    try {
      const response = await axios.post("/users/signup", {
        fullname,
        username,
        email,
        password,
      });

      if (response.data?.success) {
        const userData = response.data.user;
        const token = response.data.token || null;

        // Store to localStorage
        const store = token ? { user: userData, token } : { user: userData };
        localStorage.setItem("chat-user", JSON.stringify(store));

        // Set auth header
        if (token) {
          axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        }

        return {
          user: userData,
          token: token,
          message: response.data.message,
        };
      }

      return rejectWithValue(response.data?.message || "Signup failed");
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Signup failed");
    }
  }
);

export const updateProfile = createAsyncThunk(
  "auth/updateProfile",
  async (profileData, { rejectWithValue }) => {
    try {
      const response = await axios.put("/users/update-profile", profileData);

      if (response.data?.success) {
        const updatedUser = response.data.user;

        // Update localStorage
        const raw = localStorage.getItem("chat-user");
        let store = { user: updatedUser };
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.token) store.token = parsed.token;
        }
        localStorage.setItem("chat-user", JSON.stringify(store));

        return {
          user: updatedUser,
          message: response.data.message,
        };
      }

      return rejectWithValue(response.data?.message || "Update failed");
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || "Update failed");
    }
  }
);

export const initializeAuth = createAsyncThunk(
  "auth/initialize",
  async (_, { rejectWithValue }) => {
    try {
      const raw = localStorage.getItem("chat-user");
      if (raw) {
        const parsed = JSON.parse(raw);
        const user = parsed.user || parsed;
        const token = parsed.token || null;

        if (token) {
          axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        }

        return {
          user,
          token,
        };
      }
      return null;
    } catch (err) {
      console.error("Error initializing auth:", err);
      localStorage.removeItem("chat-user");
      return rejectWithValue("Failed to initialize auth");
    }
  }
);

const authSlice = createSlice({
  name: "auth",
  initialState: {
    user: null,
    token: null,
    isAuthenticated: false,
    loading: true, // Start as loading while initializing
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.error = null;
      localStorage.removeItem("chat-user");
      delete axios.defaults.headers.common["Authorization"];
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Login cases
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
      });

    // Signup cases
    builder
      .addCase(signupUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
        state.token = action.payload.token;
        state.isAuthenticated = true;
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.isAuthenticated = false;
      });

    // Update profile cases
    builder
      .addCase(updateProfile.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload.user;
      })
      .addCase(updateProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });

    // Initialize auth cases
    builder
      .addCase(initializeAuth.pending, (state) => {
        state.loading = true;
      })
      .addCase(initializeAuth.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload) {
          state.user = action.payload.user;
          state.token = action.payload.token;
          state.isAuthenticated = true;
        }
      })
      .addCase(initializeAuth.rejected, (state) => {
        state.loading = false;
        state.isAuthenticated = false;
      });
  },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
