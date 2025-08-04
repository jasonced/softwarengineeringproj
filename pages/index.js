"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axios from "axios";

export default function Home() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [newTask, setNewTask] = useState({ task: "", date: "", price: "" });
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("user"));
    if (savedUser) {
      setUser(savedUser);
      fetchTasks(savedUser.username);
    }
  }, []);

  const fetchTasks = async (username) => {
    const res = await axios.get("/api/tasks", {
      headers: { username }
    });
    setTasks(res.data);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const url = isLogin ? "/api/auth/login" : "/api/auth/register";
      const res = await axios.post(url, form);
      if (res.data.user) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
        setUser(res.data.user);
        fetchTasks(res.data.user.username);
      } else {
        setError(res.data.message || "Something went wrong");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Something went wrong");
    }
  };

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (editingId) {
      await axios.put(`/api/tasks/${editingId}`, newTask, {
        headers: { username: user.username }
      });
      setEditingId(null);
    } else {
      await axios.post("/api/tasks", newTask, {
        headers: { username: user.username }
      });
    }
    setNewTask({ task: "", date: "", price: "" });
    fetchTasks(user.username);
  };

  const handleEdit = (task) => {
    setNewTask({
      task: task.task,
      date: task.date.split("T")[0],
      price: task.price
    });
    setEditingId(task.id);
  };

  const handleDelete = async (id) => {
    await axios.delete(`/api/tasks/${id}`, {
      headers: { username: user.username }
    });
    fetchTasks(user.username);
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    setUser(null);
  };

  if (!user) {
    return (
      <div style={{ padding: "2rem", maxWidth: "400px", margin: "auto" }}>
        <h2>{isLogin ? "Login" : "Register"}</h2>

        <form onSubmit={handleAuth}>
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={(e) =>
              setForm({ ...form, username: e.target.value })
            }
            required
            style={{ display: "block", margin: "0.5rem 0", width: "100%" }}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={(e) =>
              setForm({ ...form, password: e.target.value })
            }
            required
            style={{ display: "block", margin: "0.5rem 0", width: "100%" }}
          />
          {error && <p style={{ color: "red" }}>{error}</p>}
          <button type="submit" style={{ marginTop: "1rem" }}>
            {isLogin ? "Login" : "Register"}
          </button>
        </form>

        <p style={{ marginTop: "1rem" }}>
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button onClick={() => setIsLogin(!isLogin)} style={{ marginLeft: "0.5rem" }}>
            {isLogin ? "Register" : "Login"}
          </button>
        </p>
      </div>
    );
  }

  const filteredTasks = tasks.filter((task) =>
    task.task.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <h1>Task Manager</h1>
        <button onClick={handleLogout} style={{ background: "red", color: "white" }}>
          Logout
        </button>
      </div>

      <form onSubmit={handleTaskSubmit} style={{ margin: "1rem 0" }}>
        <input
          type="text"
          placeholder="Task"
          value={newTask.task}
          onChange={(e) => setNewTask({ ...newTask, task: e.target.value })}
          required
          style={{ marginRight: "0.5rem" }}
        />
        <input
          type="date"
          value={newTask.date}
          onChange={(e) => setNewTask({ ...newTask, date: e.target.value })}
          required
          style={{ marginRight: "0.5rem" }}
        />
        <input
          type="number"
          step="0.01"
          placeholder="Price"
          value={newTask.price}
          onChange={(e) => setNewTask({ ...newTask, price: e.target.value })}
          required
          style={{ marginRight: "0.5rem" }}
        />
        <button type="submit">
          {editingId ? "Update Task" : "Add Task"}
        </button>
      </form>

      <input
        type="text"
        placeholder="Search..."
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        style={{ marginBottom: "1rem" }}
      />

      <table border="1" cellPadding="10" style={{ width: "100%" }}>
        <thead>
          <tr>
            <th>#</th>
            <th>Task</th>
            <th>Date</th>
            <th>Price</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filteredTasks.map((task, index) => (
            <tr key={task.id}>
              <td>{index + 1}</td>
              <td>{task.task}</td>
              <td>{new Date(task.date).toLocaleDateString()}</td>
              <td>₱{parseFloat(task.price).toFixed(2)}</td>
              <td>
                <button onClick={() => handleEdit(task)} style={{ marginRight: "0.5rem" }}>
                  ✏️
                </button>
                <button onClick={() => handleDelete(task.id)}>🗑️</button>
              </td>
            </tr>
          ))}
          {filteredTasks.length === 0 && (
            <tr>
              <td colSpan="5" style={{ textAlign: "center" }}>No tasks found.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}