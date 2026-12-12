import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  contacts: [],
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
  },
});

export const { setContacts, acceptContact, rejectContact } =
  contactSlice.actions;
export default contactSlice.reducer;
