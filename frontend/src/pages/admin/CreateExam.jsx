import axios from "axios";
import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "../../config/api";

export default function CreateExam() {
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: "", description: "", duration: 30, startTime: "", endTime: ""
  });

  const submit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/exams`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success("Exam created");
      navigate("/admin/exams");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create exam");
    }
  };

  return (
    <form className="card form form-wide" onSubmit={submit}>
      <div className="page-header">
        <div>
          <p className="eyebrow">Administration</p>
          <h2>Create Exam</h2>
          <p className="muted">Set the exam window before adding questions.</p>
        </div>
        <Link className="text-link" to="/admin/exams">Back to exams</Link>
      </div>

      <div className="form-grid">
        <label className="field-group">
          <span>Title</span>
          <input
            value={form.title}
            placeholder="Midterm Assessment"
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
        </label>

        <label className="field-group field-group-wide">
          <span>Description</span>
          <textarea
            value={form.description}
            placeholder="Short instructions for students"
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            rows="4"
            required
          />
        </label>

        <label className="field-group">
          <span>Duration (minutes)</span>
          <input
            type="number"
            min="1"
            value={form.duration}
            onChange={(e) => setForm({ ...form, duration: e.target.value })}
            required
          />
        </label>

        <label className="field-group">
          <span>Start date and time</span>
          <input
            type="datetime-local"
            value={form.startTime}
            onChange={(e) => setForm({ ...form, startTime: e.target.value })}
            required
          />
        </label>

        <label className="field-group">
          <span>End date and time</span>
          <input
            type="datetime-local"
            value={form.endTime}
            onChange={(e) => setForm({ ...form, endTime: e.target.value })}
            required
          />
        </label>
      </div>

      <button type="submit">Create Exam</button>
    </form>
  );
}
