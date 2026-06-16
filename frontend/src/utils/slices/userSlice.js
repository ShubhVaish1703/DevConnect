import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
    name: 'user',
    initialState: {
        user: null,
        isAuthChecked: false,
    },
    reducers: {
        addUser: (state, action) => {
            state.user = action.payload;
        },
        removeUser: (state, action) => {
            state.user = null;
        },
        setAuthChecked: (state, action) => {
            state.isAuthChecked = action.payload;
        },
    }
});

export const { addUser, removeUser, setAuthChecked } = userSlice.actions;

export default userSlice.reducer;