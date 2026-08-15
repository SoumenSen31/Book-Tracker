import React, { useState } from "react";
// import { useAuth } from "../hooks/useAuth";
import { useAuth } from "../context/AuthContext";   // ✅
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

  return (
    <div className="w-full flex justify-center p-4">
      <div className="bg-base-700 p-5 md:p-10 w-full md:w-3/4 lg:w-1/2 rounded border border-neutral-200">
        <p className="text-lg font-bold mb-4">
          {mode === "login" ? "Log in to your account" : "Create an account"}
        </p>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === "signup" && (
            <fieldset className="fieldset w-full">
              <legend className="fieldset-legend">Name</legend>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                type="text"
                className="input bg-transparent w-full"
                placeholder="Your name"
                required
              />
            </fieldset>
          )}
          <fieldset className="fieldset w-full">
            <legend className="fieldset-legend">Email</legend>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              className="input bg-transparent w-full"
              placeholder="you@example.com"
              required
            />
          </fieldset>
          <fieldset className="fieldset w-full">
            <legend className="fieldset-legend">Password</legend>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              className="input bg-transparent w-full"
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
          </fieldset>

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="btn w-full bg-transparent border border-neutral-500"
          >
            {loading ? "Please wait..." : mode === "login" ? "Log In" : "Sign Up"}
          </button>
        </form>

        <p className="text-sm mt-4 opacity-70 text-center">
          {mode === "login" ? "Don't have an account?" : "Already have an account?"}{" "}
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "signup" : "login")}
            className="underline"
          >
            {mode === "login" ? "Sign up" : "Log in"}
          </button>
        </p>
      </div>
    </div>
  );
};

export default Auth;