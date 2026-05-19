const path = require("path");
const { Worker } = require("worker_threads");
const Exam = require("../models/Exam");
const Question = require("../models/Question");
const Attempt = require("../models/Attempt");
const Assignment = require("../models/ExamAssignment");
const examEvents = require("../events/examEvents");
const asyncHandler = require("../utils/asyncHandler");

const TIMER_GRACE_SECONDS = 10;

const runScoreWorker = (questions, answers) =>
  new Promise((resolve, reject) => {
    const worker = new Worker(path.join(__dirname, "../workers/scoreWorker.js"));
    worker.postMessage({ questions, answers });
    worker.on("message", resolve);
    worker.on("error", reject);
  });

const getDeadline = (startedAt, durationMinutes, examEndTime) => {
  const durationDeadline = new Date(
    new Date(startedAt).getTime() + Number(durationMinutes) * 60 * 1000
  );

  const hardExamEnd = new Date(examEndTime);

  return durationDeadline < hardExamEnd ? durationDeadline : hardExamEnd;
};

const getRemainingSeconds = (deadlineAt) =>
  Math.max(0, Math.floor((new Date(deadlineAt).getTime() - Date.now()) / 1000));

const checkAssigned = (examId, studentId) =>
  Assignment.findOne({ examId, studentId });

exports.assignedExams = asyncHandler(async (req, res) => {
  const items = await Assignment.find({ studentId: req.user._id })
    .select("examId createdAt startedAt deadlineAt")
    .populate({
      path: "examId",
      select: "title description duration startTime endTime status createdAt",
    })
    .sort("-createdAt")
    .lean();

  res.json(
    items
      .filter((item) => item.examId)
      .map((item) => ({
        ...item.examId,
        startedAt: item.startedAt,
        deadlineAt: item.deadlineAt,
      }))
  );
});

exports.startExam = asyncHandler(async (req, res) => {
  const { examId } = req.params;

  const assignment = await checkAssigned(examId, req.user._id);
  if (!assignment) {
    return res.status(403).json({ message: "Exam not assigned" });
  }

  const [exam, attempted, questions] = await Promise.all([
    Exam.findById(examId)
      .select("title description duration startTime endTime status createdAt")
      .lean(),

    Attempt.findOne({ examId, studentId: req.user._id })
      .select("_id")
      .lean(),

    Question.find({ examId })
      .select("-correctOption")
      .lean(),
  ]);

  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }

  const now = new Date();

  if (now < exam.startTime || now > exam.endTime) {
    return res.status(400).json({ message: "Exam is not active now" });
  }

  if (attempted) {
    return res.status(400).json({ message: "Already submitted" });
  }

  if (!assignment.startedAt) {
    assignment.startedAt = now;
    assignment.deadlineAt = getDeadline(now, exam.duration, exam.endTime);
    await assignment.save();
  }

  if (now > assignment.deadlineAt) {
    return res.status(400).json({ message: "Exam time is over" });
  }

  res.json({
    exam,
    questions,
    startedAt: assignment.startedAt,
    deadlineAt: assignment.deadlineAt,
    serverTime: now,
    remainingSeconds: getRemainingSeconds(assignment.deadlineAt),
  });
});

exports.submitExam = asyncHandler(async (req, res) => {
  const { examId } = req.params;

  const assignment = await checkAssigned(examId, req.user._id);
  if (!assignment) {
    return res.status(403).json({ message: "Exam not assigned" });
  }

  const [exam, existingAttempt] = await Promise.all([
    Exam.findById(examId).select("duration endTime").lean(),
    Attempt.findOne({ examId, studentId: req.user._id }).select("_id").lean(),
  ]);

  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }

  if (existingAttempt) {
    return res.status(400).json({ message: "Already submitted" });
  }

  const now = new Date();
  const startedAt = assignment.startedAt || now;
  const deadlineAt =
    assignment.deadlineAt || getDeadline(startedAt, exam.duration, exam.endTime);

  const graceDeadline = new Date(
    new Date(deadlineAt).getTime() + TIMER_GRACE_SECONDS * 1000
  );

  if (!assignment.startedAt || !assignment.deadlineAt) {
    assignment.startedAt = startedAt;
    assignment.deadlineAt = deadlineAt;
    await assignment.save();
  }

  if (now > graceDeadline) {
    return res.status(400).json({
      message: "Exam time is over. Submission rejected.",
    });
  }

  const questions = await Question.find({ examId }).lean();

  const questionIds = new Set(
    questions.map((question) => String(question._id))
  );

  const normalizedAnswers = (req.body.answers || [])
    .filter((answer) => questionIds.has(String(answer.questionId)))
    .map((answer) => ({
      questionId: answer.questionId,
      selectedOption:
        answer.selectedOption === null ||
        answer.selectedOption === undefined ||
        answer.selectedOption === ""
          ? null
          : Number(answer.selectedOption),

      isMarkedForReview: Boolean(answer.isMarkedForReview),
      workArea:
        typeof answer.workArea === "string" ? answer.workArea.trim() : "",
    }));

  const serializedQuestions = questions.map((question) => ({
    ...question,
    _id: String(question._id),
    correctOption: Number(question.correctOption),
    marks: Number(question.marks) || 0,
  }));

  const result = await runScoreWorker(serializedQuestions, normalizedAnswers);

  const attempt = await Attempt.create({
    examId,
    studentId: req.user._id,
    answers: normalizedAnswers,
    score: result.score,
    totalMarks: result.totalMarks,
    startedAt,
    deadlineAt,
    submittedAt: now,
    timeTakenSeconds: Math.max(
      0,
      Math.floor((now.getTime() - new Date(startedAt).getTime()) / 1000)
    ),
    autoSubmitted: Boolean(req.body.autoSubmitted),
  });

  examEvents.emit("examSubmitted", {
    examId,
    studentId: req.user._id,
    score: result.score,
  });

  res.status(201).json(attempt);
});