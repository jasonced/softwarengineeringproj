import { db } from "@/lib/db";

export default async function handler(req, res) {
  const { method, body, query, headers } = req;
  const id = query.id;
  const username = headers.username;

  if (!username) {
    return res.status(401).json({ message: "Unauthorized: No username" });
  }

  if (method === "PUT") {
    const { task, date, price } = body;
    await db.query(
      "UPDATE tasks SET task = ?, date = ?, price = ? WHERE id = ? AND username = ?",
      [task, date, price, id, username]
    );
    return res.status(200).json({ message: "Task updated" });
  }

  if (method === "DELETE") {
    await db.query("DELETE FROM tasks WHERE id = ? AND username = ?", [id, username]);
    return res.status(200).json({ message: "Task deleted" });
  }

  return res.status(405).end();
}
