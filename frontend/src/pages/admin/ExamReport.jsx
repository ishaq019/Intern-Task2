import axios from "axios";
import React, { useContext, useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Legend,
  Pie,
  PieChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import Loader from "../../components/Loader";
import ReportTable from "../../components/ReportTable";
import { API_URL } from "../../config/api";
import { AuthContext } from "../../context/AuthContext";

const completionColors = ["#2563eb", "#10b981", "#f59e0b"];
const scoreColors = ["#0f766e", "#0891b2", "#6366f1", "#be185d"];

const toNumber = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
};

const formatPercent = (value) => `${toNumber(value)}%`;

export default function ExamReport() {
  const { examId } = useParams();
  const { token } = useContext(AuthContext);
  const completionChartRef = useRef(null);
  const scoreChartRef = useRef(null);
  const questionChartRef = useRef(null);

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completionWidth, setCompletionWidth] = useState(0);
  const [scoreWidth, setScoreWidth] = useState(0);
  const [questionWidth, setQuestionWidth] = useState(0);

  const headers = useMemo(
    () => ({
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);

        const res = await axios.get(`${API_URL}/reports/exams/${examId}`, {
          headers,
        });

        console.log("Backend report response:", res.data);
        setReport(res.data);
      } catch (error) {
        console.error("Report loading failed:", error);
        setReport(null);
      } finally {
        setLoading(false);
      }
    };

    if (examId && token) {
      fetchReport();
    }
  }, [examId, token, headers]);

  useEffect(() => {
    const chartRefs = [
      [completionChartRef, setCompletionWidth],
      [scoreChartRef, setScoreWidth],
      [questionChartRef, setQuestionWidth],
    ];

    const measure = (element, setWidth) => {
      if (!element) return;
      setWidth(Math.floor(element.getBoundingClientRect().width));
    };

    chartRefs.forEach(([ref, setWidth]) => {
      measure(ref.current, setWidth);
    });

    if (typeof ResizeObserver === "undefined") return undefined;

    const observer = new ResizeObserver(() => {
      chartRefs.forEach(([ref, setWidth]) => {
        measure(ref.current, setWidth);
      });
    });

    chartRefs.forEach(([ref]) => {
      if (ref.current) observer.observe(ref.current);
    });

    return () => observer.disconnect();
  }, [report]);

  const download = async () => {
    try {
      const res = await axios.get(`${API_URL}/reports/exams/${examId}/export`, {
        headers,
        responseType: "blob",
      });

      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement("a");

      a.href = url;
      a.download = "exam-report.csv";
      a.click();

      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Report download failed:", error);
    }
  };

  if (loading) return <Loader />;

  if (!report) {
    return (
      <div className="card">
        <h3>Unable to load report</h3>
        <p className="muted">
          Please check whether the backend server is running and the report API
          is returning data.
        </p>
      </div>
    );
  }

  const summary = report.summary || {};
  const charts = report.charts || {};
  const rows = Array.isArray(report.rows) ? report.rows : [];
  const questionAnalysis = Array.isArray(report.questionAnalysis)
    ? report.questionAnalysis
    : [];

  const completionData =
    Array.isArray(charts.completion) && charts.completion.length
      ? charts.completion.map((item) => ({
          name: item.name || item.label || item.status || "Unknown",
          value: toNumber(item.value ?? item.count ?? item.total),
        }))
      : [
          {
            name: "Assigned",
            value: toNumber(summary.assigned),
          },
          {
            name: "Attempted",
            value: toNumber(summary.attempted),
          },
          {
            name: "Pending",
            value: Math.max(
              toNumber(summary.assigned) - toNumber(summary.attempted),
              0
            ),
          },
        ];

  const scoreBands =
    Array.isArray(charts.scoreBands) && charts.scoreBands.length
      ? charts.scoreBands.map((item) => ({
          name: item.name || item.label || item.range || "Unknown",
          value: toNumber(item.value ?? item.count ?? item.students),
        }))
      : (() => {
          const bands = [
            { name: "0-39%", value: 0 },
            { name: "40-59%", value: 0 },
            { name: "60-79%", value: 0 },
            { name: "80-100%", value: 0 },
          ];

          rows.forEach((row) => {
            const score = toNumber(row.score);
            const totalMarks = toNumber(row.totalMarks);

            if (!totalMarks) return;

            const percentage = (score / totalMarks) * 100;

            if (percentage < 40) bands[0].value += 1;
            else if (percentage < 60) bands[1].value += 1;
            else if (percentage < 80) bands[2].value += 1;
            else bands[3].value += 1;
          });

          return bands;
        })();

  const questionAccuracy =
    Array.isArray(charts.questionAccuracy) && charts.questionAccuracy.length
      ? charts.questionAccuracy.map((item, index) => ({
          name:
            item.name ||
            item.label ||
            `Q${item.questionNo || item.questionNumber || index + 1}`,
          accuracy: toNumber(
            item.accuracy ?? item.accuracyRate ?? item.percentage
          ),
        }))
      : questionAnalysis.map((item, index) => ({
          name: `Q${item.questionNo || index + 1}`,
          accuracy: toNumber(item.accuracyRate ?? item.accuracy),
        }));

  const hasCompletionData = completionData.some((entry) => entry.value > 0);
  const hasScoreData = scoreBands.some((entry) => entry.value > 0);
  const hasQuestionAccuracyData = questionAccuracy.length > 0;

  console.log("Prepared chart data:", {
    completionData,
    scoreBands,
    questionAccuracy,
    hasCompletionData,
    hasScoreData,
    hasQuestionAccuracyData,
  });

  return (
    <div className="report-layout">
      <div className="page-header">
        <div>
          <p className="eyebrow">Exam analytics</p>
          <h2>Exam Report</h2>
        </div>

        <div className="actions">
          <button onClick={download}>Download CSV</button>

          <Link className="text-link" to="/admin/exams">
            Back to exams
          </Link>
        </div>
      </div>

      <div className="summary-grid">
        {Object.entries(summary).map(([key, value]) => (
          <div className="card metric-card" key={key}>
            <span className="metric-label">{key}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="chart-grid">
        <div className="card chart-card">
          <h3>Completion status</h3>

          <div className="chart-scroll" ref={completionChartRef}>
            {hasCompletionData && completionWidth > 0 ? (
              <PieChart width={completionWidth} height={300}>
                <Pie
                  data={completionData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={80}
                  outerRadius={135}
                  paddingAngle={4}
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {completionData.map((entry, index) => (
                    <Cell
                      key={`${entry.name}-${index}`}
                      fill={completionColors[index % completionColors.length]}
                    />
                  ))}
                </Pie>

                <Tooltip />
                <Legend />
              </PieChart>
            ) : hasCompletionData ? (
              <div
                style={{
                  padding: "40px 20px",
                  textAlign: "center",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "300px",
                }}
              >
                <p className="muted">Loading chart...</p>
              </div>
            ) : (
              <div
                style={{
                  padding: "40px 20px",
                  textAlign: "center",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "300px",
                }}
              >
                <div>
                  <p
                    style={{
                      color: "#718096",
                      fontSize: "14px",
                      margin: "0 0 12px 0",
                    }}
                  >
                    No assignment data available
                  </p>

                  <div
                    style={{
                      marginTop: "16px",
                      fontSize: "14px",
                      color: "#2d3748",
                      fontWeight: "500",
                    }}
                  >
                    {completionData.map((item) => (
                      <div key={item.name} style={{ padding: "4px 0" }}>
                        {item.name}: <strong>{item.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card chart-card">
          <h3>Score distribution</h3>

          <div className="chart-scroll" ref={scoreChartRef}>
            {hasScoreData && scoreWidth > 0 ? (
              <BarChart
                width={scoreWidth}
                height={300}
                data={scoreBands}
                margin={{ top: 24, right: 20, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />

                <Bar
                  dataKey="value"
                  name="Students"
                  fill={scoreColors[0]}
                  radius={[8, 8, 0, 0]}
                  maxBarSize={70}
                >
                  <LabelList dataKey="value" position="top" />
                </Bar>
              </BarChart>
            ) : hasScoreData ? (
              <div
                style={{
                  padding: "40px 20px",
                  textAlign: "center",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "300px",
                }}
              >
                <p className="muted">Loading chart...</p>
              </div>
            ) : (
              <div
                style={{
                  padding: "40px 20px",
                  textAlign: "center",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "300px",
                }}
              >
                <div>
                  <p
                    style={{
                      color: "#718096",
                      fontSize: "14px",
                      margin: "0 0 12px 0",
                    }}
                  >
                    No score data available
                  </p>

                  <div
                    style={{
                      marginTop: "16px",
                      fontSize: "14px",
                      color: "#2d3748",
                      fontWeight: "500",
                    }}
                  >
                    {scoreBands.map((item) => (
                      <div key={item.name} style={{ padding: "4px 0" }}>
                        {item.name}: <strong>{item.value}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card chart-card question-chart-card">
          <h3>Question-wise accuracy</h3>

          <div className="chart-scroll" ref={questionChartRef}>
            {hasQuestionAccuracyData && questionWidth > 0 ? (
              <BarChart
                width={questionWidth}
                height={320}
                data={questionAccuracy}
                margin={{ top: 28, right: 24, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Legend />

                <Bar
                  dataKey="accuracy"
                  name="Accuracy %"
                  fill={scoreColors[2]}
                  radius={[8, 8, 0, 0]}
                  maxBarSize={60}
                >
                  <LabelList
                    dataKey="accuracy"
                    position="top"
                    formatter={formatPercent}
                  />
                </Bar>
              </BarChart>
            ) : hasQuestionAccuracyData ? (
              <div
                style={{
                  padding: "40px 20px",
                  textAlign: "center",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "320px",
                }}
              >
                <p className="muted">Loading chart...</p>
              </div>
            ) : (
              <div
                style={{
                  padding: "40px 20px",
                  textAlign: "center",
                  width: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: "320px",
                }}
              >
                <div>
                  <p
                    style={{
                      color: "#718096",
                      fontSize: "14px",
                      margin: "0 0 12px 0",
                    }}
                  >
                    No question accuracy data available
                  </p>

                  {questionAnalysis.length > 0 && (
                    <div
                      style={{
                        marginTop: "16px",
                        fontSize: "14px",
                        color: "#2d3748",
                        fontWeight: "500",
                        maxHeight: "240px",
                        overflowY: "auto",
                      }}
                    >
                      {questionAnalysis.map((item, index) => (
                        <div
                          key={item.questionId || index}
                          style={{ padding: "4px 0" }}
                        >
                          Q{item.questionNo || index + 1}:{" "}
                          <strong>
                            {toNumber(item.accuracyRate ?? item.accuracy)}%
                          </strong>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card">
        <h3>Question performance analysis</h3>

        {questionAnalysis.length ? (
          <div className="table-scroll">
            <table className="question-analysis-table">
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Difficulty</th>
                  <th>Attended</th>
                  <th>Correct</th>
                  <th>Wrong</th>
                  <th>Skipped</th>
                  <th>Marked</th>
                  <th>Work Area Used</th>
                  <th>Accuracy</th>
                  <th>Performance</th>
                </tr>
              </thead>

              <tbody>
                {questionAnalysis.map((item, index) => (
                  <tr key={item.questionId || index}>
                    <td>
                      <strong>Q{item.questionNo || index + 1}</strong>
                      <p className="muted question-cell-text">
                        {item.questionText}
                      </p>
                    </td>

                    <td>{item.difficulty || "-"}</td>

                    <td>
                      {toNumber(item.attended)}/{toNumber(item.totalAttempts)}
                    </td>

                    <td>{toNumber(item.correct)}</td>
                    <td>{toNumber(item.wrong)}</td>
                    <td>{toNumber(item.skipped)}</td>
                    <td>{toNumber(item.markedForReview)}</td>
                    <td>{toNumber(item.workAreaUsed)}</td>
                    <td>{toNumber(item.accuracyRate ?? item.accuracy)}%</td>
                    <td>{item.performanceLabel || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="muted">No questions are available for this exam.</p>
        )}
      </div>

      <div className="card">
        <h3>Attempt details</h3>
        <ReportTable rows={rows} />
      </div>
    </div>
  );
}