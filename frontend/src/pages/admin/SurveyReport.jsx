import axios from "axios";
import React, { useContext, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import Loader from "../../components/Loader";
import { API_URL } from "../../config/api";
import { AuthContext } from "../../context/AuthContext";

const colors = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#14b8a6"];

function PieCard({ title, data }) {
  const hasData = data && data.some((item) => item.value > 0);

  return (
    <div className="card chart-card">
      <h3>{title}</h3>

      {hasData ? (
        <div className="chart-frame">
          <PieChart width={340} height={300}>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius="50%"
              outerRadius="75%"
              label={({ name, value }) => `${name}: ${value}`}
            >
              {data.map((entry, index) => (
                <Cell key={entry.name} fill={colors[index % colors.length]} />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </div>
      ) : (
        <p className="muted">No data available</p>
      )}
    </div>
  );
}

function BarCard({ title, data }) {
  const hasData = data && data.some((item) => item.value > 0);

  return (
    <div className="card chart-card">
      <h3>{title}</h3>

      {hasData ? (
        <div className="chart-frame">
          <BarChart
            width={340}
            height={300}
            data={data}
            margin={{ top: 20, right: 20, left: 0, bottom: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="value" name="Students" fill="#2563eb" radius={[8, 8, 0, 0]} />
          </BarChart>
        </div>
      ) : (
        <p className="muted">No data available</p>
      )}
    </div>
  );
}

export default function SurveyReport() {
  const { examId } = useParams();
  const { token } = useContext(AuthContext);

  const [report, setReport] = useState(null);

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    axios
      .get(`${API_URL}/surveys/admin/exams/${examId}/survey-report`, {
        headers,
      })
      .then((res) => setReport(res.data))
      .catch((err) => console.error("Survey report failed:", err));
  }, [examId, token]);

  if (!report) return <Loader />;

  const before = report.beforeSurvey || {};
  const after = report.afterSurvey || {};
  const questionReviewAnalysis = report.questionReviewAnalysis || [];

  return (
    <div className="report-layout">
      <div className="page-header">
        <div>
          <p className="eyebrow">Survey Analytics</p>
          <h2>Exam Survey Report</h2>
        </div>

        <Link className="text-link" to="/admin/exams">
          Back to exams
        </Link>
      </div>

      <div className="summary-grid">
        <div className="card metric-card">
          <span className="metric-label">Before Survey Submitted</span>
          <strong>{report.summary.beforeSurveySubmitted}</strong>
        </div>

        <div className="card metric-card">
          <span className="metric-label">After Survey Submitted</span>
          <strong>{report.summary.afterSurveySubmitted}</strong>
        </div>
      </div>

      <div className="card">
        <h2>Before Exam Survey Analysis</h2>
      </div>

      <div className="chart-grid">
        <PieCard title="Gender Distribution" data={before.gender || []} />
        <PieCard title="Qualification Distribution" data={before.qualification || []} />
        <PieCard title="Learning Source" data={before.learningSource || []} />
        <PieCard title="Syllabus Coverage" data={before.syllabusCoverage || []} />
        <BarCard title="Preparation Time" data={before.preparationTime || []} />
        <BarCard title="Confidence Level" data={before.confidenceLevel || []} />
      </div>

      <div className="card">
        <h2>After Exam Survey Analysis</h2>
      </div>

      <div className="chart-grid">
        <PieCard title="Overall Exam Difficulty" data={after.overallDifficulty || []} />
        <PieCard title="Time Sufficiency" data={after.timeSufficient || []} />
        <BarCard title="Question Clarity Rating" data={after.questionClarity || []} />
        <PieCard title="Work Area Usefulness" data={after.workAreaUseful || []} />
      </div>

      <div className="card">
        <h3>Overall Feedback</h3>

        {after.overallFeedback?.length ? (
          after.overallFeedback.map((feedback, index) => (
            <p className="feedback-box" key={index}>
              {feedback}
            </p>
          ))
        ) : (
          <p className="muted">No written feedback available.</p>
        )}
      </div>

      <div className="card">
        <h2>Question-wise Review Analysis</h2>

        {questionReviewAnalysis.length ? (
          <div className="table-scroll">
            <table className="question-analysis-table">
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Total Reviews</th>
                  <th>Difficulty Distribution</th>
                  <th>Review Texts</th>
                </tr>
              </thead>

              <tbody>
                {questionReviewAnalysis.map((item) => (
                  <tr key={item.questionId}>
                    <td>
                      <strong>Q{item.questionNo}</strong>
                      <p className="muted question-cell-text">
                        {item.questionText}
                      </p>
                    </td>

                    <td>{item.totalReviews}</td>

                    <td>
                      {item.difficultyDistribution.length ? (
                        item.difficultyDistribution.map((entry) => (
                          <div key={entry.name}>
                            {entry.name}: <strong>{entry.value}</strong>
                          </div>
                        ))
                      ) : (
                        "-"
                      )}
                    </td>

                    <td>
                      {item.reviews.length ? (
                        item.reviews.map((review, index) => (
                          <p className="feedback-box" key={index}>
                            {review}
                          </p>
                        ))
                      ) : (
                        <span className="muted">No text review</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">No question review data available.</p>
        )}
      </div>
    </div>
  );
}