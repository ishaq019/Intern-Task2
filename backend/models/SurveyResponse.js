const mongoose = require("mongoose");

const surveyAnswerSchema = new mongoose.Schema(
  {
    questionKey: { type: String, required: true },
    questionText: { type: String, required: true },
    answer: { type: mongoose.Schema.Types.Mixed, required: true },
  },
  { _id: false }
);

const questionReviewSchema = new mongoose.Schema(
  {
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Question",
      required: true,
    },
    difficulty: {
      type: String,
      enum: ["Very Easy", "Easy", "Moderate", "Difficult", "Very Difficult"],
      required: true,
    },
    reviewText: {
      type: String,
      default: "",
      trim: true,
      maxlength: 1000,
    },
  },
  { _id: false }
);

const surveyResponseSchema = new mongoose.Schema(
  {
    examId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: true,
    },

    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    surveyType: {
      type: String,
      enum: ["before", "after"],
      required: true,
    },

    answers: [surveyAnswerSchema],

    questionReviews: [questionReviewSchema],

    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

surveyResponseSchema.index(
  { examId: 1, studentId: 1, surveyType: 1 },
  { unique: true }
);

surveyResponseSchema.index({ examId: 1, surveyType: 1 });

module.exports = mongoose.model("SurveyResponse", surveyResponseSchema);