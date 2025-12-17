import React, { useState } from "react";
import "./studentLogin.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function StudentLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  function validate() {
    let ok = true;
    setEmailError("");
    setPasswordError("");

    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      setEmailError("The input field must contain @");
      ok = false;
    }
    if (!password) {
      setPasswordError("The text field cannot be empty");
      ok = false;
    }
    return ok;
  }

  function onSubmit(e) {
    e.preventDefault();
    validate(); // frontend only
  }

  return (
    <div className="page">
      <header className="header">
        <div className="brand">
          <span className="brandA">apprentis</span>
          <span className="brandB">Sage</span>
        </div>

        <div className="searchWrap">
          <div className="searchBox">
            <span className="searchIcon">🔍</span>
            <input placeholder="Search" />
          </div>
        </div>

        <div className="topRight">
          <button className="iconBtn" aria-label="moon">🌙</button>
          <div className="toggle">
            <span className="knob" />
          </div>
          <button className="iconBtn" aria-label="lang">🌐</button>
          <button className="topBtn">sign in</button>
          <button className="topBtn">sign up</button>
        </div>
      </header>

      <main className="main">
        {/* LEFT */}
        <section className="side">
          <div className="sideTitle">
            mise en avant de formations de moment <br />(tendance)
          </div>
          <div className="grid3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div className="cell" key={`l-${i}`} />
            ))}
          </div>
        </section>

        {/* CENTER */}
        <section className="center">
          <div className="tab">Apprenti</div>

          <div className="loginBox">
            <form onSubmit={onSubmit} className="form">
              <div className="block">
                <div className="label">Email</div>
                <div className={`inputRow ${emailError ? "err" : ""}`}>
                  <input
                    className="input"
                    type="text"
                    placeholder="Input"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                  {emailError ? <span className="errDot">!</span> : null}
                </div>
                {emailError ? <div className="errText">{emailError}</div> : null}
              </div>

              <div className="block">
                <div className="label">Password</div>
                <div className={`inputRow ${passwordError ? "err" : ""}`}>
                  <input
                    className="input"
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  {passwordError ? <span className="errDot">!</span> : null}
                </div>
                {passwordError ? <div className="errText">{passwordError}</div> : null}
              </div>

              <button className="connect" type="submit">
                connect
              </button>
            </form>
          </div>
        </section>

        {/* RIGHT */}
        <section className="side">
          <div className="sideTitle rightTitle">Commentaires positifs</div>
          <div className="grid3">
            {Array.from({ length: 9 }).map((_, i) => (
              <div className="cell" key={`r-${i}`} />
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="navBar">
          <button>acceuil</button>
          <button>Cours</button>
          <button>Formation</button>
          <button>Quiz</button>
          <button>Support</button>
        </div>

        <div className="socialWrap">
          <div className="socialBox">Liens reseaux sociaux</div>
        </div>
      </footer>
    </div>
  );
}
