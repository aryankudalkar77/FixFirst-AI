
const API_URL = "/api/admin";

// Fetch Admin Dashboard Analytics
export const getAdminAnalytics = async () => {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/analytics`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to fetch admin analytics."
        );
    }

    return data;
};

// Fetch All Registered Users
export const getAllUsers = async () => {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/users`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to fetch users."
        );
    }

    return data;
};

// Enable or Disable User Account
export const updateUserStatus = async (userId, isActive) => {
    const token = localStorage.getItem("token");

    const response = await fetch(
        `${API_URL}/users/${userId}/status`,
        {
            method: "PATCH",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({ isActive })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to update user status."
        );
    }

    return data;
};

// Delete User Account
export const deleteUser = async (userId) => {
    const token = localStorage.getItem("token");

    const response = await fetch(
        `${API_URL}/users/${userId}`,
        {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to delete user."
        );
    }

    return data;
};

// Get All Feedback with Pagination
export const getAllFeedback = async (page = 1, limit = 10) => {
    const token = localStorage.getItem("token");

    const response = await fetch(
        `${API_URL}/feedback?page=${page}&limit=${limit}`,
        {
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to retrieve feedback."
        );
    }

    return data;
};
