import { Link } from "react-router-dom";
import React from "react";


export default function AdminDashboard() {
  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <p className="eyebrow">Administration</p>
          <h2>Dashboard</h2>
          <p className="muted">Create, assign, and review exams from one place.</p>
        </div>
      </div>

      <div className="grid dashboard-grid">
        <Link className="card action-card" to="/admin/exams/create">
          <span className="action-card-kicker">Start here</span>
          <h3>Create Exam</h3>
          <p className="muted">Set up a new assessment, duration, and schedule.</p>
        </Link>

        <Link className="card action-card" to="/admin/exams">
          <span className="action-card-kicker">Manage workflow</span>
          <h3>Manage Exams</h3>
          <p className="muted">Edit exams, assign students, and inspect reports.</p>
        </Link>
      </div>
    </div>
  );
}
