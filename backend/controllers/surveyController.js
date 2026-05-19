const mongoose = require("mongoose");
const Exam = require("../models/Exam");
const SurveyResponse = require("../models/SurveyResponse");
const Question = require("../models/Question");
const Assignment = require("../models/ExamAssignment");
const Attempt = require("../models/Attempt");
const asyncHandler = require("../utils/asyncHandler");

const checkAssigned = async (examId, studentId) => {
  return Assignment.findOne({ examId, studentId });
};

const BEFORE_SURVEY_TEMPLATE = [
  {
    questionKey: "name",
    questionText: "Enter your name",
    type: "text",
    required: true,
  },
  {
    questionKey: "age",
    questionText: "Enter your age",
    type: "number",
    required: true,
  },
  {
    questionKey: "gender",
    questionText: "Select your gender",
    type: "singleChoice",
    required: true,
    options: ["Male", "Female", "Other", "Prefer not to say"],
  },
  {
    questionKey: "qualification",
    questionText: "Select your qualification",
    type: "singleChoice",
    required: true,
    options: [
      "School Student",
      "Diploma",
      "Undergraduate",
      "Postgraduate",
      "Other",
    ],
  },
  {
    questionKey: "learningSource",
    questionText: "From where did you learn for this exam? (Select all that apply)",
    type: "multiChoice",
    required: true,
    options: [
      "YouTube",
      "Textbook",
      "Classroom",
      "Online Course",
      "Notes",
      "Friends",
      "Self Study",
      "Other",
    ],
  },
  {
    questionKey: "syllabusCoverage",
    questionText: "How much syllabus did you cover?",
    type: "singleChoice",
    required: true,
    options: ["0-25%", "26-50%", "51-75%", "76-100%"],
  },
  {
    questionKey: "preparationTime",
    questionText: "How much time did you spend preparing?",
    type: "singleChoice",
    required: true,
    options: [
      "Less than 1 hour",
      "1-3 hours",
      "3-6 hours",
      "More than 6 hours",
    ],
  },
  {
    questionKey: "confidenceLevel",
    questionText: "How confident are you before starting the exam?",
    type: "rating",
    required: true,
    options: ["1", "2", "3", "4", "5"],
  },
];

const AFTER_SURVEY_TEMPLATE = [
  {
    questionKey: "overallDifficulty",
    questionText: "How difficult was the exam overall?",
    type: "singleChoice",
    required: true,
    options: ["Very Easy", "Easy", "Moderate", "Difficult", "Very Difficult"],
  },
  {
    questionKey: "timeSufficient",
    questionText: "Was the exam duration sufficient?",
    type: "singleChoice",
    required: true,
    options: ["Yes", "No", "Almost enough"],
  },
  {
    questionKey: "questionClarity",
    questionText: "Were the questions clear and understandable?",
    type: "rating",
    required: true,
    options: ["1", "2", "3", "4", "5"],
  },
  {
    questionKey: "workAreaUseful",
    questionText: "Was the work area useful?",
    type: "singleChoice",
    required: true,
    options: ["Yes", "No", "Did not use it"],
  },
  {
    questionKey: "overallFeedback",
    questionText: "Write your overall feedback about the exam",
    type: "textarea",
    required: false,
  },
];

const getAnswerValue = (answers, key) => {
  const item = answers.find((answer) => answer.questionKey === key);
  return item ? item.answer : null;
};

const countByValue = (items) => {
  const map = {};

  items.forEach((value) => {
    const key = value || "Not answered";
    map[key] = (map[key] || 0) + 1;
  });

  return Object.entries(map).map(([name, value]) => ({
    name,
    value,
  }));
};

exports.getBeforeSurvey = asyncHandler(async (req, res) => {
  const { examId } = req.params;

  const assigned = await checkAssigned(examId, req.user._id);

  if (!assigned) {
    return res.status(403).json({ message: "Exam not assigned" });
  }

  const existing = await SurveyResponse.findOne({
    examId,
    studentId: req.user._id,
    surveyType: "before",
  }).lean();

  res.json({
    surveyType: "before",
    alreadySubmitted: Boolean(existing),
    questions: BEFORE_SURVEY_TEMPLATE,
  });
});

exports.submitBeforeSurvey = asyncHandler(async (req, res) => {
  const { examId } = req.params;

  const assigned = await checkAssigned(examId, req.user._id);

  if (!assigned) {
    return res.status(403).json({ message: "Exam not assigned" });
  }

  const existing = await SurveyResponse.findOne({
    examId,
    studentId: req.user._id,
    surveyType: "before",
  }).lean();

  if (existing) {
    return res.status(400).json({ message: "Before exam survey already submitted" });
  }

  const answers = req.body.answers || [];

  const requiredKeys = BEFORE_SURVEY_TEMPLATE.filter((q) => q.required).map(
    (q) => q.questionKey
  );

  const submittedKeys = answers.map((answer) => answer.questionKey);

  const missing = requiredKeys.filter((key) => !submittedKeys.includes(key));

  if (missing.length) {
    return res.status(400).json({
      message: "Please answer all required questions",
      missing,
    });
  }

  const normalizedAnswers = answers.map((answer) => {
    const template = BEFORE_SURVEY_TEMPLATE.find(
      (q) => q.questionKey === answer.questionKey
    );

    return {
      questionKey: answer.questionKey,
      questionText: template?.questionText || answer.questionKey,
      answer: answer.answer,
    };
  });

  const response = await SurveyResponse.create({
    examId,
    studentId: req.user._id,
    surveyType: "before",
    answers: normalizedAnswers,
  });

  res.status(201).json(response);
});

