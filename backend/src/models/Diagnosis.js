
const mongoose = require("mongoose");

const diagnosisSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        device: {
            type: String,
            enum: ["laptop", "smartphone", "network"],
            required: true
        },

        problem: {
            type: String,
            required: true,
            trim: true
        },

        conversation: [
            {
                question: {
                    type: String,
                    required: true
                },

                answer: {
                    type: String,
                    required: true
                }
            }
        ],

        issue: {
            type: String,
            required: true
        },

        report: {
            type: mongoose.Schema.Types.Mixed,
            required: true
        },

        feedback: {
            rating: {
                type: Number,
                min: 1,
                max: 5
            },

            wasHelpful: {
                type: Boolean
            },

            comment: {
                type: String,
                trim: true,
                maxlength: 500
            },

            submittedAt: {
                type: Date
            }
        }
    },
    {
        timestamps: true
    }
);

const Diagnosis = mongoose.model("Diagnosis", diagnosisSchema);

module.exports = Diagnosis;
