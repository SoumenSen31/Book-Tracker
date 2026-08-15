import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";

const Auth = () => {
  const { login, signup, loading, error } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (mode === "login") await login(email, password);
      else await signup(name, email, password);
    } catch {
      /* error is surfaced via context */
    }
  };

  const inputClass =
    "input bg-[var(--surface-2)] border border-[var(--border-c)] w-full focus:border-[var(--gold)] focus:outline-none";

  return (
    <div className="w-full min-h-screen flex justify-center items-center p-4">
      <div className="bg-[var(--surface)] p-6 md:p-10 w-full md:w-3/4 lg:w-1/2 rounded-2xl border border-[var(--border-c)] shadow-[0_0_40px_rgba(227,169,76,0.06)]">
        <p className="text-2xl font-display font-semibold mb-1">
          {mode === "login" ? "Welcome back" : "Start your shelf"}
        </p>
        <p className="text-sm text-[var(--text-muted)] mb-6">
          {mode === "login"
            ? "Log in to your account"
            : "Create an account to track your books"}
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === "signup" && (
            <fieldset className="fieldset w-full">
              <legend className="fieldset-legend text-[var(--text-muted)]">Name</legend>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
                className={inputClass}
                placeholder="Your name"
                required
              />
            </fieldset>
          )}
          <fieldset className="fieldset w-full">
            <legend className="fieldset-legend text-[var(--text-muted)]">Email</legend>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              className={inputClass}
              placeholder="you@example.com"
              required
            />
          </fieldset>
          <fieldset className="fieldset w-full">
            <legend className="fieldset-legend text-[var(--text-muted)]">Password</legend>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              className={inputClass}
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
          </fieldset>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn w-full bg-gradient-to-r from-[#f0c479] to-[#d1913a] text-[#1a1305] font-semibold border-none shadow-[0_0_20px_rgba(227,169,76,0.25)] hover:shadow-[0_0_28px_rgba(227,169,76,0.4)] transition-shadow"
          >
            {loading ? "Please wait..." : mode === "login" ? "Log In" : "Sign Up"}
          </button>
        </form>

        <p className="text-sm mt-5 text-[var(--text-muted)] text-center">
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            className="underline text-[var(--violet)]"
          >
            {mode === "login" ? "Sign up" : "Log in"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;