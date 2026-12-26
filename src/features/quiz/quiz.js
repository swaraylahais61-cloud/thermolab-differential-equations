import { announceStatus, createElement, setText } from '../../core/dom.js';
import { QUIZ_QUESTIONS } from '../../data/quiz-questions.js';

/**
 * Interactive learning challenge with immediate feedback, explanations,
 * live score tracking, and reset functionality.
 */
export function initQuiz() {
  const listContainer = document.getElementById('quiz-questions-container');
  const scoreDisplay = document.getElementById('quiz-score-display');
  const summaryBanner = document.getElementById('quiz-summary');
  const resetButton = document.getElementById('btn-quiz-reset');

  if (!listContainer) return;

  const answers = new Map();

  function updateScore() {
    const total = QUIZ_QUESTIONS.length;
    const answeredCount = answers.size;
    let correctCount = 0;

    answers.forEach((selectedIndex, questionId) => {
      const question = QUIZ_QUESTIONS.find((q) => q.id === questionId);
      if (question && selectedIndex === question.correctIndex) {
        correctCount += 1;
      }
    });

    setText(scoreDisplay, `Score: ${correctCount} / ${total} (${answeredCount} answered)`);

    if (summaryBanner) {
      if (answeredCount === total) {
        const percentage = Math.round((correctCount / total) * 100);
        const guidance =
          percentage === 100
            ? 'Excellent mastery of Newton\'s Law of Cooling!'
            : percentage >= 60
              ? 'Solid understanding. Review any missed explanations and test them in the simulator.'
              : 'Try experimenting with the simulator presets and equations, then retake the challenge.';

        summaryBanner.hidden = false;
        summaryBanner.textContent = `Challenge Complete: You scored ${correctCount} out of ${total} (${percentage}%). ${guidance}`;
      } else {
        summaryBanner.hidden = true;
        summaryBanner.textContent = '';
      }
    }
  }

  function renderQuestions() {
    listContainer.textContent = '';

    QUIZ_QUESTIONS.forEach((question, qIndex) => {
      const selected = answers.get(question.id);
      const isAnswered = selected !== undefined;
      const isCorrect = isAnswered && selected === question.correctIndex;

      const optionsWrapper = createElement('div', {
        className: 'quiz-options',
        attrs: { role: 'radiogroup', 'aria-label': `Question ${qIndex + 1} options` }
      });

      question.options.forEach((optionText, optIndex) => {
        const isChosen = selected === optIndex;
        const isRightOption = optIndex === question.correctIndex;
        let stateClass = '';
        if (isAnswered) {
          if (isRightOption) stateClass = 'is-correct';
          else if (isChosen) stateClass = 'is-incorrect';
        }

        const letter = String.fromCharCode(65 + optIndex);
        const btn = createElement(
          'button',
          {
            className: `quiz-option ${stateClass}`.trim(),
            attrs: {
              type: 'button',
              disabled: isAnswered ? 'disabled' : null,
              'aria-pressed': String(isChosen)
            }
          },
          [
            createElement('span', { className: 'quiz-option-key', text: letter }),
            createElement('span', { className: 'quiz-option-text', text: optionText })
          ]
        );

        btn.addEventListener('click', () => {
          if (answers.has(question.id)) return;
          answers.set(question.id, optIndex);
          renderQuestions();
          updateScore();
          announceStatus(
            optIndex === question.correctIndex
              ? `Question ${qIndex + 1} correct.`
              : `Question ${qIndex + 1} incorrect. Review the explanation.`
          );
        });

        optionsWrapper.appendChild(btn);
      });

      const feedback = isAnswered
        ? createElement(
            'div',
            {
              className: `quiz-feedback ${isCorrect ? 'is-correct' : 'is-incorrect'}`,
              attrs: { role: 'status' }
            },
            [
              createElement('strong', {
                text: isCorrect ? '✓ Correct: ' : '✕ Not quite: '
              }),
              createElement('span', { text: question.explanation })
            ]
          )
        : null;

      const card = createElement('article', { className: 'quiz-card' }, [
        createElement('p', {
          className: 'quiz-question-label',
          text: `Question ${qIndex + 1} of ${QUIZ_QUESTIONS.length}`
        }),
        createElement('h3', { className: 'quiz-question-text', text: question.question }),
        optionsWrapper,
        feedback
      ]);

      listContainer.appendChild(card);
    });
  }

  resetButton?.addEventListener('click', () => {
    answers.clear();
    renderQuestions();
    updateScore();
    announceStatus('Learning challenge reset.');
  });

  renderQuestions();
  updateScore();
}
