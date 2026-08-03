import {
  Activity,
  Brain,
  Check,
  Ear,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  MessageCircle,
  Mic2,
  Sparkles,
  Volume2,
  Waves,
} from "lucide-react";

import {
  useMemo,
  useState,
} from "react";

import {
  useNavigate,
} from "react-router-dom";

import {
  loginUser,
  saveAuthSession,
} from "../api/authApi";

const THERAPY_WORDS = [
  "Articulation",
  "Language",
  "Fluency",
  "Voice",
  "AAC",
  "Communication",
  "Confidence",
  "Progress",
];

const DAILY_QUOTES = [
  "Helping every voice be heard.",
  "Communication creates connection.",
  "Small steps become lifelong progress.",
  "Every session can change a future.",
];

function Login() {
  const navigate =
    useNavigate();

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] =
    useState("");

  const [focusedField, setFocusedField] =
    useState("");

  const [loginState, setLoginState] =
    useState("idle");

  const [showDemoPopup, setShowDemoPopup] =
    useState(false);

  const quote =
    useMemo(() => {
      const dayIndex =
        new Date().getDate() %
        DAILY_QUOTES.length;

      return DAILY_QUOTES[
        dayIndex
      ];
    }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!email.trim()) {
      setError(
        "Please enter your email."
      );
      return;
    }

    if (!password.trim()) {
      setError(
        "Please enter your password."
      );
      return;
    }

    setError("");
    setLoginState("loading");

    try {
      const result =
        await loginUser(
          email.trim(),
          password
        );

      saveAuthSession({
        token: result.token,
        user: result.user,
      });

      setLoginState("success");

      window.setTimeout(() => {
        navigate("/dashboard");
      }, 850);
    } catch (loginError) {
      setLoginState("idle");

      setError(
        loginError.message ||
          "Could not sign in. Please try again."
      );
    }
  }

  const isLoading =
    loginState === "loading";

  const isSuccess =
    loginState === "success";

  return (
    <main
      className={`login-experience ${
        focusedField
          ? `focus-${focusedField}`
          : ""
      }`}
    >
      <div className="login-orb login-orb-one" />
      <div className="login-orb login-orb-two" />
      <div className="login-orb login-orb-three" />

      <section className="login-visual-panel">
        <div className="login-visual-brand">
          <div className="login-visual-logo">
            <Waves size={28} />
          </div>

          <div>
            <h1>SpeechCare</h1>

            <p>
              Modern therapy workspace
            </p>
          </div>
        </div>

        <div className="login-keywords">
          {THERAPY_WORDS.map(
            (word, index) => (
              <span
                key={word}
                style={{
                  "--keyword-index":
                    index,
                }}
              >
                {word}
              </span>
            )
          )}
        </div>

        <div className="login-therapy-scene">
          <div className="login-scene-ring ring-one" />
          <div className="login-scene-ring ring-two" />
          <div className="login-scene-ring ring-three" />

          <div className="login-central-voice">
            <Mic2 size={34} />

            <span className="login-voice-pulse pulse-one" />
            <span className="login-voice-pulse pulse-two" />
          </div>

          <div className="login-floating-icon icon-message">
            <MessageCircle size={22} />
          </div>

          <div className="login-floating-icon icon-ear">
            <Ear size={22} />
          </div>

          <div className="login-floating-icon icon-brain">
            <Brain size={22} />
          </div>

          <div className="login-floating-icon icon-progress">
            <Activity size={22} />
          </div>

          <div className="login-floating-icon icon-sound">
            <Volume2 size={22} />
          </div>
        </div>

        <div className="login-waveform">
          {Array.from(
            { length: 36 },
            (_, index) => (
              <span
                key={index}
                style={{
                  "--wave-index":
                    index,
                }}
              />
            )
          )}
        </div>

        <div className="login-quote-card">
          <Sparkles size={18} />

          <div>
            <span>
              Today’s reminder
            </span>

            <strong>
              {quote}
            </strong>
          </div>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-glass-card">
          <div className="login-mobile-brand">
            <div className="login-logo">
              <Waves size={26} />
            </div>

            <div>
              <h1>SpeechCare</h1>

              <p>
                Therapy workspace
              </p>
            </div>
          </div>

          <div className="login-heading">
            <span>
              Welcome back
            </span>

            <h2>
              Enter your therapy workspace
            </h2>

            <p>
              Manage patients, sessions,
              progress, appointments, and
              billing from one calm space.
            </p>
          </div>

          <form
            className="login-form"
            onSubmit={
              handleSubmit
            }
          >
            <label>
              <span>
                Email address
              </span>

              <div className="login-input">
                <Mail size={18} />

                <input
                  type="email"
                  value={email}
                  placeholder="therapist@example.com"
                  disabled={
                    isLoading ||
                    isSuccess
                  }
                  onFocus={() =>
                    setFocusedField(
                      "email"
                    )
                  }
                  onBlur={() =>
                    setFocusedField("")
                  }
                  onChange={(event) => {
                    setEmail(
                      event.target.value
                    );

                    setError("");
                  }}
                />
              </div>
            </label>

            <label>
              <span>
                Password
              </span>

              <div className="login-input">
                <LockKeyhole
                  size={18}
                />

                <input
                  type={
                    showPassword
                      ? "text"
                      : "password"
                  }
                  value={password}
                  placeholder="Enter your password"
                  disabled={
                    isLoading ||
                    isSuccess
                  }
                  onFocus={() =>
                    setFocusedField(
                      "password"
                    )
                  }
                  onBlur={() =>
                    setFocusedField("")
                  }
                  onChange={(event) => {
                    setPassword(
                      event.target.value
                    );

                    setError("");
                  }}
                />

                <button
                  type="button"
                  className="password-toggle"
                  disabled={
                    isLoading ||
                    isSuccess
                  }
                  onClick={() =>
                    setShowPassword(
                      (current) =>
                        !current
                    )
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </label>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button
              type="submit"
              className={`login-submit ${
                isSuccess
                  ? "success"
                  : ""
              }`}
              disabled={
                isLoading ||
                isSuccess
              }
            >
              {isLoading && (
                <>
                  <span className="login-spinner" />
                  Preparing workspace...
                </>
              )}

              {isSuccess && (
                <>
                  <Check size={18} />
                  Welcome back
                </>
              )}

              {!isLoading &&
                !isSuccess &&
                "Sign In"}
            </button>
          </form>

          <button
            type="button"
            className="login-demo-trigger"
            onClick={() =>
              setShowDemoPopup(true)
            }
          >
            <Sparkles size={16} />

            <span>
              <strong>
                Demo access
              </strong>

              <small>
                Use the clinic account
                created in PostgreSQL
              </small>
            </span>
          </button>

          <p className="login-security-note">
            Secure access for authorized
            clinic staff only.
          </p>
        </div>
      </section>

      {showDemoPopup && (
        <div
          className="login-popup-backdrop"
          onClick={() =>
            setShowDemoPopup(false)
          }
        >
          <section
            className="login-popup"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <div className="login-popup-icon">
              <Sparkles size={22} />
            </div>

            <span>
              Demo mode
            </span>

            <h3>
              Explore SpeechCare freely
            </h3>

            <p>
              Use the registered clinic account
              to sign in to the live SpeechCare
              backend.
            </p>

            <button
              type="button"
              onClick={() => {
                setEmail(
                  "sara@speechcare.com"
                );

                setPassword(
                  "SpeechCare123!"
                );

                setShowDemoPopup(false);
              }}
            >
              Fill demo credentials
            </button>
          </section>
        </div>
      )}

      {isSuccess && (
        <div className="login-success-overlay">
          <div className="login-success-mark">
            <Check size={32} />
          </div>

          <span>
            Welcome back
          </span>

          <h2>
            Preparing your clinic
          </h2>

          <p>
            Loading today’s therapy
            workspace...
          </p>
        </div>
      )}
    </main>
  );
}

export default Login;