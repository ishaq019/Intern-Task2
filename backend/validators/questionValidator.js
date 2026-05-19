const { body } = require("express-validator");

exports.questionValidator = [
  body("questionText").notEmpty().withMessage("Question text is required"),
  body("options").isArray({ min: 2 }).withMessage("At least 2 options required"),
  body("correctOption").isInt({ min: 0 }).withMessage("Correct option required"),
  body("marks").optional().isInt({ min: 1 }).withMessage("Marks must be valid"),
];
