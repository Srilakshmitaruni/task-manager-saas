"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [title, setTitle] = useState("");
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");

    if (!storedUser) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(storedUser);
    setUser(parsedUser);

    fetchTasks(parsedUser.id);
  }, []);

  const fetchTasks = async (userId: number) => {
    const res = await fetch(`/api/tasks?userId=${userId}`);
    const data = await res.json();
    setTasks(data);
  };

  const addTask = async () => {
    if (!title.trim() || !user) return;

    await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, userId: user.id }),
    });

    setTitle("");
    fetchTasks(user.id);
  };

  const deleteTask = async (id: number) => {
    if (!user) return;

    await fetch("/api/tasks", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });

    fetchTasks(user.id);
  };

  const updateTask = async (id: number, newTitle: string) => {
    if (!user) return;

    await fetch("/api/tasks", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, title: newTitle }),
    });

    fetchTasks(user.id);
  };

  const logout = () => {
    localStorage.removeItem("user");
    router.push("/login");
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-700 to-purple-800 flex justify-center items-start py-12">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">
            🚀 Task Manager
          </h1>
          <button
            onClick={logout}
            className="text-red-600 font-semibold hover:text-red-800"
          >
            Logout
          </button>
        </div>

        <p className="text-gray-600 mb-6">
          Welcome, <span className="font-semibold">{user.name}</span>
        </p>

        <div className="flex gap-3 mb-6">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a new task..."
            className="flex-1 border border-gray-400 text-gray-900 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-600"
          />
          <button
            onClick={addTask}
            className="bg-indigo-700 text-white px-5 py-2 rounded-lg hover:bg-indigo-800 transition font-medium"
          >
            Add
          </button>
        </div>

        <ul className="space-y-4">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="flex items-center justify-between bg-gray-100 rounded-lg px-4 py-3 shadow-sm"
            >
              <input
                defaultValue={task.title}
                onBlur={(e) => updateTask(task.id, e.target.value)}
                className="flex-1 bg-transparent outline-none text-gray-800 font-medium"
              />

              <button
                onClick={() => deleteTask(task.id)}
                className="ml-4 text-red-600 hover:text-red-800 font-semibold"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
