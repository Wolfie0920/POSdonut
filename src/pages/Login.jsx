import { useState } from "react";
import { Navigate } from "react-router-dom";
import { toEmail, useAuth } from "../context/AuthContext";
import StatusMessage from "../components/StatusMessage";

const WRONG = ["auth/invalid-credential", "auth/invalid-login-credentials", "auth/user-not-found", "auth/wrong-password", "auth/invalid-email"];
const MESSAGES = {
  "auth/unauthorized-domain": "This website address is not allowed in Firebase yet. Add it under Authentication → Settings → Authorized domains.",
  "auth/invalid-api-key": "The Firebase settings on this site are missing or wrong. Check the Environment Variables in Vercel, then redeploy.",
  "auth/api-key-not-valid.-please-pass-a-valid-api-key.": "The Firebase settings on this site are missing or wrong. Check the Environment Variables in Vercel, then redeploy.",
  "auth/network-request-failed": "Cannot reach Firebase. Check the internet connection.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
  "auth/user-disabled": "This account was disabled in Firebase.",
  "auth/operation-not-allowed": "Email/Password sign-in is not turned on in Firebase Authentication.",
};

export default function Login() {
  const { user, login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault(); setError(""); setInfo("");
    if (!username.trim() || !password) return setError("Enter your username and password.");
    setBusy(true);
    try { await login(username, password); } catch (err) {
      setError(MESSAGES[err.code] || (WRONG.includes(err.code)
        ? `No account matches ${toEmail(username)} with that password. Accounts are created in Firebase Authentication with that exact email.`
        : `Could not sign in (${err.code || "unknown error"}).`));
    }
    setBusy(false);
  };
  return (
    <div className="login">
      <form onSubmit={submit} noValidate>
        <input aria-label="Username" placeholder="username" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username" />
        <input aria-label="Password" type="password" placeholder="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" />
        <button className="btn" disabled={busy}>{busy ? "Signing in…" : "Login"}</button>
        <button type="button" className="link" onClick={() => setInfo("Ask the owner to reset your password in Firebase Authentication.")}>Forgot password</button>
        <StatusMessage type="error">{error}</StatusMessage>
        <StatusMessage type="success">{info}</StatusMessage>
      </form>
    </div>
  );
}
