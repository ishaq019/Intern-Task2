import React, { useState, useEffect } from "react";

export default function QuestionForm({ onSave, editingQuestion, onCancel }) {
  const [form, setForm] = useState({
    questionText: "",
    options: ["", "", "", ""],
    correctOption: 0,
    marks: 1,
    difficulty: "easy",
  });

  useEffect(() => {
    if (editingQuestion) {
      setForm(editingQuestion);
    }
  }, [editingQuestion]);

  const changeOption = (i, value) => {
    const options = [...form.options];
    options[i] = value;
    setForm({ ...form, options });
  };

  const submit = async (e) => {
    e.preventDefault();
    await onSave(form);
    if (!editingQuestion) {
      setForm({
        questionText: "",
        options: ["", "", "", ""],
        correctOption: 0,
        marks: 1,
        difficulty: "easy",
      });
    }
  };

  const handleCancel = () => {
    setForm({
      questionText: "",
      options: ["", "", "", ""],
      correctOption: 0,
      marks: 1,
      difficulty: "easy",
    });
    if (onCancel) onCancel();
  };

  return (
    <form className="card form-grid" onSubmit={submit}>
      <h3>{editingQuestion ? "Edit Question" : "Add New Question"}</h3>

      <label className="field-group field-group-wide">
        <span>Question Text</span>
        <textarea
          rows="3"
          placeholder="Enter the question"
          value={form.questionText}
          onChange={(e) => setForm({ ...form, questionText: e.target.value })}
          required
        />
      </label>

      <label className="field-group">
        <span>Marks</span>
        <input
          type="number"
          min="1"
          value={form.marks}
          onChange={(e) => setForm({ ...form, marks: Number(e.target.value) })}
          required
        />
      </label>

      <label className="field-group">
        <span>Difficulty</span>
        <select
          value={form.difficulty}
          onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
        >
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </label>

      <div className="field-group-wide">
        <span>Options</span>
        {form.options.map((opt, i) => (
          <input
            key={i}
            placeholder={`Option ${i + 1}`}
            value={opt}
            onChange={(e) => changeOption(i, e.target.value)}
            required
          />
        ))}
      </div>

      <label className="field-group">
        <span>Correct Answer</span>
        <select
          value={form.correctOption}
          onChange={(e) => setForm({ ...form, correctOption: Number(e.target.value) })}
        >
          {form.options.map((_, i) => (
            <option key={i} value={i}>
              Option {i + 1}
            </option>
          ))}
        </select>
      </label>

      <div className="actions">
        <button type="submit">
          {editingQuestion ? "Update Question" : "Add Question"}
        </button>
        {editingQuestion && (
          <button type="button" className="secondary-button" onClick={handleCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
