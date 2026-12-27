import { createSlice } from '@reduxjs/toolkit'

const initialState = {
    userId: null,
    user: null,
    role: null
}

const userSlice = createSlice({
    name: "user",
    initialState,
    reducers: {
        setUser: (state, action) => {
            // Add a check: only destructure if payload is NOT null/undefined
            if (action.payload) {
                const {userId, username, role } = action.payload;
                state.userId = userId;
                state.user = username;
                state.role = role;
            } else {
                // If payload is null, treat it like a logout/clear
                state.user = null;
                state.role = null;
                state.userId = null;
            }
        },
        clearUser: (state) => {
            state.userId = null;
            state.user = null;
            state.role = null;
            
        }
    }
})

export const { setUser, clearUser } = userSlice.actions
export default userSlice.reducer