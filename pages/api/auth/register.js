import { db } from "@/lib/db";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).end();
  }

  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: "Username and password are required." });
  }

  try {
    const [existing] = await db.query("SELECT * FROM users WHERE username = ?", [username]);

    if (existing.length > 0) {
      return res.status(409).json({ message: "Username already exists." });
    }

    await db.query("INSERT INTO users (username, password) VALUES (?, ?)", [username, password]);

    return res.status(201).json({ user: { username } });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
}
