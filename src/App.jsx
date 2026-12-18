import { useState, useEffect } from 'react';
import './App.css';

const STORAGE_KEY = 'studypulse_cards_v1';

const DEFAULT_CARDS = [
  {
    id: 1,
    subject: 'DBMS',
    question: 'What is ACID in database transactions?',
    answer: 'Atomicity, Consistency, Isolation, Durability — guarantees reliable processing of database transactions.',
    mastered: false
  },
  {
    id: 2,
    subject: 'React',
    question: 'What is the purpose of useEffect in React?',
    answer: 'Handles side effects like API calls, timers, and syncing state with LocalStorage after render.',
    mastered: true
  },
  {
    id: 3,
    subject: 'Algorithms',
    question: 'What is the time complexity of Binary Search?',
    answer: 'O(log n) because the search space is halved on each comparison.',
    mastered: false
  }
];

export default function App() {
  const [cards, setCards] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_CARDS;
    const parsed = JSON.parse(saved);
    return parsed.length > 0 ? parsed : DEFAULT_CARDS;
  });

  const [subject, setSubject] = useState('DBMS');
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [filter, setFilter] = useState('All');
  const [flippedIds, setFlippedIds] = useState({});
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizMode, setQuizMode] = useState(false);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cards));
  }, [cards]);

  const handleAddCard = (e) => {
    e.preventDefault();
    if (!question.trim() || !answer.trim()) return;
    const newCard = {
      id: Date.now(),
      subject: subject.trim() || 'General',
      question: question.trim(),
      answer: answer.trim(),
      mastered: false
    };
    setCards([newCard, ...cards]);
    setQuestion('');
    setAnswer('');
  };

  const toggleMastered = (id) => {
    setCards(cards.map((c) => (c.id === id ? { ...c, mastered: !c.mastered } : c)));
  };

  const deleteCard = (id) => {
    setCards(cards.filter((c) => c.id !== id));
  };

  const toggleFlip = (id) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const subjects = ['All', ...new Set(cards.map((c) => c.subject))];
  const visibleCards = filter === 'All' ? cards : cards.filter((c) => c.subject === filter);
  const masteredCount = cards.filter((c) => c.mastered).length;
  const progress = cards.length ? Math.round((masteredCount / cards.length) * 100) : 0;

  return (
    <div className="container">
      <header className="header">
        <div className="header-title">
          <h1>StudyPulse</h1>
          <p>Interactive Flashcard & Spaced-Review Study Tracker</p>
        </div>
        <div className="header-actions">
          <button
            className="btn-secondary"
            onClick={() => {
              setQuizMode(!quizMode);
              setQuizIndex(0);
            }}
          >
            {quizMode ? 'Exit Quiz Mode' : 'Start Quiz Mode'}
          </button>
        </div>
      </header>

      <div className="progress-card">
        <div className="progress-top">
          <strong>Mastery Progress: {masteredCount} / {cards.length} Cards</strong>
          <span>{progress}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {quizMode && visibleCards.length > 0 ? (
        <div className="card quiz-box">
          <span className="badge">{visibleCards[quizIndex % visibleCards.length].subject}</span>
          <h2>{visibleCards[quizIndex % visibleCards.length].question}</h2>
          {flippedIds['quiz'] && (
            <p className="quiz-answer">{visibleCards[quizIndex % visibleCards.length].answer}</p>
          )}
          <div className="row center">
            <button className="btn-primary" onClick={() => toggleFlip('quiz')}>
              {flippedIds['quiz'] ? 'Hide Answer' : 'Show Answer'}
            </button>
            <button
              className="btn-secondary"
              onClick={() => {
                setFlippedIds({});
                setQuizIndex((prev) => prev + 1);
              }}
            >
              Next Card →
            </button>
          </div>
        </div>
      ) : (
        <>
          <form className="card" onSubmit={handleAddCard}>
            <h2>Add New Study Flashcard</h2>
            <div className="row">
              <input
                type="text"
                placeholder="Subject (e.g., DBMS, OS, React)"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />
              <input
                type="text"
                placeholder="Question or concept..."
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                required
              />
            </div>
            <div className="row">
              <input
                type="text"
                placeholder="Concise answer or formula..."
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                required
              />
              <button type="submit" className="btn-primary">Add Flashcard</button>
            </div>
          </form>

          <div className="filter-bar">
            {subjects.map((sub) => (
              <button
                key={sub}
                className={filter === sub ? 'chip active' : 'chip'}
                onClick={() => setFilter(sub)}
              >
                {sub}
              </button>
            ))}
          </div>

          <div className="grid">
            {visibleCards.map((card) => (
              <div key={card.id} className={`card flashcard ${card.mastered ? 'mastered' : ''}`}>
                <div className="card-top">
                  <span className="badge">{card.subject}</span>
                  <button className="btn-delete" onClick={() => deleteCard(card.id)}>✕</button>
                </div>
                <h3>{card.question}</h3>
                {flippedIds[card.id] && <p className="answer-text">{card.answer}</p>}
                <div className="card-actions">
                  <button className="btn-outline" onClick={() => toggleFlip(card.id)}>
                    {flippedIds[card.id] ? 'Hide Answer' : 'Flip Answer'}
                  </button>
                  <button
                    className={card.mastered ? 'btn-mastered' : 'btn-outline'}
                    onClick={() => toggleMastered(card.id)}
                  >
                    {card.mastered ? '✓ Mastered' : 'Mark Mastered'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
