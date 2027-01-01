
const API_URL = "/api/diagnoses";

// Save a completed diagnosis
export const saveDiagnosis = async (diagnosisData) => {
    const token = localStorage.getItem("token");

    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(diagnosisData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to save diagnosis");
    }

    return data;
};

// Get logged-in user's diagnosis history
export const getMyDiagnoses = async () => {
    const token = localStorage.getItem("token");

    const response = await fetch(API_URL, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to retrieve diagnosis history");
    }

    return data;
};


export const deleteDiagnosis = async (id) => {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to delete diagnosis");
    }

    return data;
};



 // Submit feedback for a diagnosis
export const submitDiagnosisFeedback = async (id, feedbackData) => {
    const token = localStorage.getItem("token");

    const response = await fetch(`${API_URL}/${id}/feedback`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(feedbackData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to submit feedback");
    }

    return data;
};
