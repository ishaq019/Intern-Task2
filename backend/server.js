require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const errorHandler = require("./middleware/errorMiddleware");
const surveyRoutes = require("./routes/surveyRoutes");

const app = express();

const startServer = async () => {
  try {
    await connectDB();
// Reflect request origin to support dev servers using localhost or 127.0.0.1
app.use(
	cors({
		origin: (origin, callback) => callback(null, true),
		credentials: true,
	})
);
app.use(express.json());

app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/exams", require("./routes/examRoutes"));
app.use("/api", require("./routes/questionRoutes"));
app.use("/api", require("./routes/assignmentRoutes"));
app.use("/api/student", require("./routes/attemptRoutes"));
app.use("/api/reports", require("./routes/reportRoutes"));
app.use("/api/surveys", surveyRoutes);

app.get("/", (req, res) => res.send("Quiz Exam API running"));
app.use(errorHandler);

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`Server running on ${PORT}`));
  } catch (err) {
    console.error("Failed to start server:", err.message);
    process.exit(1);
  }
};

startServer();
