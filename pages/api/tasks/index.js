import { db } from "@/lib/db";

export default async function handler(req, res) {
  const { method, body, headers } = req;
  const username = headers.username;

  if (!username) {
    return res.status(401).json({ message: "Unauthorized: Missing username" });
  }

  if (method === "GET") {
    const [rows] = await db.query("SELECT * FROM tasks WHERE username = ? ORDER BY id DESC", [username]);
    return res.status(200).json(rows);
  }

  if (method === "POST") {
    const { task, date, price } = body;
    if (!task || !date || !price) {
      return res.status(400).json({ message: "All fields are required." });
    }
    await db.query(
      "INSERT INTO tasks (task, date, price, username) VALUES (?, ?, ?, ?)",
      [task, date, price, username]
    );
    return res.status(201).json({ message: "Task added" });
  }

  return res.status(405).end();
}
