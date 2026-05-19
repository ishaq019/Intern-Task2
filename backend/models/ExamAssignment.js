const mongoose = require("mongoose");

const assignmentSchema = new mongoose.Schema(
  {
    examId: { type: mongoose.Schema.Types.ObjectId, ref: "Exam", required: true },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },

    startedAt: Date,
    deadlineAt: Date,
  },
  { timestamps: true }
);

assignmentSchema.index({ examId: 1, studentId: 1 }, { unique: true });
assignmentSchema.index({ studentId: 1, createdAt: -1 });

module.exports = mongoose.model("ExamAssignment", assignmentSchema);