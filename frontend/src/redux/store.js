import { configureStore } from "@reduxjs/toolkit";
import pendingFormReducer from "./slices/pendingFormSlice";

export const store = configureStore({
    reducer: {
        pendingForm: pendingFormReducer
    }
});