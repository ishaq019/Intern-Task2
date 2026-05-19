const express = require("express");
const {
  getBeforeSurvey,
  submitBeforeSurvey,
  getAfterSurvey,
  submitAfterSurvey,
  getSurveyReport,
} = require("../controllers/surveyController");

const protect = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
  "/student/exams/:examId/before-survey",
  protect,
  allowRoles("student"),
  getBeforeSurvey
);

router.post(
  "/student/exams/:examId/before-survey",
  protect,
  allowRoles("student"),
  submitBeforeSurvey
);

router.get(
  "/student/exams/:examId/after-survey",
  protect,
  allowRoles("student"),
  getAfterSurvey
);

router.post(
  "/student/exams/:examId/after-survey",
  protect,
  allowRoles("student"),
  submitAfterSurvey
);

router.get(
  "/admin/exams/:examId/survey-report",
  protect,
  allowRoles("admin"),
  getSurveyReport
);

module.exports = router;