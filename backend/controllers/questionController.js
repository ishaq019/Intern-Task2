const Question = require("../models/Question");
const asyncHandler = require("../utils/asyncHandler");

exports.addQuestion = asyncHandler(async (req, res) => {
  const question = await Question.create({
    ...req.body,
    examId: req.params.examId,
  });
  res.status(201).json(question);
});

exports.getQuestions = asyncHandler(async (req, res) => {
  const questions = await Question.find({ examId: req.params.examId }).lean();
  res.json(questions);
});

exports.updateQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!question) return res.status(404).json({ message: "Question not found" });
  res.json(question);
});

exports.deleteQuestion = asyncHandler(async (req, res) => {
  const question = await Question.findByIdAndDelete(req.params.id);
  if (!question) return res.status(404).json({ message: "Question not found" });
  res.json({ message: "Question deleted" });
});
