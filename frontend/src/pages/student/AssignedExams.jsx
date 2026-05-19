import axios from "axios";
import React, { useEffect, useState, useContext } from "react";
import ExamCard from "../../components/ExamCard";
import Loader from "../../components/Loader";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "../../config/api";

export default function AssignedExams() {
  const { token } = useContext(AuthContext);
  const [exams, setExams] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/student/exams`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => setExams((Array.isArray(res.data) ? res.data : []).filter(Boolean)));
  }, [token]);

  if (!exams) return <Loader />;

  if (exams.length === 0) {
    return <div className="card">No exams have been assigned yet.</div>;
  }

  return (
    <div className="grid">
      {exams.map((exam) => <ExamCard key={exam._id} exam={exam} />)}
    </div>
  );
}
