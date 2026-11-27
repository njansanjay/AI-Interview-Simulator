import React, { useState, useEffect } from "react";
import API_URL from "./config";
import "./App.css";
import Landing, { AuthDialog, Brand, Icon } from "./Landing";
import { ADMIN_PAGE, AnswerField, Feedback, ResultList, WORKSPACE_PAGES, WorkspaceShortcut } from "./WorkspaceUI";

function App() {
  const [topic, setTopic] = useState("");
  const [name, setName] = useState("");        
  const [username, setUsername] = useState(""); 
  const [password, setPassword] = useState("");
  const [role, setRole] = useState(null);
  const [question, setQuestion] = useState("");
  const [quickQuestion, setQuickQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const [newQuestion, setNewQuestion] = useState("");
  const [newTopic, setNewTopic] = useState("");
  const [adminMsg, setAdminMsg] = useState("");
  const [allQuestions, setAllQuestions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const [editTopic, setEditTopic] = useState("");
  const [mode, setMode] = useState("normal"); // normal / interview
  const [timeLeft, setTimeLeft] = useState(30);
  const [locked, setLocked] = useState(false);
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scores, setScores] = useState([]);
  const [history, setHistory] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [token, setToken] = useState("");
  const [loginMode, setLoginMode] = useState("student");
  const [authAction, setAuthAction] = useState("login");
  const [authMessage, setAuthMessage] = useState("");
  const [authPending, setAuthPending] = useState(false);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [leaderboardLoaded, setLeaderboardLoaded] = useState(false);
  const [invalidTopic, setInvalidTopic] = useState(false);
  const [users, setUsers] = useState([]);
  const [results, setResults] = useState([]);
  const [showAuth, setShowAuth] = useState(false);
  const [page, setPage] = useState("home");
  const [listening, setListening] = useState(false);
  const [restoredSession, setRestoredSession] = useState(false);

useEffect(() => {
  const savedToken = localStorage.getItem("token");
  const savedRole = localStorage.getItem("role");

  if (savedToken) {
    setToken(savedToken);
    setRole(savedRole);
    setName(localStorage.getItem("name") || "");
  }
}, []);

useEffect(() => {
  if (!restoredSession) return;
  localStorage.setItem("mode", mode);
  localStorage.setItem("question", question);
  localStorage.setItem("currentIndex", currentIndex);
  localStorage.setItem("queue", JSON.stringify(queue));
  localStorage.setItem("scores", JSON.stringify(scores));
  localStorage.setItem("timeLeft", timeLeft);
  localStorage.setItem("name", name);
}, [restoredSession, mode, question, currentIndex, queue, scores, timeLeft, name]);

useEffect(() => {
  const savedMode = localStorage.getItem("mode");

  if (savedMode === "interview" && localStorage.getItem("token")) {
    setMode("interview");
    setPage("interview");
    setQuestion(localStorage.getItem("question") || "");
    setCurrentIndex(parseInt(localStorage.getItem("currentIndex")) || 0);
    setQueue(JSON.parse(localStorage.getItem("queue")) || []);
    setScores(JSON.parse(localStorage.getItem("scores")) || []);
    setTimeLeft(parseInt(localStorage.getItem("timeLeft")) || 30);
    setName(localStorage.getItem("name") || "");
  }
  setRestoredSession(true);
}, []);



  // 🎤 Speech Recognition setup
  const SpeechRecognition =
    window.SpeechRecognition || window.webkitSpeechRecognition;

  const recognition = SpeechRecognition ? new SpeechRecognition() : null;

  if (recognition) {
    recognition.continuous = false;
    recognition.lang = "en-US";
    recognition.interimResults = false;
  }

  // 🎤 Start speaking
  const startListening = () => {
    if (!recognition) {
      alert("Speech Recognition not supported in this browser");
      return;
    }

    setListening(true);

    recognition.start();

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setAnswer((prev) => prev + " " + transcript);
      setListening(false);
    };

    recognition.onerror = () => {
      setListening(false);
      alert("Speech recognition error");
    };

    recognition.onend = () => {
      setListening(false);
    };
  };

  const openAuth = action => {
    setAuthAction(action);
    setLoginMode("student");
    setAuthMessage("");
    setShowAuth(true);
  };

  const completeLogin = (sessionToken, sessionRole, displayName) => {
    localStorage.setItem("token", sessionToken);
    localStorage.setItem("role", sessionRole);
    setToken(sessionToken);
    setRole(sessionRole);
    setName(displayName);
    setPassword("");
    setShowAuth(false);
    setPage("home");
  };

  const authenticate = async (endpoint, credentials, onSuccess, failureMessage) => {
    setAuthPending(true);
    setAuthMessage("");
    try {
      const response = await fetch(`${API_URL}/${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });
      const data = await response.json();
      if (data.success) {
        onSuccess(data);
      } else {
        setAuthMessage(failureMessage);
      }
    } catch {
      setAuthMessage("Could not reach the server. Try again in a moment.");
    } finally {
      setAuthPending(false);
    }
  };

  const handleLogin = event => {
    event.preventDefault();
    const account = username.trim();
    if (loginMode === "student" && authAction === "signup") {
      authenticate("signup", { email: account, password }, () => {
        setAuthAction("login");
        setAuthMessage("Account created. Sign in to continue.");
      }, "Could not create an account with that email.");
      return;
    }

    authenticate("login", { username: account, password }, data => {
      completeLogin(data.token, data.role, data.role === "student" ? account.split("@")[0] : "");
    }, "Check your credentials and try again.");
  };

  const handleGoogleLogin = credential => {
    const failureMessage = "Google sign-in could not be completed. Try again.";
    if (!credential?.credential) {
      setAuthMessage(failureMessage);
      return;
    }
    authenticate("google-login", { token: credential.credential }, data => {
      completeLogin(data.token, "student", data.name || "");
    }, failureMessage);
  };

  // generate question
const generateQuestion = async () => {
  setMode("quick");
  setAnswer("");
  setResult(null);
  setInvalidTopic(false); // ✅ ADD THIS AT TOP

  try {
    const res = await fetch(`${API_URL}/generate-question/${encodeURIComponent(topic.trim().toLowerCase())}`);

    const data = await res.json();

    if (!data.question || data.question === "No questions found") {
      setQuickQuestion("");
      setAnswer("");
      setInvalidTopic(true);
      setResult(null);
      return;
    }

    setQuickQuestion(data.question);
  } catch (err) {
    console.error(err);
    alert("Server error");
  }
};
  const addQuestion = () => {
  fetch(`${API_URL}/add-question`, {
    method: "POST",
    headers: {
  "Content-Type": "application/json",
  "Authorization": "Bearer " + token
},
    body: JSON.stringify({
  text: newQuestion,
  topic: newTopic
})
  })
    .then(res => res.json())
    .then(data => {
      if (data.detail === "Unauthorized") {
  alert("Session expired. Login again.");
  logout();
  return;
}
      setAdminMsg(data.message);
      setNewQuestion("");
    })
    .catch(() => setAdminMsg("Error adding question"));
};

  // submit answer
  const submitAnswer = () => {
  fetch(`${API_URL}/submit-ai`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question: mode === "interview" ? question : quickQuestion,
      answer: answer,
    }),
  })
    .then((res) => res.json())
    .then((data) => {
      if (!data || typeof data.score !== "number") {
        console.error("Invalid response:", data);
        setResult({ score: 0, feedback: "Server error" });
        return;
      }

      setResult(data);

if (mode === "interview") {
  setLocked(true);

  // ✅ store score immediately
  setScores(prev => [
    ...prev,
    typeof data.score === "number" ? data.score : 0
  ]);
}
    })
    .catch((err) => {
      console.error("Submit error:", err);
      setResult({ score: 0, feedback: "Server error" });
    });
};

  // fetch all questions
const fetchQuestions = () => {
  fetch(`${API_URL}/public-questions`)
    .then(res => res.json())
    .then(data => setAllQuestions(data));
};

// delete
const deleteQuestion = (id) => {
  fetch(`${API_URL}/delete-question/${id}`, {
    method: "DELETE",
    headers: {
      "Authorization": "Bearer " + token
    }
  })
    .then(res => res.json())
    .then(data => {
      if (data.detail === "Unauthorized") {
        alert("Session expired. Login again.");
        logout();
        return;
      }

      fetchQuestions();
    });
};

const loadUsers = () => {
fetch(`${API_URL}/admin/users`, {
      headers: {
      Authorization: "Bearer " + token
    }
  })
    .then(res => res.json())
    .then(data => setUsers(data));

  // ALSO LOAD RESULTS
 fetch(`${API_URL}/admin/results`, {
    headers: {
      Authorization: "Bearer " + token
    }
  })
    .then(res => res.json())
    .then(data => setResults(data));
};


const deleteUser = (email) => {
  fetch(`${API_URL}/admin/delete-user/${email}`, {
    method: "DELETE",
    headers: {
      Authorization: "Bearer " + localStorage.getItem("token")
    }
  })
    .then(res => res.json())
    .then(() => loadUsers());
};

const deleteAdminResult = (id) => {
  fetch(`${API_URL}/admin/delete-result/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: "Bearer " + token
    }
  })
    .then(res => res.json())
    .then(() => loadUsers()); // reload everything
};



