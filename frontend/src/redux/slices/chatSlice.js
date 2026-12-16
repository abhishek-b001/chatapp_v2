import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  myProfile: null,
  messages: [],
  receipent: null,
  messagesLoading: false,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setMyself: (state, action) => {
      state.myProfile = action.payload;
    },
    setMessages: (state, action) => {
      state.messages = action.payload;
    },
    setReceipent: (state, action) => {
      state.receipent = action.payload;
    },
    updateMyProfile: (state, action) => {
      if (String(state.myProfile?._id) !== String(action.payload.userId)) return;

      state.myProfile.fullname = action.payload.fullname;
      state.myProfile.about = action.payload.about;
      state.myProfile.photo = action.payload.photo;
    },
    updateSelectedContact: (state, action) => {
      if (
        String(state.receipent?.contact_id) !== String(action.payload.userId)
      ) {
        return;
      }

      state.receipent.contact_fullname = action.payload.fullname;
      state.receipent.contact_about = action.payload.about;
      state.receipent.contact_photo = action.payload.photo;
    },
    markContactDeleted: (state, action) => {
      if (String(state.receipent?.contact_id) !== String(action.payload)) return;

      state.receipent.accountDeleted = true;
      state.receipent.contact_photo = null;
      state.messages = [];
      state.messagesLoading = false;
    },
    addMessage: (state, action) => {
      const messageExists = state.messages.some(
        (message) => String(message._id) === String(action.payload._id),
      );

      if (!messageExists) {
        state.messages.push(action.payload);
      }
    },
    setMessagesLoading: (state, action) => {
      state.messagesLoading = action.payload;
    },
  },
});

export const {
  setMyself,
  setMessages,
  setReceipent,
  updateMyProfile,
  updateSelectedContact,
  markContactDeleted,
  addMessage,
  setMessagesLoading,
} = chatSlice.actions;
export default chatSlice.reducer;