exports.getAfterSurvey = asyncHandler(async (req, res) => {
  const { examId } = req.params;

  const attempt = await Attempt.findOne({
    examId,
    studentId: req.user._id,
  }).lean();

  if (!attempt) {
    return res.status(400).json({
      message: "Submit exam before filling after exam survey",
    });
  }

  const existing = await SurveyResponse.findOne({
    examId,
    studentId: req.user._id,
    surveyType: "after",
  }).lean();

  const questions = await Question.find({ examId })
    .select("questionText options")
    .sort({ createdAt: 1 })
    .lean();

  res.json({
    surveyType: "after",
    alreadySubmitted: Boolean(existing),
    questions: AFTER_SURVEY_TEMPLATE,
    examQuestions: questions,
  });
});

exports.submitAfterSurvey = asyncHandler(async (req, res) => {
  const { examId } = req.params;

  const attempt = await Attempt.findOne({
    examId,
    studentId: req.user._id,
  }).lean();

  if (!attempt) {
    return res.status(400).json({
      message: "Submit exam before filling after exam survey",
    });
  }

  const existing = await SurveyResponse.findOne({
    examId,
    studentId: req.user._id,
    surveyType: "after",
  }).lean();

  if (existing) {
    return res.status(400).json({ message: "After exam survey already submitted" });
  }

  const answers = req.body.answers || [];
  const questionReviews = req.body.questionReviews || [];

  const normalizedAnswers = answers.map((answer) => {
    const template = AFTER_SURVEY_TEMPLATE.find(
      (q) => q.questionKey === answer.questionKey
    );

    return {
      questionKey: answer.questionKey,
      questionText: template?.questionText || answer.questionKey,
      answer: answer.answer,
    };
  });

  const normalizedReviews = questionReviews.map((review) => ({
    questionId: review.questionId,
    difficulty: review.difficulty,
    reviewText: review.reviewText || "",
  }));

  const response = await SurveyResponse.create({
    examId,
    studentId: req.user._id,
    surveyType: "after",
    answers: normalizedAnswers,
    questionReviews: normalizedReviews,
  });

  res.status(201).json(response);
});

exports.getSurveyReport = asyncHandler(async (req, res) => {
  const { examId } = req.params;

  const exam = await Exam.findById(examId).select("createdBy").lean();

  if (!exam) {
    return res.status(404).json({ message: "Exam not found" });
  }

  if (String(exam.createdBy) !== String(req.user._id)) {
    return res.status(403).json({ message: "Not allowed to view this report" });
  }

  const [beforeResponses, afterResponses, questions] = await Promise.all([
    SurveyResponse.find({ examId, surveyType: "before" }).lean(),
    SurveyResponse.find({ examId, surveyType: "after" }).lean(),
    Question.find({ examId }).select("questionText").sort({ createdAt: 1 }).lean(),
  ]);

  const beforeAnswers = beforeResponses.map((response) => response.answers);
  const afterAnswers = afterResponses.map((response) => response.answers);

  const getBeforeValues = (key) =>
    beforeAnswers.map((answers) => getAnswerValue(answers, key));

  const getAfterValues = (key) =>
    afterAnswers.map((answers) => getAnswerValue(answers, key));

  const questionReviewMap = {};

  questions.forEach((question, index) => {
    questionReviewMap[String(question._id)] = {
      questionId: question._id,
      questionNo: index + 1,
      questionText: question.questionText,
      totalReviews: 0,
      difficultyDistribution: [],
      reviews: [],
      difficultyCounter: {},
    };
  });

  afterResponses.forEach((response) => {
    (response.questionReviews || []).forEach((review) => {
      const key = String(review.questionId);

      if (!questionReviewMap[key]) return;

      questionReviewMap[key].totalReviews += 1;

      questionReviewMap[key].difficultyCounter[review.difficulty] =
        (questionReviewMap[key].difficultyCounter[review.difficulty] || 0) + 1;

      if (review.reviewText) {
        questionReviewMap[key].reviews.push(review.reviewText);
      }
    });
  });

  const questionReviewAnalysis = Object.values(questionReviewMap).map((item) => {
    const difficultyDistribution = Object.entries(item.difficultyCounter).map(
      ([name, value]) => ({
        name,
        value,
      })
    );

    delete item.difficultyCounter;

    return {
      ...item,
      difficultyDistribution,
    };
  });

  const report = {
    summary: {
      beforeSurveySubmitted: beforeResponses.length,
      afterSurveySubmitted: afterResponses.length,
    },

    beforeSurvey: {
      gender: countByValue(getBeforeValues("gender")),
      qualification: countByValue(getBeforeValues("qualification")),
      learningSource: countByValue(getBeforeValues("learningSource")),
      syllabusCoverage: countByValue(getBeforeValues("syllabusCoverage")),
      preparationTime: countByValue(getBeforeValues("preparationTime")),
      confidenceLevel: countByValue(getBeforeValues("confidenceLevel")),
      age: getBeforeValues("age").filter(Boolean),
    },

    afterSurvey: {
      overallDifficulty: countByValue(getAfterValues("overallDifficulty")),
      timeSufficient: countByValue(getAfterValues("timeSufficient")),
      questionClarity: countByValue(getAfterValues("questionClarity")),
      workAreaUseful: countByValue(getAfterValues("workAreaUseful")),
      overallFeedback: getAfterValues("overallFeedback").filter(Boolean),
    },

    questionReviewAnalysis,
  };

  res.json(report);
});