// start editing
const startEdit = (q) => {
  setEditingId(q.id);
  setEditText(q.text);
  setEditTopic(q.topic);
};

const logout = () => {
  localStorage.clear();

  setToken("");
  setRole(null);

  setPage("home");

  setQuestion("");
  setQuickQuestion("");
  setName("");
  setMode("normal");
  setQueue([]);
  setScores([]);
  setLocked(false);
  setResult(null);
};

// update
const updateQuestion = () => {
  fetch(`${API_URL}/update-question/${editingId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + token
    },
    body: JSON.stringify({
      text: editText,
      topic: editTopic
    })
  })
    .then(res => res.json())
    .then(data => {
      if (data.detail === "Unauthorized") {
        alert("Session expired. Login again.");
        logout();
        return;
      }

      setEditingId(null);
      fetchQuestions();
    });
};

const startInterview = () => {
  fetch(`${API_URL}/public-questions`)
    .then(res => res.json())
    .then(data => {
      console.log("DATA:", data);

      if (!Array.isArray(data) || data.length === 0) {
        alert("No questions found in DB ❌");
        return;
      }

      const shuffled = data.sort(() => 0.5 - Math.random()).slice(0, 10);

      console.log("QUEUE LENGTH:", shuffled.length); // ✅ moved AFTER

      if (!shuffled[0]) {
        alert("Questions not loaded properly ❌");
        return;
      }

      setQueue(shuffled);
      setCurrentIndex(0);
      setScores([]);
      setMode("interview");

      setQuestion(shuffled[0].text);
      setAnswer("");
      setResult(null);

      setTimeLeft(30);
      setLocked(false);
    })
    .catch(err => {
      console.error(err);
      alert("Failed to load questions ❌");
    });
};

const handleAutoNext = React.useCallback(() => {
  const updatedScores = scores;

  const next = currentIndex + 1;

  if (next >= queue.length) {
    setMode("normal");

    const avg =
      updatedScores.reduce((a, b) => a + b, 0) / updatedScores.length;

    fetch(`${API_URL}/save-result`, {
  method: "POST",
  headers: { 
    "Content-Type": "application/json",
    "Authorization": "Bearer " + token
  },
  body: JSON.stringify({
    score: avg.toFixed(2),
    total: 10
  })
  
})

  .then(res => res.json())
  .then(data => {
    console.log("SAVE RESULT:", data);
  })
  .catch(err => console.error(err));

alert("Interview Finished! Avg Score: " + avg.toFixed(2));
    return;
  }

  setCurrentIndex(next);
  setQuestion(queue[next].text);
  setAnswer("");
  setResult(null);

  setTimeLeft(30);
  setLocked(false);

}, [scores, currentIndex, queue, token]);

  useEffect(() => {
  if (locked && mode === "interview") {
    const t = setTimeout(() => {
      handleAutoNext();
    }, 2000);

    return () => clearTimeout(t);
  }
}, [locked, mode, handleAutoNext]);




// const nextQuestion = () => {
//   const next = currentIndex + 1;

//   if (next >= queue.length) {
//     setMode("normal");
//     alert(
//       "Interview finished. Avg score: " +
//         (
//           scores.reduce((a, b) => a + b, 0) / scores.length
//         ).toFixed(2)
//     );
//     return;
//   }

//   setCurrentIndex(next);
//   setQuestion(queue[next].text);
//   setAnswer("");
//   setResult(null);
// };

const endInterview = () => {
  const finalScores = [...scores];

  // include current question score if exists
  if (result && result.score !== undefined) {
    finalScores.push(result.score);
  }

  if (finalScores.length === 0) {
    alert("No answers submitted");
    return;
  }

  const avg =
    finalScores.reduce((a, b) => a + b, 0) / finalScores.length;

  // save result
 fetch(`${API_URL}/save-result`, {
  method: "POST",
  headers: { 
    "Content-Type": "application/json",
    "Authorization": "Bearer " + token
  },
  body: JSON.stringify({
    score: avg.toFixed(2),
    total: finalScores.length
  })
})
.then(res => res.json())
.then(data => {
  console.log("SAVE RESULT RESPONSE:", data);
});
  setMode("normal");

  alert("Interview Ended! Avg Score: " + avg.toFixed(2));
};

const fetchHistory = () => {
  fetch(`${API_URL}/results`)
    .then(res => res.json())
    .then(data => {
      if (!Array.isArray(data)) throw new Error("Invalid history response");
      setHistory(data);
      setHistoryLoaded(true);
    })
    .catch(() => alert("Failed to load interview history"));
};

const deleteResult = (id) => {
  fetch(`${API_URL}/delete-result/${id}`, {
    method: "DELETE",
    headers: {
  "Authorization": "Bearer " + token
}
  })
    .then(res => res.json())
.then(data => {
  if (data.detail === "Unauthorized") {
  alert("Session expired. Login again.");
  logout();
  return;
}
  if (data.message === "Unauthorized") {
    alert("Admin login required");
    return;
  }
  fetchHistory();
  loadLeaderboard();
})
    .catch((err) => {
  console.error(err);
  alert("Delete failed");
});
};

const clearResults = () => {
  fetch(`${API_URL}/clear-results`, {
  method: "DELETE",
  headers: {
  "Authorization": "Bearer " + token
}
})
    .then(res => res.json())
  .then(data => {
    if (data.detail === "Unauthorized") {
  alert("Session expired. Login again.");
  logout();
  return;
}
    if (data.message === "Unauthorized") {
      alert("Admin login required");
      return;
    }
    setHistory([]);  // only clear if success
  })
    .catch(() => alert("Clear failed"));
};

// const deleteHistory = (id) => {
//   fetch(`http://127.0.0.1:8000/delete-result/${id}`, {
//     method: "DELETE",
//     headers: {
//       "Authorization": "Bearer " + token
//     }
//   })
//   .then(res => res.json())
//   .then(data => {
//     console.log("DELETE HISTORY:", data);

//     if (data.message === "Unauthorized") {
//       alert("Admin login required");
//       return;
//     }

//     fetchHistory();
//     loadLeaderboard();
//   })
//   .catch(err => {
//     console.error(err);
//     alert("Delete failed");
//   });
// };

const clearLeaderboard = () => {
  fetch(`${API_URL}/clear-results`, {
    method: "DELETE",
    headers: {
  "Authorization": "Bearer " + token
}
  })
    .then(res => res.json())
.then(data => {
  if (data.message === "Unauthorized") {
    alert("Admin login required");
    return;
  }
  loadLeaderboard();
})
    .catch(() => alert("Clear failed"));
};


const deleteLeaderboard = (id) => {
  fetch(`${API_URL}/delete-leaderboard/${id}`, {
    method: "DELETE",
    headers: {
      "Authorization": "Bearer " + token
    }
  })
  .then(res => res.json())
  .then(data => {
    console.log("DELETE LEADERBOARD:", data);

    if (data.message === "Unauthorized") {
      alert("Admin login required");
      return;
    }

    loadLeaderboard();
  })
  .catch(err => {
    console.error(err);
    alert("Delete failed");
  });
};



const loadLeaderboard = () => {
  fetch(`${API_URL}/leaderboard`)
    .then(res => res.json())
    .then(data => {
      if (!Array.isArray(data)) throw new Error("Invalid leaderboard response");
      setLeaderboard(data);
      setLeaderboardLoaded(true);
    })
    .catch(() => alert("Failed to load leaderboard"));
};

useEffect(() => {
  if (mode !== "interview" || locked) return;

  if (timeLeft <= 0) {
    handleAutoNext();
    return;
  }
  

  const timer = setTimeout(() => {
    setTimeLeft(prev => prev - 1);
  }, 1000);

  return () => clearTimeout(timer);
}, [timeLeft, mode, locked, handleAutoNext]);

// if (!loggedIn) {
//   return (
//     <div style={{ padding: "20px" }}>
//       <h2>Login</h2>

//       <input
//         placeholder="Username"
//         value={username}
//         onChange={(e) => setUsername(e.target.value)}
//       />

//       <br /><br />

//       <input
//         type="password"
//         placeholder="Password"
//         value={password}
//         onChange={(e) => setPassword(e.target.value)}
//       />

//       <br /><br />

//       <button onClick={handleLogin}>Login</button>
//     </div>
//   );
// }

  if (!token) {
    return (
      <Landing onSignIn={() => openAuth("login")} onSignUp={() => openAuth("signup")}>
        {showAuth && (
          <AuthDialog
            mode={loginMode}
            action={authAction}
            onModeChange={mode => { setLoginMode(mode); setAuthMessage(""); }}
            onActionChange={action => { setAuthAction(action); setAuthMessage(""); }}
            onClose={() => setShowAuth(false)}
            onSubmit={handleLogin}
            onGoogle={handleGoogleLogin}
            username={username}
            onUsernameChange={setUsername}
            password={password}
            onPasswordChange={setPassword}
            pending={authPending}
            error={authMessage}
          />
        )}
      </Landing>
    );
  }

  const displayName = name || (role === "admin" ? "Admin" : "Student");
  const navItems = role === "admin" ? [...WORKSPACE_PAGES, ADMIN_PAGE] : WORKSPACE_PAGES;
  const currentPage = navItems.find(item => item.id === page) || navItems[0];
  const inInterview = mode === "interview" && Boolean(question);

  return (
    <div className="workspace">
      <aside className="sidebar">
        <button className="brand-link ghost" onClick={() => setPage("home")}><Brand /></button>
        <nav className="workspace-nav" aria-label="Workspace navigation">
          {navItems.map(({ id, title, icon }) => (
            <button key={id} className="ghost" aria-current={page === id ? "page" : undefined} onClick={() => setPage(id)}>
              <Icon name={icon} size={18} />{title}
            </button>
          ))}
        </nav>
      </aside>

      <div className="workspace-body">
        <header className="workspace-header">
          <div className="workspace-breadcrumb"><span>Workspace</span><span aria-hidden="true">/</span><strong>{currentPage.title}</strong></div>
          <div className="account">
            <span className="avatar" aria-hidden="true">{displayName.trim().charAt(0).toUpperCase() || "S"}</span>
            <span className="account-name">{displayName}</span>
            <button className="ghost" onClick={logout}><Icon name="logout" size={17} /> <span>Sign out</span></button>
          </div>
        </header>

        <main className="workspace-main">
          {page === "home" && (
            <>
              <div className="page-heading"><h1>Welcome back, {displayName}.</h1></div>
              <section className="interview-banner" aria-labelledby="interview-banner-title">
                <div className="banner-copy">
                  <h2 id="interview-banner-title">Timed mock interview</h2>
                  <p>Practice under a timer and review AI feedback after each answer.</p>
                  <button onClick={() => setPage("interview")}>
                    {inInterview ? "Resume interview" : "Set up interview"}<Icon name="arrow" size={19} />
                  </button>
                </div>
                <div className="banner-details">
                  <div><strong>{queue.length && inInterview ? queue.length : 10}</strong><span>Questions</span></div>
                  <div><strong>30s</strong><span>Per question</span></div>
                </div>
              </section>
              <section className="dashboard-section" aria-labelledby="home-options">
                <h2 id="home-options">Practice and progress</h2>
                <div className="dashboard-grid">
                  <WorkspaceShortcut icon="practice" title="Quick Practice" description="Focus on one topic at a time." onClick={() => setPage("practice")} />
                  <WorkspaceShortcut icon="performance" title="Performance" description="View interview history and the leaderboard." onClick={() => setPage("dashboard")} />
                  {role === "admin" && <WorkspaceShortcut icon="admin" title="Admin" description="Manage questions, users, and results." onClick={() => setPage("admin")} />}
                </div>
              </section>
            </>
          )}

          {page === "interview" && (
            <>
              <div className="page-heading"><h1>Mock interview</h1><p>Up to 10 technical questions, with 30 seconds to answer each.</p></div>
              {!inInterview && (
                <section className="card form-card" aria-labelledby="setup-heading">
                  <h2 id="setup-heading">Interview setup</h2>
                  <form onSubmit={event => { event.preventDefault(); if (name.trim()) startInterview(); }}>
                    <label>Your name<input value={name} onChange={event => setName(event.target.value)} required /></label>
                    <button>Start interview <Icon name="arrow" size={17} /></button>
                  </form>
                </section>
              )}
              {inInterview && (
                <section className="card question-box" aria-labelledby="interview-question">
                  <div className="question-meta"><strong>Question {currentIndex + 1} of {queue.length || 10}</strong><span className={`timer${timeLeft <= 5 ? " timer-low" : ""}`}><Icon name="clock" size={17} /> {timeLeft}s remaining</span></div>
                  <progress value={currentIndex + 1} max={queue.length || 10} aria-label="Interview progress" />
                  <h2 id="interview-question">{question}</h2>
                  <AnswerField value={answer} onChange={setAnswer} onSpeak={startListening} onSubmit={submitAnswer} listening={listening} disabled={locked} />
                  <Feedback result={result} />
                  <div className="question-end"><button onClick={endInterview} className="danger">End interview</button></div>
                </section>
              )}
            </>
          )}

          {page === "practice" && (
            <>
              <div className="page-heading"><h1>Quick Practice</h1><p>Choose a topic and work through questions at your own pace.</p></div>
              {inInterview ? (
                <section className="card form-card"><h2>Interview in progress</h2><p>Finish your timed session to start Quick Practice.</p><button onClick={() => setPage("interview")}>Resume interview <Icon name="arrow" size={17} /></button></section>
              ) : (
                <>
                  <section className="card form-card" aria-labelledby="practice-topic">
                    <h2 id="practice-topic">Choose a topic</h2>
                    <form onSubmit={event => { event.preventDefault(); if (topic.trim()) generateQuestion(); }}>
                      <label>Topic<input list="practice-topics" placeholder="Example: os" value={topic} onChange={event => setTopic(event.target.value)} required /></label>
                      <datalist id="practice-topics"><option value="os">Operating systems</option><option value="dbms">Database management</option><option value="oops">Object-oriented programming</option></datalist>
                      {invalidTopic && <p className="notice" role="status">No questions found. Try os, dbms, or oops.</p>}
                      <button>Generate question <Icon name="arrow" size={17} /></button>
                    </form>
                  </section>
                  {quickQuestion && (
                    <section className="card question-box" aria-labelledby="practice-question">
                      <h2 id="practice-question">{quickQuestion}</h2>
                      <AnswerField value={answer} onChange={setAnswer} onSpeak={startListening} onSubmit={submitAnswer} listening={listening} />
                      <Feedback result={result} />
                      {mode === "quick" && <div className="question-end"><button className="secondary" onClick={generateQuestion}>Next question <Icon name="arrow" size={17} /></button></div>}
                    </section>
                  )}
                </>
              )}
            </>
          )}

          {page === "dashboard" && (
            <>
              <div className="page-heading"><h1>Performance</h1><p>Review recent interview results and see the top scores.</p></div>
              <div className="dashboard-grid">
                <ResultList title="Interview history" items={history} loaded={historyLoaded} onLoad={fetchHistory} onDelete={role === "admin" ? deleteResult : null} onClear={role === "admin" ? clearResults : null} />
                <ResultList title="Leaderboard" items={leaderboard} loaded={leaderboardLoaded} onLoad={loadLeaderboard} onDelete={role === "admin" ? deleteLeaderboard : null} onClear={role === "admin" ? clearLeaderboard : null} ranked />
              </div>
            </>
          )}

          {page === "admin" && role === "admin" && (
            <>
              <div className="page-heading"><h1>Admin</h1><p>Manage the question bank, users, and interview results.</p></div>
              <div className="dashboard-grid admin-grid">
                <section className="card form-card">
                  <div className="section-heading"><h2>Question bank</h2><button className="secondary" onClick={fetchQuestions}>Load questions</button></div>
                  <ul className="data-list">
                    {allQuestions.map(item => (
                      <li key={item.id}>
                        {editingId === item.id ? (
                          <form onSubmit={event => { event.preventDefault(); updateQuestion(); }}>
                            <label>Topic<input value={editTopic} onChange={event => setEditTopic(event.target.value)} required /></label>
                            <label>Question<textarea value={editText} onChange={event => setEditText(event.target.value)} rows={3} required /></label>
                            <div className="button-row"><button>Save</button><button type="button" className="secondary" onClick={() => setEditingId(null)}>Cancel</button></div>
                          </form>
                        ) : (
                          <div className="data-row">
                            <div><span className="data-tag">{item.topic}</span><p>{item.text}</p></div>
                            <div className="button-row"><button className="secondary" onClick={() => startEdit(item)}>Edit</button><button className="danger" onClick={() => deleteQuestion(item.id)}>Delete</button></div>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                </section>
                <section className="card form-card">
                  <h2>Add a question</h2>
                  <form onSubmit={event => { event.preventDefault(); addQuestion(); }}>
                    <label>Topic<input value={newTopic} onChange={event => setNewTopic(event.target.value)} required /></label>
                    <label>Question<textarea value={newQuestion} onChange={event => setNewQuestion(event.target.value)} rows={3} required /></label>
                    <button>Add question</button>
                    {adminMsg && <p role="status">{adminMsg}</p>}
                  </form>
                </section>
              </div>
              <section className="card">
                <div className="section-heading"><h2>Users and results</h2><button className="secondary" onClick={loadUsers}>Load users</button></div>
                <ul className="data-list">
                  {users.map(user => (
                    <li key={user.email}>
                      <div className="data-row"><strong>{user.email}</strong><button className="danger" onClick={() => deleteUser(user.email)}>Delete user</button></div>
                      <ul className="user-results">
                        {results.filter(item => item.username === user.email).map(item => (
                          <li className="data-row" key={item.id}><span>Score {item.score} / {item.total}</span><button className="danger" onClick={() => deleteAdminResult(item.id)}>Delete result</button></li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
