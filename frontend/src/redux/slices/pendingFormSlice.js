import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    data: null
};

const pendingFormSlice = createSlice({
    name: "pendingForm",
    initialState,

    reducers: {
        setPendingForm: (state, action) => {
            state.data = action.payload;
        },

        clearPendingForm: (state) => {
            state.data = null;
        }
    }
});

export const { setPendingForm, clearPendingForm } = pendingFormSlice.actions;

export default pendingFormSlice.reducer;