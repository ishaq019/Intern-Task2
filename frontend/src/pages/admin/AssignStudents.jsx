import axios from "axios";
import React, { useEffect, useState, useContext } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "../../config/api";

const hiddenStudentEmails = new Set([
  "uistudent+6fa09096@example.com",
]);

const hiddenStudentNames = new Set([
  "UI Student 6fa09096",
]);

export default function AssignStudents() {
  const { examId } = useParams();
  const { token } = useContext(AuthContext);
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState([]);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios.get(`${API_URL}/auth/students`, { headers })
      .then((res) => {
        const visibleStudents = (res.data || []).filter((student) => {
          const email = String(student.email || "").toLowerCase();
          const name = String(student.name || "").trim();

          return !hiddenStudentEmails.has(email) && !hiddenStudentNames.has(name);
        });

        setStudents(visibleStudents);
      });
  }, [token]);

  const toggle = (id) => {
    setSelected((old) => old.includes(id) ? old.filter((x) => x !== id) : [...old, id]);
  };

  const assign = async () => {
    try {
      const res = await axios.post(`${API_URL}/exams/${examId}/assign`, { studentIds: selected }, { headers });
      toast.success(res.data.message || "Students assigned");
    } catch {
      toast.error("Assignment failed");
    }
  };

  return (
    <div className="card">
      <h2>Assign Students</h2>
      {students.map((s) => (
        <label key={s._id} className="row">
          <input type="checkbox" onChange={() => toggle(s._id)} />
          {s.name} - {s.email}
        </label>
      ))}
      <button onClick={assign}>Assign</button>
    </div>
  );
}
