import { createSlice } from "@reduxjs/toolkit";

const usersSlice = createSlice({
  name: "users",
  initialState: {
    onlineUsers: [],
    userProfiles: {}, // userId -> profile data
  },
  reducers: {
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },
    addOnlineUser: (state, action) => {
      if (!state.onlineUsers.includes(action.payload)) {
        state.onlineUsers.push(action.payload);
      }
    },
    removeOnlineUser: (state, action) => {
      state.onlineUsers = state.onlineUsers.filter(
        (id) => id !== action.payload
      );
    },
    setUserProfile: (state, action) => {
      const { userId, profile } = action.payload;
      state.userProfiles[userId] = profile;
    },
    clearOnlineUsers: (state) => {
      state.onlineUsers = [];
    },
  },
});

export const {
  setOnlineUsers,
  addOnlineUser,
  removeOnlineUser,
  setUserProfile,
  clearOnlineUsers,
} = usersSlice.actions;

export default usersSlice.reducer;
