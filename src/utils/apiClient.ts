import fetch from "axios";

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://127.0.0.1:8000/";

const axios = fetch.create({
    baseURL: API_BASE_URL,
    headers: {
        "Content-Type": "application/json",
    },
});

const client = async (
    endpoint: string,
    {method, data, headers: customHeaders, ...customConfig}: {
        customConfig?: any,
        headers?: any,
        data?: any,
        method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
    }
) => {
    const accessToken = localStorage.getItem("access_token");
    const tokenHeader: { Authorization?: string } = {};
    if (accessToken) {
        tokenHeader["Authorization"] = `Token ${accessToken}`;
    }

    const config = {
        xsrfHeaderName: "X-CSRFToken",
        xsrfCookieName: "csrftoken",
        url: endpoint,
        method: method ?? "get",
        data: data ?? undefined,
        headers: {
            ...tokenHeader,
            ...customHeaders,
        },
        ...customConfig,
    };

    const response = await axios(config);
    const isResponseOK = response.status >= 200 && response.status < 300;
    if (isResponseOK) {
        return response.data;
    } else {
        return Promise.reject(response.data);
    }
};

export default client;