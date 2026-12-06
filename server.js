import express from "express";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PASSCODE = process.env.PASSCODE || "1234";
const PORT = process.env.PORT || 3000;
if (!process.env.PASSCODE) console.warn("WARNING: using default passcode 1234. Set PASSCODE.");

const digits = (s) => String(s || "").replace(/\D/g, "");
const students = new Map();
for (const s of JSON.parse(fs.readFileSync(path.join(__dirname, "data/student.json"), "utf8"))) {
  students.set(digits(s.cnic), s);
}

// tiny in-memory rate limiter (per IP) so nobody can scan the whole list
const hits = new Map();
const limit = (max) => (req, res, next) => {
  const key = req.ip + req.path, now = Date.now();
  const rec = (hits.get(key) || []).filter((t) => now - t < 60_000);
  rec.push(now); hits.set(key, rec);
  rec.length > max ? res.status(429).json({ error: "Too many attempts. Wait a minute." }) : next();
};

const tokens = new Map(); // token -> expiry
const validToken = (t) => t && tokens.get(t) > Date.now();
const safeEqual = (a, b) => {
  const x = crypto.createHash("sha256").update(String(a)).digest();
  const y = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
};

const app = express();
app.use(express.json({ limit: "2kb" }));

app.post("/api/unlock", limit(8), (req, res) => {
  if (!safeEqual(req.body?.passcode ?? "", PASSCODE)) return res.status(401).json({ error: "Wrong passcode" });
  const token = crypto.randomBytes(24).toString("hex");
  tokens.set(token, Date.now() + 30 * 60_000);
  res.json({ token });
});

app.post("/api/check", limit(30), (req, res) => {
  const s = students.get(digits(req.body?.cnic));
  if (!s) return res.json({ found: false });
  const out = { found: true };
  if (validToken(req.headers["x-token"])) {
    out.details = {
      name: s.name, father: s.father, cnic: s.cnic, gender: s.gender,
      phone: s.phone, sport: s.sport, institution: s.institution
    };
  }
  res.json(out);
});

app.use(express.static(path.join(__dirname, "dist")));
app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`));
