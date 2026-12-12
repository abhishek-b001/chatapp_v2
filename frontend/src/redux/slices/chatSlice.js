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
    addMessage: (state, action) => {
      state.messages.push(action.payload);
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
  addMessage,
  setMessagesLoading,
} = chatSlice.actions;
export default chatSlice.reducer;
