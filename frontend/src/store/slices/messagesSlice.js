import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../api/axios";

// Async thunks for message operations
export const fetchMessages = createAsyncThunk(
  "messages/fetchMessages",
  async (selectedUserId, { rejectWithValue }) => {
    if (!selectedUserId) {
      return [];
    }

    try {
      const response = await axios.get(
        `/messages/get-messages/${selectedUserId}`
      );

      if (response.data?.success) {
        return response.data.messages || [];
      }

      return rejectWithValue(
        response.data?.message || "Failed to fetch messages"
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch messages"
      );
    }
  }
);

export const sendMessage = createAsyncThunk(
  "messages/sendMessage",
  async ({ receiverId, text }, { rejectWithValue }) => {
    try {
      const response = await axios.post("/messages/send-messages", {
        receiverId,
        text,
      });

      if (response.data.success) {
        return response.data.newMessage;
      }

      return rejectWithValue(
        response.data?.message || "Failed to send message"
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to send message"
      );
    }
  }
);

const messagesSlice = createSlice({
  name: "messages",
  initialState: {
    list: [],
    loading: false,
    error: null,
    currentChatId: null,
  },
  reducers: {
    addMessage: (state, action) => {
      // Check if message already exists to prevent duplicates
      const exists = state.list.some((msg) => msg._id === action.payload._id);
      if (!exists) {
        state.list.push(action.payload);
      }
    },
    setMessages: (state, action) => {
      state.list = action.payload;
    },
    clearMessages: (state) => {
      state.list = [];
      state.currentChatId = null;
      state.error = null;
    },
    setCurrentChatId: (state, action) => {
      state.currentChatId = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    // Fetch messages cases
    builder
      .addCase(fetchMessages.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMessages.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })
      .addCase(fetchMessages.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.list = [];
      });

    // Send message cases
    builder
      .addCase(sendMessage.pending, (state) => {
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        // Check if message already exists (from socket)
        const exists = state.list.some((msg) => msg._id === action.payload._id);
        if (!exists) {
          state.list.push(action.payload);
        }
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.error = action.payload;
      });
  },
});

export const {
  addMessage,
  setMessages,
  clearMessages,
  setCurrentChatId,
  clearError,
} = messagesSlice.actions;

export default messagesSlice.reducer;
