import { Link } from "react-router-dom";
import React from "react";


export default function ExamCard({ exam, admin }) {
  return (
    <div className="card exam-card">
      <div className="exam-card-header">
        <div>
          <p className="eyebrow">Exam</p>
          <h3>{exam.title}</h3>
        </div>
        <span className="exam-status-pill">{exam.status}</span>
      </div>

      <p className="muted exam-description">{exam.description}</p>

      <div className="exam-meta">
        <span>Duration: {exam.duration} mins</span>
      </div>

      {admin ? (
        <div className="actions">
          <Link className="text-link" to={`/admin/exams/${exam._id}/questions`}>
            Questions
          </Link>
          <Link className="text-link" to={`/admin/exams/${exam._id}/assign`}>
            Assign
          </Link>
          <Link className="text-link" to={`/admin/exams/${exam._id}/report`}>
            Report
          </Link>
          <Link className="text-link" to={`/admin/exams/${exam._id}/edit`}>
            Edit
          </Link>
        </div>
      ) : (
        <Link className="text-link" to={`/student/exams/${exam._id}/before-survey`}>
          Start Exam
        </Link>
      )}
    </div>
  );
}
