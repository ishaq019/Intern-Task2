import axios from "axios";
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { API_URL } from "../../config/api";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "student" });
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/auth/register`, form);
      toast.success("Registered successfully");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Register failed");
    }
  };

  return (
    <div className="auth-page">
      {/* <section className="auth-hero card">
        <p className="eyebrow">New account</p>
        <h1>Set up access for students or admins.</h1>
        <p className="muted">
          Create a role-based account and start using the platform with a more
          polished, readable interface.
        </p>

        <div className="auth-highlights">
          <span>Role-based access</span>
          <span>Fast setup</span>
          <span>Secure login</span>
        </div>
      </section> */}

      <form className="card form auth-form" onSubmit={submit}>
        <div className="form-heading">
          <p className="eyebrow">Create account</p>
          <h2>Register</h2>
          <p className="muted">Choose the account type that fits your role.</p>
        </div>

        <label className="field-group">
          <span>Name</span>
          <input
            value={form.name}
            placeholder="Your full name"
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </label>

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
            placeholder="Create a password"
            type="password"
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </label>

        <label className="field-group">
          <span>Role</span>
          <select
            value={form.role}
            onChange={(e) => setForm({ ...form, role: e.target.value })}
          >
            <option value="student">Student</option>
            <option value="admin">Admin</option>
          </select>
        </label>

        <button>Register</button>

        <p className="auth-footer">
          Already have account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}
