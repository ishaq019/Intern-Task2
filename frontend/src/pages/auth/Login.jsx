import axios from "axios";
import React, { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "../../context/AuthContext";
import { API_URL } from "../../config/api";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.post(`${API_URL}/auth/login`, form);
      login(data.user, data.token);
      toast.success("Login successful");
      navigate(data.user.role === "admin" ? "/admin" : "/student");
    } catch (err) {
      toast.error(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="auth-page">
      {/* <section className="auth-hero card">
        <p className="eyebrow">Quiz workspace</p>
        <h1>Sign in to manage exams, assignments, and results.</h1>
        <p className="muted">
          Track assessments in one place with a cleaner dashboard, faster
          navigation, and clearer analytics.
        </p>

        <div className="auth-highlights">
          <span>Exam creation</span>
          <span>Student assignments</span>
          <span>Report analytics</span>
        </div>
      </section> */}

      <form className="card form auth-form" onSubmit={submit}>
        <div className="form-heading">
          <p className="eyebrow">Welcome back</p>
          <h2>Login</h2>
          <p className="muted">Use your account to continue.</p>
        </div>

        <label className="field-group">
          <span>Email</span>
          <input
            value={form.email}
            placeholder="name@example.com"
            type="email"
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </label>

        <label className="field-group">
          <span>Password</span>
          <input
            value={form.password}
            placeholder="Enter your password"
            type="password"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>

        <button>Login</button>

        <p className="auth-footer">
          No account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}
