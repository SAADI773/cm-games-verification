import { useState } from "react";

const FIELDS = [
  ["Name", "name"], ["Father's name", "father"], ["CNIC / B-Form", "cnic"],
  ["Gender", "gender"], ["Phone number", "phone"],
  ["Game category", "sport"], ["Institution", "institution"]
];

const formatCnic = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 13);
  let out = d.slice(0, 5);
  if (d.length > 5) out += "-" + d.slice(5, 12);
  if (d.length > 12) out += "-" + d.slice(12);
  return out;
};

const post = async (url, body, token) => {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...(token ? { "x-token": token } : {}) },
    body: JSON.stringify(body)
  });
  const data = await r.json().catch(() => ({}));
  return { ok: r.ok, data };
};

export default function App() {
  const [cnic, setCnic] = useState("");
  const [token, setToken] = useState(null);
  const [modal, setModal] = useState(null);      // {ok,title,text,details}
  const [passOpen, setPassOpen] = useState(false);
  const [pass, setPass] = useState("");
  const [passErr, setPassErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function check() {
    if (cnic.replace(/\D/g, "").length !== 13)
      return setModal({ ok: false, title: "Incomplete CNIC", text: "Enter all 13 digits of your CNIC." });
    setBusy(true);
    const { ok, data } = await post("/api/check", { cnic }, token);
    setBusy(false);
    if (!ok) return setModal({ ok: false, title: "Please wait", text: data.error || "Something went wrong." });
    if (!data.found) return setModal({ ok: false, title: "Not found", text: "This CNIC is not in the student list." });
    setModal({ ok: true, title: "Selection confirmed", text: "You are registered for CM You Games.", details: data.details });
  }

  async function unlock() {
    const { ok, data } = await post("/api/unlock", { passcode: pass });
    if (!ok) return setPassErr(data.error || "Wrong passcode");
    setToken(data.token); setPassOpen(false);
  }

  return (
    <>
      <button className={"lock" + (token ? " open" : "")} aria-label="Enter passcode to show details"
        title={token ? "Details unlocked (click to lock)" : "Enter passcode"}
        onClick={() => { if (token) return setToken(null); setPass(""); setPassErr(""); setPassOpen(true); }}>
        <svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" />
          <path d={token ? "M8 11V8a4 4 0 0 1 7.5-2" : "M8 11V8a4 4 0 0 1 8 0v3"} /></svg>
      </button>

      <main>
        <h1>CM You Games <span>Selection</span> Website</h1>
        <p className="sub">Enter your CNIC to confirm your selection.</p>
        <label htmlFor="cnic">CNIC number</label>
        <input id="cnic" inputMode="numeric" maxLength={15} placeholder="35202-1234567-1" autoComplete="off"
          value={cnic} onChange={(e) => setCnic(formatCnic(e.target.value))}
          onKeyDown={(e) => e.key === "Enter" && check()} />
        <button className="go" onClick={check} disabled={busy}>{busy ? "Checking..." : "Check selection"}</button>
        <p className="hint">13 digits. Dashes are added for you.</p>
      </main>

      {passOpen && (
        <div className="overlay">
          <div className="modal">
            <h2>Enter passcode</h2>
            <p>Unlock to see full student details.</p>
            <input id="pass" type="password" autoFocus placeholder="Passcode" value={pass}
              onChange={(e) => setPass(e.target.value)} onKeyDown={(e) => e.key === "Enter" && unlock()} />
            <p className="err">{passErr}</p>
            <div className="row">
              <button className="ghost" onClick={() => setPassOpen(false)}>Cancel</button>
              <button onClick={unlock}>Unlock</button>
            </div>
          </div>
        </div>
      )}

      {modal && (
        <div className="overlay">
          <div className="modal">
            <div className={"badge " + (modal.ok ? "ok" : "no")}>
              <svg viewBox="0 0 52 52"><path d={modal.ok ? "M12 27l10 10 19-21" : "M14 14l24 24M38 14L14 38"} /></svg>
            </div>
            <h2>{modal.title}</h2>
            <p>{modal.text}</p>
            {modal.details && (
              <dl className="details">
                {FIELDS.map(([label, key]) => (
                  <div key={key}><dt>{label}</dt><dd>{modal.details[key] || "-"}</dd></div>
                ))}
              </dl>
            )}
            <button onClick={() => setModal(null)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}
