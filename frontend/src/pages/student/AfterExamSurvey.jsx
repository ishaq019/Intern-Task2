import axios from "axios";
import React, { useContext, useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import Loader from "../../components/Loader";
import { API_URL } from "../../config/api";
import { AuthContext } from "../../context/AuthContext";

const difficultyOptions = [
  "Very Easy",
  "Easy",
  "Moderate",
  "Difficult",
  "Very Difficult",
];

export default function AfterExamSurvey() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { token } = useContext(AuthContext);

  const [survey, setSurvey] = useState(null);
  const [answers, setAnswers] = useState({});
  const [questionReviews, setQuestionReviews] = useState({});

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    axios
      .get(`${API_URL}/surveys/student/exams/${examId}/after-survey`, {
        headers,
      })
      .then((res) => {
        if (res.data.alreadySubmitted) {
          navigate("/result", { state: location.state });
          return;
        }

        setSurvey(res.data);
      })
      .catch((err) => {
        toast.error(err.response?.data?.message || "Failed to load survey");
      });
  }, [examId, token]);

  const updateAnswer = (questionKey, value, isMultiple = false) => {
    if (isMultiple) {
      setAnswers((old) => {
        const currentArray = old[questionKey] || [];
        const newArray = currentArray.includes(value)
          ? currentArray.filter((item) => item !== value)
          : [...currentArray, value];
        return {
          ...old,
          [questionKey]: newArray,
        };
      });
    } else {
      setAnswers((old) => ({
        ...old,
        [questionKey]: value,
      }));
    }
  };

  const updateQuestionReview = (questionId, patch) => {
    setQuestionReviews((old) => ({
      ...old,
      [questionId]: {
        difficulty: "Moderate",
        reviewText: "",
        ...(old[questionId] || {}),
        ...patch,
      },
    }));
  };

  const submitSurvey = async () => {
    const payload = {
      answers: survey.questions.map((question) => ({
        questionKey: question.questionKey,
        answer: answers[question.questionKey] || "",
      })),

      questionReviews: survey.examQuestions.map((question) => ({
        questionId: question._id,
        difficulty: questionReviews[question._id]?.difficulty || "Moderate",
        reviewText: questionReviews[question._id]?.reviewText || "",
      })),
    };

    try {
      await axios.post(
        `${API_URL}/surveys/student/exams/${examId}/after-survey`,
        payload,
        { headers }
      );

      toast.success("Feedback submitted");
      navigate("/result", { state: location.state });
    } catch (err) {
      toast.error(err.response?.data?.message || "Feedback submission failed");
    }
  };

  const renderInput = (question) => {
    const value = answers[question.questionKey] || (question.type === "multiChoice" ? [] : "");

    if (question.type === "textarea") {
      return (
        <textarea
          rows="4"
          value={value}
          placeholder="Write your feedback"
          onChange={(e) => updateAnswer(question.questionKey, e.target.value)}
        />
      );
    }

    if (question.type === "multiChoice") {
      return (
        <div className="survey-options">
          {question.options.map((option) => (
            <label key={option} className="survey-option">
              <input
                type="checkbox"
                name={question.questionKey}
                value={option}
                checked={value.includes(option)}
                onChange={(e) =>
                  updateAnswer(question.questionKey, e.target.value, true)
                }
              />
              {option}
            </label>
          ))}
        </div>
      );
    }

    return (
      <div className="survey-options">
        {question.options.map((option) => (
          <label key={option} className="survey-option">
            <input
              type="radio"
              name={question.questionKey}
              value={option}
              checked={value === option}
              onChange={(e) =>
                updateAnswer(question.questionKey, e.target.value)
              }
            />
            {option}
          </label>
        ))}
      </div>
    );
  };

  if (!survey) return <Loader />;

  return (
    <div className="survey-page">
      <div className="card survey-card">
        <p className="eyebrow">After Exam Survey</p>
        <h2>Review your exam experience</h2>
        <p className="muted">
          Give feedback about the exam and review each question difficulty.
        </p>
      </div>

      {survey.questions.map((question, index) => (
        <div className="card survey-question-card" key={question.questionKey}>
          <h3>
            {index + 1}. {question.questionText}
            {question.required && <span className="required-star"> *</span>}
          </h3>

          {renderInput(question)}
        </div>
      ))}

      <div className="card">
        <h3>Question-wise Review</h3>
        <p className="muted">
          Review each question based on difficulty and write feedback if needed.
        </p>
      </div>

      {survey.examQuestions.map((question, index) => {
        const review = questionReviews[question._id] || {};

        return (
          <div className="card survey-question-card" key={question._id}>
            <h3>
              Q{index + 1}. {question.questionText}
            </h3>

            <label>Difficulty</label>
            <select
              value={review.difficulty || "Moderate"}
              onChange={(e) =>
                updateQuestionReview(question._id, {
                  difficulty: e.target.value,
                })
              }
            >
              {difficultyOptions.map((option) => (
                <option key={option}>{option}</option>
              ))}
            </select>

            <label>Review Text</label>
            <textarea
              rows="3"
              value={review.reviewText || ""}
              placeholder="Example: This question was confusing / easy / needs clearer wording..."
              onChange={(e) =>
                updateQuestionReview(question._id, {
                  reviewText: e.target.value,
                })
              }
            />
          </div>
        );
      })}

      <div className="card survey-submit-bar">
        <button onClick={submitSurvey}>Submit Feedback & View Result</button>
      </div>
    </div>
  );
}