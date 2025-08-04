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
    const [users] = await db.query("SELECT * FROM users WHERE username = ? AND password = ?", [
      username,
      password,
    ]);

    if (users.length === 0) {
      return res.status(401).json({ message: "Invalid username or password." });
    }

    return res.status(200).json({ user: { username } });
  } catch (err) {
    return res.status(500).json({ message: "Server error" });
  }
}
