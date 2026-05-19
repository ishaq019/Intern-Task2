import axios from "axios";
import React, { useState, useContext, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Loader from "../../components/Loader";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "../../config/api";

export default function EditExam() {
  const { examId } = useParams();
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    axios
      .get(`${API_URL}/exams/${examId}`, { headers })
      .then((res) => setForm(res.data))
      .catch(() => toast.error("Failed to load exam"));
  }, [examId, token]);

  const submit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(`${API_URL}/exams/${examId}`, form, { headers });
      toast.success("Exam updated");
      navigate("/admin/exams");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update exam");
    }
  };

  const deleteExam = async () => {
    if (!window.confirm("Are you sure you want to delete this exam?")) return;
    setDeleting(true);
    try {
      await axios.delete(`${API_URL}/exams/${examId}`, { headers });
      toast.success("Exam deleted");
      navigate("/admin/exams");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete exam");
      setDeleting(false);
    }
  };

  if (!form) return <Loader />;

  return (
    <form className="card form form-wide" onSubmit={submit}>
      <div className="page-header">
        <div>
          <p className="eyebrow">Administration</p>
          <h2>Edit Exam</h2>
          <p className="muted">Update exam details and schedule.</p>
        </div>
        <Link className="text-link" to="/admin/exams">
          Back to exams
        </Link>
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
            value={form.startTime ? form.startTime.slice(0, 16) : ""}
            onChange={(e) => setForm({ ...form, startTime: e.target.value })}
            required
          />
        </label>

        <label className="field-group">
          <span>End date and time</span>
          <input
            type="datetime-local"
            value={form.endTime ? form.endTime.slice(0, 16) : ""}
            onChange={(e) => setForm({ ...form, endTime: e.target.value })}
            required
          />
        </label>

        <label className="field-group">
          <span>Status</span>
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            required
          >
            <option value="draft">Draft</option>
            <option value="scheduled">Scheduled</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </label>
      </div>

      <div className="actions">
        <button type="submit">Update Exam</button>
        <button
          type="button"
          className="secondary-button"
          onClick={deleteExam}
          disabled={deleting}
        >
          {deleting ? "Deleting..." : "Delete Exam"}
        </button>
      </div>
    </form>
  );
}
