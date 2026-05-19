const Exam = require("../models/Exam");
const asyncHandler = require("../utils/asyncHandler");

exports.createExam = asyncHandler(async (req, res) => {
  const exam = await Exam.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json(exam);
});

exports.getExams = asyncHandler(async (req, res) => {
  const exams = await Exam.find({ createdBy: req.user._id })
    .sort("-createdAt")
    .lean();
  res.json(exams);
});

exports.getExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findById(req.params.id).lean();
  if (!exam) return res.status(404).json({ message: "Exam not found" });
  res.json(exam);
});

exports.updateExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findOneAndUpdate(
    { _id: req.params.id, createdBy: req.user._id },
    req.body,
    { new: true, runValidators: true }
  );
  if (!exam) return res.status(404).json({ message: "Exam not found" });
  res.json(exam);
});

exports.deleteExam = asyncHandler(async (req, res) => {
  const exam = await Exam.findOneAndDelete({ _id: req.params.id, createdBy: req.user._id });
  if (!exam) return res.status(404).json({ message: "Exam not found" });
  res.json({ message: "Exam deleted" });
});
