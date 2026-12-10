import { configureStore } from "@reduxjs/toolkit";
import pendingFormReducer from "./slices/pendingFormSlice";
import chatReducer from "./slices/chatSlice.js";

export const store = configureStore({
  reducer: {
    pendingForm: pendingFormReducer,
    chatAction: chatReducer,
  },
});
