import mongoose from "mongoose";

const resultSchema = new mongoose.Schema(
  {
    student: {
      name: {
        type: String,
        required: true,
      },
      rollNumber: {
        type: String,
        required: true,
      },
      division: {
        type: String,
        required: true,
      },
    },
    answers: {
      type: [Number],
      required: true,
    },
    score: {
      type: Number,
      required: true,
    },
    totalQuestions: {
      type: Number,
      required: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

const Result = mongoose.model("Result", resultSchema);

export default Result;
