import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  myProfile: null,
  contacts: [],
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    setMyself: (state, action) => {
      state.myProfile = action.payload;
    },
    setContacts: (state, action) => {
      state.contacts = action.payload;
    },
  },
});

export const { setMyself, setContacts } = chatSlice.actions;
export default chatSlice.reducer;
