import axios from "axios";
import React, { useEffect, useState, useContext } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "react-toastify";
import QuestionForm from "../../components/QuestionForm";
import Loader from "../../components/Loader";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "../../config/api";

export default function AddQuestions() {
  const { examId } = useParams();
  const { token } = useContext(AuthContext);
  const [questions, setQuestions] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const headers = { Authorization: `Bearer ${token}` };

  const load = () => {
    axios.get(`${API_URL}/exams/${examId}/questions`, { headers })
      .then((res) => setQuestions(res.data))
      .catch(() => toast.error("Failed to load questions"));
  };

  useEffect(() => {
    load();
  }, [examId, token]);

  const save = async (form) => {
    try {
      if (editingId) {
        await axios.put(`${API_URL}/questions/${editingId}`, form, { headers });
        toast.success("Question updated");
        setEditingId(null);
        setEditingQuestion(null);
      } else {
        await axios.post(`${API_URL}/exams/${examId}/questions`, form, { headers });
        toast.success("Question added");
      }
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save question");
    }
  };

  const startEdit = (question) => {
    setEditingId(question._id);
    setEditingQuestion(question);
  };

  const deleteQuestion = async (questionId) => {
    if (deletingId === questionId) {
      // Confirm deletion
      setIsDeleting(true);
      try {
        await axios.delete(`${API_URL}/questions/${questionId}`, { headers });
        toast.success("Question deleted");
        setDeletingId(null);
        setIsDeleting(false);
        load();
      } catch (err) {
        toast.error(err.response?.data?.message || "Failed to delete question");
        setIsDeleting(false);
      }
    } else {
      // Show confirmation
      setDeletingId(questionId);
    }
  };

  if (questions === null) return <Loader />;

  return (
    <div className="question-management">
      <div className="page-header">
        <div>
          <p className="eyebrow">Administration</p>
          <h2>Manage Questions</h2>
          <p className="muted">Add, edit, or delete exam questions.</p>
        </div>
        <Link className="text-link" to="/admin/exams">
          Back to exams
        </Link>
      </div>

      <QuestionForm
        onSave={save}
        editingQuestion={editingQuestion}
        onCancel={() => {
          setEditingId(null);
          setEditingQuestion(null);
        }}
      />

      <div className="card">
        <h3>Questions ({questions.length})</h3>
      </div>

      {questions.length === 0 ? (
        <div className="card">
          <p className="muted">No questions added yet.</p>
        </div>
      ) : (
        <div className="questions-list">
          {questions.map((q, idx) => (
            <div className="card question-list-item" key={q._id}>
              <div className="question-header">
                <div className="question-number">
                  <strong>Q{idx + 1}</strong>
                  <span className="question-marks">{q.marks} marks</span>
                  <span className={`question-difficulty difficulty-${q.difficulty}`}>
                    {q.difficulty}
                  </span>
                </div>
                <div className="question-actions">
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => startEdit(q)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="secondary-button danger-button"
                    onClick={() => deleteQuestion(q._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
              <p className="question-text">{q.questionText}</p>
              <div className="question-options">
                {q.options.map((opt, i) => (
                  <div
                    key={i}
                    className={`question-option ${
                      i === q.correctOption ? "correct" : ""
                    }`}
                  >
                    <span className="option-label">{String.fromCharCode(65 + i)}:</span>
                    <span>{opt}</span>
                    {i === q.correctOption && (
                      <span className="correct-badge">✓ Correct</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
