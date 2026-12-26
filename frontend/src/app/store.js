import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "@/app/baseApi";

export const store = configureStore({
    reducer: {
        // This reducer keeps cached responses and request status in state.api.
        [baseApi.reducerPath]: baseApi.reducer
    },
    // Keep Redux Toolkit's default checks alongside the API middleware.
    middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(baseApi.middleware)
});
