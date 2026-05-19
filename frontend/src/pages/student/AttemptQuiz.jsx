import axios from "axios";
import React, {
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Loader from "../../components/Loader";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "../../config/api";

const formatTime = (seconds = 0) => {
  const safeSeconds = Math.max(0, seconds);
  const hrs = Math.floor(safeSeconds / 3600);
  const mins = Math.floor((safeSeconds % 3600) / 60);
  const secs = safeSeconds % 60;

  return [hrs, mins, secs]
    .filter((value, index) => index > 0 || value > 0)
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
};

export default function AttemptQuiz() {
  const { examId } = useParams();
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [responses, setResponses] = useState({});
  const [remainingSeconds, setRemainingSeconds] = useState(null);

  const responsesRef = useRef({});
  const submittingRef = useRef(false);

  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    responsesRef.current = responses;
  }, [responses]);

  useEffect(() => {
    axios
      .get(`${API_URL}/student/exams/${examId}/start`, { headers })
      .then((res) => {
        setData(res.data);
        setRemainingSeconds(Number(res.data.remainingSeconds) || 0);
      })
      .catch((err) =>
        toast.error(err.response?.data?.message || "Cannot start exam")
      );
  }, [examId, token]);

  const updateResponse = (questionId, patch) => {
    setResponses((old) => ({
      ...old,
      [questionId]: {
        selectedOption: null,
        isMarkedForReview: false,
        workArea: "",
        ...(old[questionId] || {}),
        ...patch,
      },
    }));
  };

  const buildAnswers = useCallback(() => {
    if (!data?.questions) return [];

    return data.questions.map((question) => {
      const response = responsesRef.current[question._id] || {};

      return {
        questionId: question._id,
        selectedOption:
          response.selectedOption === undefined
            ? null
            : response.selectedOption,
        isMarkedForReview: Boolean(response.isMarkedForReview),
        workArea: response.workArea || "",
      };
    });
  }, [data]);

  const submit = useCallback(
    async (autoSubmitted = false) => {
      if (submittingRef.current || !data) return;

      submittingRef.current = true;

      try {
        const res = await axios.post(
          `${API_URL}/student/exams/${examId}/submit`,
          {
            answers: buildAnswers(),
            autoSubmitted,
          },
          { headers }
        );

        toast.success(
          autoSubmitted
            ? "Time is over. Exam submitted automatically."
            : "Exam submitted"
        );


      navigate(`/student/exams/${examId}/after-survey`, { state: res.data });
      } catch (err) {
        submittingRef.current = false;
        toast.error(err.response?.data?.message || "Submit failed");
      }
    },
    [buildAnswers, data, examId, navigate, token]
  );

  useEffect(() => {
    if (remainingSeconds === null || submittingRef.current) return undefined;

    if (remainingSeconds <= 0) {
      submit(true);
      return undefined;
    }

    const timer = setInterval(() => {
      setRemainingSeconds((old) => Math.max((old || 0) - 1, 0));
    }, 1000);

    return () => clearInterval(timer);
  }, [remainingSeconds, submit]);

  if (!data) return <Loader />;

  const answeredCount = data.questions.filter(
    (question) =>
      responses[question._id]?.selectedOption !== undefined &&
      responses[question._id]?.selectedOption !== null
  ).length;

  const markedCount = data.questions.filter(
    (question) => responses[question._id]?.isMarkedForReview
  ).length;

  const timerDanger = remainingSeconds !== null && remainingSeconds <= 60;

  return (
    <div className="exam-attempt-layout">
      <div className="exam-sticky-header card">
        <div>
          <p className="eyebrow">Student exam</p>
          <h2>{data.exam.title}</h2>
          <p className="muted">
            Answered {answeredCount}/{data.questions.length} · Marked for review{" "}
            {markedCount}
          </p>
        </div>

        <div className={`timer-pill ${timerDanger ? "timer-danger" : ""}`}>
          Time left: {formatTime(remainingSeconds || 0)}
        </div>
      </div>

      <div className="question-status-grid card">
        {data.questions.map((question, index) => {
          const response = responses[question._id] || {};
          const isAnswered =
            response.selectedOption !== undefined &&
            response.selectedOption !== null;

          const isMarked = response.isMarkedForReview;

          return (
            <a
              href={`#question-${question._id}`}
              key={question._id}
              className={`question-status-chip ${
                isAnswered ? "answered" : ""
              } ${isMarked ? "marked" : ""}`}
            >
              Q{index + 1}
            </a>
          );
        })}
      </div>

      {data.questions.map((question, index) => {
        const response = responses[question._id] || {};

        return (
          <div
            className="card question-card"
            id={`question-${question._id}`}
            key={question._id}
          >
            <div className="question-card-header">
              <h3>
                {index + 1}. {question.questionText}
              </h3>

              <button
                type="button"
                className={`secondary-button ${
                  response.isMarkedForReview ? "review-active" : ""
                }`}
                onClick={() =>
                  updateResponse(question._id, {
                    isMarkedForReview: !response.isMarkedForReview,
                  })
                }
              >
                {response.isMarkedForReview
                  ? "Marked for Review"
                  : "Mark as Review"}
              </button>
            </div>

            {question.options.map((option, optionIndex) => (
              <label key={optionIndex} className="row option-row">
                <input
                  type="radio"
                  name={question._id}
                  checked={response.selectedOption === optionIndex}
                  onChange={() =>
                    updateResponse(question._id, {
                      selectedOption: optionIndex,
                    })
                  }
                />
                {option}
              </label>
            ))}

            <label className="work-area-label">
              Work area / rough notes
              <textarea
                value={response.workArea || ""}
                placeholder="Use this area for rough work. It will be saved with your attempt but not evaluated."
                rows="4"
                onChange={(event) =>
                  updateResponse(question._id, {
                    workArea: event.target.value,
                  })
                }
              />
            </label>
          </div>
        );
      })}

      <div className="submit-bar card">
        <div>
          <strong>Ready to submit?</strong>
          <p className="muted">
            Your selected answers, review marks, and work area notes will be
            saved.
          </p>
        </div>

        <button onClick={() => submit(false)}>Submit Exam</button>
      </div>
    </div>
  );
}