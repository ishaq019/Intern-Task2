const ExamAssignment = require("../models/ExamAssignment");
const Attempt = require("../models/Attempt");
const mongoose = require("mongoose");
const asyncHandler = require("../utils/asyncHandler");

exports.assignStudents = asyncHandler(async (req, res) => {
  const examId = req.params.examId;
  const studentIds = [...new Set(req.body.studentIds.map(String))];

  const [existingAssignments, completedAttempts] = await Promise.all([
    ExamAssignment.find({ examId, studentId: { $in: studentIds } }).select("studentId").lean(),
    Attempt.find({ examId, studentId: { $in: studentIds } }).select("studentId").lean(),
  ]);

  const blockedStudentIds = new Set(
    [...existingAssignments, ...completedAttempts].map((doc) => String(doc.studentId))
  );
  const assignableStudentIds = studentIds.filter((studentId) => !blockedStudentIds.has(studentId));

  if (assignableStudentIds.length) {
    const docs = assignableStudentIds.map((studentId) => ({
      examId,
      studentId,
      assignedBy: req.user._id,
    }));

    await ExamAssignment.bulkWrite(
      docs.map((doc) => ({
        updateOne: {
          filter: { examId: doc.examId, studentId: doc.studentId },
          update: { $setOnInsert: doc },
          upsert: true,
        },
      }))
    );
  }

  const alreadyAssignedCount = blockedStudentIds.size;
  res.status(200).json({
    message: assignableStudentIds.length
      ? alreadyAssignedCount
        ? "Students assigned successfully. Some selected users were already assigned or completed this exam."
        : "Students assigned successfully"
      : "Selected users were already assigned or completed this exam.",
    assignedCount: assignableStudentIds.length,
    alreadyAssignedCount,
  });
});

exports.getAssignedStudents = asyncHandler(async (req, res) => {
  const students = await ExamAssignment.aggregate([
    { $match: { examId: new mongoose.Types.ObjectId(req.params.examId) } },
    { $sort: { createdAt: -1 } },
    {
      $lookup: {
        from: "users",
        let: { studentId: "$studentId" },
        pipeline: [
          { $match: { $expr: { $eq: ["$_id", "$$studentId"] } } },
          { $project: { name: 1, email: 1 } },
        ],
        as: "studentId",
      },
    },
    { $unwind: "$studentId" },
  ]);

  res.json(students);
});
