const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: "Exam", required: true },
    questionText: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctOption: { type: Number, required: true },
    marks: { type: Number, default: 1 },
    difficulty: { type: String, enum: ["easy", "medium", "hard"], default: "easy" },
  },
  { timestamps: true }
);

questionSchema.index({ examId: 1 });

module.exports = mongoose.model("Question", questionSchema);
