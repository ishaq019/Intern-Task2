const { parentPort } = require("worker_threads");

parentPort.on("message", ({ questions, answers }) => {
  let score = 0;
  let totalMarks = 0;

  const answerMap = new Map(
    answers.map((answer) => {
      const hasSelectedOption =
        answer.selectedOption !== null &&
        answer.selectedOption !== undefined &&
        answer.selectedOption !== "";

      return [
        String(answer.questionId),
        hasSelectedOption ? Number(answer.selectedOption) : null,
      ];
    })
  );

  questions.forEach((question) => {
    const marks = Number(question.marks) || 0;
    const correctOption = Number(question.correctOption);
    const selectedOption = answerMap.get(String(question._id));

    totalMarks += marks;

    if (selectedOption !== null && selectedOption === correctOption) {
      score += marks;
    }
  });

  parentPort.postMessage({ score, totalMarks });
});