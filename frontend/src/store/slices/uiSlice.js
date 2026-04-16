import { createSlice } from "@reduxjs/toolkit";

const uiSlice = createSlice({
  name: "ui",
  initialState: {
    notifications: [],
    modals: {
      profileSettings: false,
      imageUpload: false,
    },
    loading: {
      fetchingMessages: false,
      sendingMessage: false,
    },
  },
  reducers: {
    addNotification: (state, action) => {
      const { id, message, type, duration } = action.payload;
      state.notifications.push({
        id: id || Date.now(),
        message,
        type: type || "info", // 'success', 'error', 'info', 'warning'
        duration: duration || 3000,
      });
    },
    removeNotification: (state, action) => {
      state.notifications = state.notifications.filter(
        (n) => n.id !== action.payload
      );
    },
    clearNotifications: (state) => {
      state.notifications = [];
    },
    setModalOpen: (state, action) => {
      const { modal, isOpen } = action.payload;
      if (modal in state.modals) {
        state.modals[modal] = isOpen;
      }
    },
    setLoadingState: (state, action) => {
      const { key, value } = action.payload;
      if (key in state.loading) {
        state.loading[key] = value;
      }
    },
  },
});

export const {
  addNotification,
  removeNotification,
  clearNotifications,
  setModalOpen,
  setLoadingState,
} = uiSlice.actions;

export default uiSlice.reducer;
