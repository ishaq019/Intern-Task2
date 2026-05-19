import React from "react";
import { useLocation, Link } from "react-router-dom";

export default function Result() {
  const { state } = useLocation();

  if (!state) return <p>No result found.</p>;

  return (
    <div className="card">
      <h2>Result</h2>
      <p>Score: {state.score}</p>
      <p>Total Marks: {state.totalMarks}</p>
      <Link to="/student">Back to Dashboard</Link>
    </div>
  );
}
