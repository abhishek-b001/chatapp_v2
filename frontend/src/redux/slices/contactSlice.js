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
      state.contacts = [...action.payload].sort(
        (a, b) =>
          new Date(b.lastMessageAt || 0).getTime() -
          new Date(a.lastMessageAt || 0).getTime(),
      );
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
    updateContactProfile: (state, action) => {
      const { userId, fullname, about, photo } = action.payload;
      const contact = state.contacts.find(
        (item) => String(item.contact_id) === String(userId),
      );

      if (contact) {
        contact.contact_fullname = fullname;
        contact.contact_about = about;
        contact.contact_photo = photo;
      }
    },
    removeContact: (state, action) => {
      const userId = String(action.payload);
      state.contacts = state.contacts.filter(
        (contact) => String(contact.contact_id) !== userId,
      );
      state.onlineUsers = state.onlineUsers.filter((id) => id !== userId);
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
    updateContactActivity: (state, action) => {
      const { contactId, message, incrementUnread = false } = action.payload;
      const contact = state.contacts.find(
        (item) => String(item.contact_id) === String(contactId),
      );

      if (!contact) return;

      contact.lastMessageAt = message.createdAt;
      contact.lastMessage = {
        text: message.text,
        image: message.image,
        senderId: message.senderId,
      };

      if (incrementUnread) {
        contact.unreadCount = (contact.unreadCount || 0) + 1;
      }

      state.contacts.sort(
        (a, b) =>
          new Date(b.lastMessageAt || 0).getTime() -
          new Date(a.lastMessageAt || 0).getTime(),
      );
    },
    clearUnreadCount: (state, action) => {
      const contact = state.contacts.find(
        (item) => String(item.contact_id) === String(action.payload),
      );

      if (contact) contact.unreadCount = 0;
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
  updateContactProfile,
  removeContact,
  addContact,
  updateContactActivity,
  clearUnreadCount,
  setOnlineUsers,
  setUserOnline,
  setUserOffline,
} = contactSlice.actions;
export default contactSlice.reducer;
