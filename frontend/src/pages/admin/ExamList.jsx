import axios from "axios";
import React, { useEffect, useState, useContext } from "react";
import { Link } from "react-router-dom";
import ExamCard from "../../components/ExamCard";
import Loader from "../../components/Loader";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "../../config/api";

export default function ExamList() {
  const { token } = useContext(AuthContext);
  const [exams, setExams] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/exams`, {
      headers: { Authorization: `Bearer ${token}` },
    }).then((res) => setExams(res.data));
  }, [token]);

  if (!exams) return <Loader />;

  return (
    <>
      <h2>Exams</h2>
      <div className="grid">
        {exams.map((exam) => (
          <div key={exam._id} className="card exam-list-item">
            <ExamCard exam={exam} admin />
            <Link className="text-link" to={`/admin/exams/${exam._id}/survey-report`}>
              Survey Report
            </Link>
          </div>
        ))}
      </div>
    </>
  );
}
