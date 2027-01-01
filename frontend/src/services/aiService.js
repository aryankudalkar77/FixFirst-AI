
const API_URL = "/api/ai";

const MAX_ATTEMPTS = 3;

const wait = (milliseconds) =>
    new Promise((resolve) => setTimeout(resolve, milliseconds));

// Shared API request with retry handling
const makeAIRequest = async (endpoint, requestData) => {
    let lastError;

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
        try {
            const response = await fetch(`${API_URL}/${endpoint}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(requestData)
            });

            let data;

            try {
                data = await response.json();
            } catch {
                throw new Error("The server returned an invalid response.");
            }

            if (!response.ok) {
                const error = new Error(
                    data.message || "AI request failed."
                );

                error.status = response.status;
                throw error;
            }

            return data;

        } catch (error) {
            lastError = error;

            const isTemporaryServerError = error.status === 503;

            const isNetworkError =
                error instanceof TypeError && !error.status;

            const shouldRetry =
                isTemporaryServerError || isNetworkError;

            if (!shouldRetry || attempt === MAX_ATTEMPTS) {
                throw error;
            }

            // Progressive delay: 1 second, then 2 seconds
            await wait(1000 * Math.pow(2, attempt - 1));
        }
    }

    throw lastError;
};

// STEP 1: Analyze problem and decide whether another question is needed
export const chatDiagnosis = async (
    device,
    problem,
    conversation = []
) => {
    return makeAIRequest("conversation", {
        device,
        problem,
        conversation
    });
};

// STEP 2: Generate the final diagnostic report
export const generateDiagnosisReport = async (
    device,
    problem,
    conversation = [],
    issue
) => {
    return makeAIRequest("generate-report", {
        device,
        problem,
        conversation,
        issue
    });
};
