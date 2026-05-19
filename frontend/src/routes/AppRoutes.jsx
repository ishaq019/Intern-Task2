import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import AdminDashboard from "../pages/admin/AdminDashboard";
import CreateExam from "../pages/admin/CreateExam";
import ExamList from "../pages/admin/ExamList";
import AddQuestions from "../pages/admin/AddQuestions";
import AssignStudents from "../pages/admin/AssignStudents";
import ExamReport from "../pages/admin/ExamReport";
import EditExam from "../pages/admin/EditExam";
import SurveyReport from "../pages/admin/SurveyReport";
import StudentDashboard from "../pages/student/StudentDashboard";
import AssignedExams from "../pages/student/AssignedExams";
import BeforeExamSurvey from "../pages/student/BeforeExamSurvey";
import AfterExamSurvey from "../pages/student/AfterExamSurvey";
import AttemptQuiz from "../pages/student/AttemptQuiz";
import Result from "../pages/student/Result";
import ProtectedRoute from "../components/ProtectedRoute";
import RoleRoute from "../components/RoleRoute";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/admin" element={<ProtectedRoute><RoleRoute role="admin"><AdminDashboard /></RoleRoute></ProtectedRoute>} />
      <Route path="/admin/exams" element={<ProtectedRoute><RoleRoute role="admin"><ExamList /></RoleRoute></ProtectedRoute>} />
      <Route path="/admin/exams/create" element={<ProtectedRoute><RoleRoute role="admin"><CreateExam /></RoleRoute></ProtectedRoute>} />
      <Route path="/admin/exams/:examId/edit" element={<ProtectedRoute><RoleRoute role="admin"><EditExam /></RoleRoute></ProtectedRoute>} />
      <Route path="/admin/exams/:examId/questions" element={<ProtectedRoute><RoleRoute role="admin"><AddQuestions /></RoleRoute></ProtectedRoute>} />
      <Route path="/admin/exams/:examId/assign" element={<ProtectedRoute><RoleRoute role="admin"><AssignStudents /></RoleRoute></ProtectedRoute>} />
      <Route path="/admin/exams/:examId/report" element={<ProtectedRoute><RoleRoute role="admin"><ExamReport /></RoleRoute></ProtectedRoute>} />
      <Route path="/admin/exams/:examId/survey-report" element={<ProtectedRoute><RoleRoute role="admin"><SurveyReport /></RoleRoute></ProtectedRoute>} />

      <Route path="/student" element={<ProtectedRoute><RoleRoute role="student"><StudentDashboard /></RoleRoute></ProtectedRoute>} />
      <Route path="/student/exams" element={<ProtectedRoute><RoleRoute role="student"><AssignedExams /></RoleRoute></ProtectedRoute>} />
      <Route path="/student/exams/:examId/before-survey" element={<ProtectedRoute><RoleRoute role="student"><BeforeExamSurvey /></RoleRoute></ProtectedRoute>} />
      <Route path="/student/exams/:examId/after-survey" element={<ProtectedRoute><RoleRoute role="student"><AfterExamSurvey /></RoleRoute></ProtectedRoute>} />
      <Route path="/student/exams/:examId/start" element={<ProtectedRoute><RoleRoute role="student"><AttemptQuiz /></RoleRoute></ProtectedRoute>} />
      <Route path="/result" element={<ProtectedRoute><RoleRoute role="student"><Result /></RoleRoute></ProtectedRoute>} />
    </Routes>
  );
}
