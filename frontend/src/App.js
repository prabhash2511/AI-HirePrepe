// eslint-disable-next-line
import React, { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [role, setRole] = useState("");
  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [scores, setScores] = useState([]);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [time, setTime] = useState(30);
  const [typing, setTyping] = useState(false);

  const suggestions = [
    "Software Engineer",
    "Data Analyst",
    "Frontend Developer",
    "Backend Developer",
    "UI/UX Designer",
    "HR",
    "Product Manager"
  ];

    // ⏱ Timer
  useEffect(() => {
    if (!started || finished) return;

    if (time === 0) {
      if (input.trim() === "") {
        setInput("(No answer)");
      }
      return;
    }

    const timer = setTimeout(() => {
      setTime((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);

    // eslint-disable-next-line
  }, [time, started, finished]);
  

  // Start Interview
  const startInterview = async () => {
    if (!role) return alert("Enter a role");

    const res = await axios.post("https://hireprep-ai-backend-vb1s.onrender.com/generate", { role }); //   for offline :-  http://localhost:5000/

    setQuestions(res.data.questions);
    setMessages([{ sender: "ai", text: res.data.questions[0] }]);
    setStarted(true);
    setTime(30);
  };

  // Send Answer
  const sendMessage = async () => {
    if (!input && time !== 0) return;

    const userText = input || "(No answer)";
    setMessages(prev => [...prev, { sender: "user", text: userText }]);
    setInput("");
    setTyping(true);

    const res = await axios.post("https://hireprep-ai-backend-vb1s.onrender.com/evaluate", {
      answer: userText,
    });

    const feedback = res.data.text;

    // Extract score
    const match = feedback.match(/(\d+)\/10/);
    const score = match ? parseInt(match[1]) : 0;

    setScores(prev => [...prev, score]);

    setTimeout(() => {
      setTyping(false);
      setMessages(prev => [...prev, { sender: "ai", text: feedback }]);
    }, 1200);

    // Next Question
    if (current + 1 < questions.length) {
      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          { sender: "ai", text: questions[current + 1] },
        ]);
        setCurrent(current + 1);
        setTime(30);
      }, 2000);
    } else {
      setFinished(true);
    }
  };

  // Progress %
  const progress = ((current + 1) / questions.length) * 100;

  // Total score
  const totalScore =
    scores.reduce((a, b) => a + b, 0) + " / " + (questions.length * 10);

  // Average score
  const avgScore =
    scores.length > 0
      ? (scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)
      : 0;

  // Performance
  const getPerformance = () => {
    if (avgScore >= 8) return "Excellent";
    if (avgScore >= 6) return "Good";
    if (avgScore >= 4) return "Average";
    return "Needs Improvement";
  };

  // Recommendations
  const getRecommendation = () => {
    if (avgScore >= 8)
      return "Great job! You have strong understanding and communication skills.";
    if (avgScore >= 6)
      return "Good performance. Try adding more examples and clarity.";
    if (avgScore >= 4)
      return "Work on structuring answers and explaining concepts better.";
    return "Practice more. Focus on fundamentals and confidence.";
  };

  return (
    <div className="container">
      <h1 className="title">HirePrep AI</h1>
      <p className="subtitle">
        Practice interviews with AI and improve your skills 🚀
      </p>

      {/* HOME */}
      {!started && (
        <div className="card">
          <h3>Enter Job Role</h3>

          <input
            className="input"
            placeholder="e.g. Data Scientist..."
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />

          <div className="suggestions">
            {suggestions.map((s, i) => (
              <div key={i} className="chip" onClick={() => setRole(s)}>
                {s}
              </div>
            ))}
          </div>

          <button onClick={startInterview}>Start Interview</button>
        </div>
      )}

      {/* INTERVIEW */}
      {started && (
        <>
          {/* Progress */}
          <div className="progress-container">
            <div className="progress-bar" style={{ width: `${progress}%` }} />
          </div>

          {/* Timer */}
          {!finished && <div className="timer">⏱ {time}s</div>}

          {/* Chat */}
          <div className="chat-box">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`message ${msg.sender === "user" ? "user" : "ai"}`}
              >
                {msg.text}
              </div>
            ))}

            {typing && <div className="message ai typing">AI is typing...</div>}
          </div>

          {/* Input */}
          {!finished && (
            <div className="input-box">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your answer..."
              />
              <button onClick={sendMessage}>Send</button>
            </div>
          )}

          {/* RESULT */}
          {finished && (
            <div className="card result">
              <h3>Interview Completed 🎉</h3>

              <div className="score-big">
                Total Score: {totalScore}
              </div>

              <div className="breakdown">
                <h4>Performance Breakdown</h4>
                <div>Average Score: {avgScore} / 10</div>
                <div>Performance Level: {getPerformance()}</div>
                <div>Questions Attempted: {questions.length}</div>
              </div>

              <div className="recommendations">
                <h4>Recommendations</h4>
                <p>{getRecommendation()}</p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;