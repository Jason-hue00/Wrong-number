
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState("");

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setNotice("");
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) throw error;

        router.push("/");
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password
        });

        if (error) throw error;

        if (!data.session) {
          setNotice("Account created! Check your email for a confirmation link before signing in.");
        } else {
          router.push("/");
          router.refresh();
        }
      }
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{
      minHeight: "100vh",
      background: "#111019",
      color: "#f5edf2",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "24px",
      fontFamily: "Arial, sans-serif"
    }}>
      <section style={{
        width: "100%",
        maxWidth: "420px",
        background: "#292432",
        padding: "32px",
        borderRadius: "18px",
        border: "1px solid #514454"
      }}>
        <div style={{
          color: "#E7A1B5",
          fontSize: "13px",
          letterSpacing: "3px",
          marginBottom: "20px"
        }}>
          WRONG NUMBER
        </div>

        <h1 style={{ fontSize: "32px", marginBottom: "10px" }}>
          {isLogin ? "Welcome back." : "Your story starts here."}
        </h1>

        <p style={{ color: "#c5b9c7", lineHeight: 1.6 }}>
          {isLogin
            ? "Sign in and return to the conversations that matter."
            : "Create your account and enter the story universe."}
        </p>

        <form onSubmit={handleSubmit}>
          <label style={{ display: "block", marginTop: "24px" }}>
            Email address
          </label>

          <input
            type="email"
            required
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "14px",
              marginTop: "8px",
              borderRadius: "8px",
              border: "1px solid #65576a",
              background: "#17141e",
              color: "white"
            }}
          />

          <label style={{ display: "block", marginTop: "18px" }}>
            Password
          </label>

          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            autoComplete={isLogin ? "current-password" : "new-password"}
            style={{
              width: "100%",
              boxSizing: "border-box",
              padding: "14px",
              marginTop: "8px",
              borderRadius: "8px",
              border: "1px solid #65576a",
              background: "#17141e",
              color: "white"
            }}
          />

          {notice && (
            <p style={{
              color: "#E8C58C",
              fontSize: "14px",
              lineHeight: 1.5,
              marginTop: "16px"
            }}>
              {notice}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "15px",
              marginTop: "24px",
              border: "none",
              borderRadius: "8px",
              background: "#E7A1B5",
              color: "#17121a",
              fontWeight: "bold",
              fontSize: "15px",
              cursor: "pointer",
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        <p style={{
          textAlign: "center",
          marginTop: "24px",
          color: "#c5b9c7",
          fontSize: "14px"
        }}>
          {isLogin ? "New to Wrong Number?" : "Already have an account?"}
          {" "}
          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setNotice("");
            }}
            style={{
              border: "none",
              background: "transparent",
              color: "#E7A1B5",
              fontWeight: "bold",
              cursor: "pointer"
            }}
          >
            {isLogin ? "Create account" : "Sign in"}
          </button>
        </p>
      </section>
    </main>
  );
}
