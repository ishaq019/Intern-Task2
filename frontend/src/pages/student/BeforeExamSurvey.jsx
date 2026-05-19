import axios from "axios";
import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

import Loader from "../../components/Loader";
import { API_URL } from "../../config/api";
import { AuthContext } from "../../context/AuthContext";

export default function BeforeExamSurvey() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { token } = useContext(AuthContext);

  const [survey, setSurvey] = useState(null);
  const [answers, setAnswers] = useState({});

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  useEffect(() => {
    axios
      .get(`${API_URL}/surveys/student/exams/${examId}/before-survey`, {
        headers,
      })
      .then((res) => {
        if (res.data.alreadySubmitted) {
          navigate(`/student/exams/${examId}/start`);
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

  const submitSurvey = async () => {
    const payload = {
      answers: survey.questions.map((question) => ({
        questionKey: question.questionKey,
        answer: answers[question.questionKey],
      })),
    };

    try {
      await axios.post(
        `${API_URL}/surveys/student/exams/${examId}/before-survey`,
        payload,
        { headers }
      );

      toast.success("Survey submitted");
      navigate(`/student/exams/${examId}/start`);
    } catch (err) {
      toast.error(err.response?.data?.message || "Survey submission failed");
    }
  };

  const renderInput = (question) => {
    const value = answers[question.questionKey] || (question.type === "multiChoice" ? [] : "");

    if (question.type === "text" || question.type === "number") {
      return (
        <input
          type={question.type}
          value={value}
          placeholder="Enter your answer"
          onChange={(e) => updateAnswer(question.questionKey, e.target.value)}
        />
      );
    }

    if (question.type === "singleChoice" || question.type === "rating") {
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

    return null;
  };

  if (!survey) return <Loader />;

  return (
    <div className="survey-page">
      <div className="card survey-card">
        <p className="eyebrow">Before Exam Survey</p>
        <h2>Tell us about your preparation</h2>
        <p className="muted">
          This data will not affect your score. It helps the admin understand
          student preparation patterns.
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

      <div className="card survey-submit-bar">
        <button onClick={submitSurvey}>Submit Survey & Start Exam</button>
      </div>
    </div>
  );
}