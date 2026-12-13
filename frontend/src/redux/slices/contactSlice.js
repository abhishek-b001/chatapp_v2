import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  contacts: [],
  onlineUsers: [],
};

const contactSlice = createSlice({
  name: "contacts",
  initialState,
  reducers: {
    setContacts: (state, action) => {
      state.contacts = action.payload;
    },
    acceptContact: (state, action) => {
      const contactId = action.payload;
      const contact = state.contacts.find((c) => c.contact_id === contactId);
      if (contact) {
        contact.contact_status = "accepted";
      }
    },
    rejectContact: (state, action) => {
      const contactId = action.payload;
      state.contacts = state.contacts.filter((c) => c.contact_id !== contactId);
    },
    addContact: (state, action) => {
      const newContact = action.payload;

      // Avoid duplicate contacts
      const alreadyExists = state.contacts.some(
        (contact) => contact.contact_id === newContact.contact_id,
      );

      if (!alreadyExists) {
        state.contacts.unshift(newContact);
      }
    },
    setOnlineUsers: (state, action) => {
      state.onlineUsers = action.payload;
    },

    setUserOnline: (state, action) => {
      const userId = String(action.payload);

      if (!state.onlineUsers.includes(userId)) {
        state.onlineUsers.push(userId);
      }
    },

    setUserOffline: (state, action) => {
      const userId = String(action.payload);

      state.onlineUsers = state.onlineUsers.filter((id) => id !== userId);
    },
  },
});

export const {
  setContacts,
  acceptContact,
  rejectContact,
  addContact,
  setOnlineUsers,
  setUserOnline,
  setUserOffline,
} = contactSlice.actions;
export default contactSlice.reducer;
