import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "../../api/axios";

// Async thunks for chat operations
export const fetchConversations = createAsyncThunk(
  "chat/fetchConversations",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get("/users/get-all-users");

      if (response.data.success) {
        return (
          response.data.data?.users ||
          response.data.usersList ||
          response.data.users ||
          []
        );
      }

      return rejectWithValue(
        response.data?.message || "Failed to fetch conversations",
      );
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch conversations",
      );
    }
  },
);

const chatSlice = createSlice({
  name: "chat",
  initialState: {
    conversations: [],
    activeChat: null,
    isTyping: false,
    typingUser: null,
    loading: false,
    error: null,
  },
  reducers: {
    setActiveChat: (state, action) => {
      state.activeChat = action.payload;
      state.isTyping = false;
      state.typingUser = null;
    },
    setTypingStatus: (state, action) => {
      const { userId, isTyping } = action.payload;
      state.isTyping = isTyping;
      state.typingUser = isTyping ? userId : null;
    },
    clearTypingStatus: (state) => {
      state.isTyping = false;
      state.typingUser = null;
    },
    updateConversationPreview: (state, action) => {
      const { userId, lastMessage, lastMessageTime } = action.payload;
      const conversation = state.conversations.find((c) => c._id === userId);
      if (conversation) {
        conversation.lastMessage = lastMessage;
        conversation.lastMessageTime = lastMessageTime;
      }
    },
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchConversations.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchConversations.fulfilled, (state, action) => {
        state.loading = false;
        state.conversations = action.payload;
      })
      .addCase(fetchConversations.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  setActiveChat,
  setTypingStatus,
  clearTypingStatus,
  updateConversationPreview,
  clearError,
} = chatSlice.actions;

export default chatSlice.reducer;
