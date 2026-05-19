const router = require("express").Router();
const c = require("../controllers/assignmentController");
const protect = require("../middleware/authMiddleware");
const allowRoles = require("../middleware/roleMiddleware");
const validate = require("../middleware/validateRequest");
const { assignmentValidator } = require("../validators/assignmentValidator");

router.post("/exams/:examId/assign", protect, allowRoles("admin"), assignmentValidator, validate, c.assignStudents);
router.get("/exams/:examId/students", protect, allowRoles("admin"), c.getAssignedStudents);

module.exports = router;
