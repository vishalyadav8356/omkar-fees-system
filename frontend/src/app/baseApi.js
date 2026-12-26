import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

// Vite makes VITE_ values visible in the browser. Only put public settings here.
const apiUrl = import.meta.env.VITE_API_URL?.trim();

if (!apiUrl) {
    throw new Error("VITE_API_URL is missing. Set it in frontend/.env and restart Vite.");
}

// Future features can add endpoints to this API with baseApi.injectEndpoints().
export const baseApi = createApi({
    reducerPath: "api",
    baseQuery: fetchBaseQuery({
        baseUrl: apiUrl,
        // Allow the browser to send eligible cookies to the backend across origins.
        credentials: "include"
    }),
    endpoints: (builder) => ({
        getHealth: builder.query({
            query: () => ({
                url: "health",
                // A 200 response alone does not confirm that the service is healthy.
                validateStatus: (response, data) =>
                    response.status === 200 && data?.success === true
            })
        })
    })
});

export const { useGetHealthQuery } = baseApi;
