import { useEffect, useState } from "react";

const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const THIS_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: THIS_YEAR - 1979 + 6 }, (_, i) => THIS_YEAR + 5 - i);
const LEVELS = ["Native", "Fluent", "Professional", "Intermediate", "Basic"];
const ACCENTS = ["#1f3a5f", "#0f766e", "#7c2d12", "#4c1d95", "#111827"];
const uid = () => Math.random().toString(36).slice(2, 9);

const blankJob = () => ({ id: uid(), role: "", company: "", companyUrl: "", location: "", startM: "", startY: "", endM: "", endY: "", current: false, description: "" });
const blankEdu = () => ({ id: uid(), school: "", degree: "", field: "", startY: "", endY: "", grade: "", details: "" });
const blankLang = () => ({ id: uid(), name: "", level: "Fluent" });
const blankCert = () => ({ id: uid(), name: "", issuer: "", year: "", url: "" });

const initial = {
  name: "", title: "", email: "", phone: "", location: "",
  linkedinUrl: "", githubId: "", githubUrl: "",
  summary: "", skills: "", accent: ACCENTS[0],
  jobs: [blankJob()], edu: [blankEdu()], langs: [blankLang()], certs: [blankCert()],
};

const sample = {
  ...initial,
  name: "Ananya Rao", title: "Full Stack Developer", email: "ananya.rao@example.com", phone: "+91 98765 43210",
  location: "Hyderabad, Telangana", linkedinUrl: "https://linkedin.com/in/ananya-rao", githubId: "ananya-rao", githubUrl: "https://github.com/ananya-rao",
  summary: "Full stack developer with 4 years of experience building scalable web applications with React and Node.js. Focused on clean code, performance and measurable product impact.",
  skills: "React, TypeScript, Node.js, PostgreSQL, AWS, Docker, REST APIs",
  jobs: [
    { id: uid(), role: "Software Engineer", company: "Acme Technologies", companyUrl: "https://acme.com", location: "Hyderabad", startM: "Jun", startY: "2022", endM: "", endY: "", current: true, description: "Built a customer dashboard used by 50k+ users\nCut page load time by 40% through code splitting and caching\nMentored 3 junior developers" },
    { id: uid(), role: "Frontend Developer", company: "Pixel Labs", companyUrl: "", location: "Bengaluru", startM: "Jul", startY: "2020", endM: "May", endY: "2022", current: false, description: "Developed reusable React component library\nIntegrated REST APIs and payment gateways" },
  ],
  edu: [{ id: uid(), school: "JNTU Hyderabad", degree: "B.Tech", field: "Computer Science", startY: "2016", endY: "2020", grade: "8.4 CGPA", details: "" }],
  langs: [{ id: uid(), name: "English", level: "Fluent" }, { id: uid(), name: "Telugu", level: "Native" }],
  certs: [{ id: uid(), name: "AWS Certified Developer – Associate", issuer: "Amazon Web Services", year: "2023", url: "https://aws.amazon.com/certification/" }],
};

const href = (u) => (/^https?:\/\//i.test(u) ? u : `https://${u}`);
const bare = (u) => u.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
const range = (j) => {
  const s = [j.startM, j.startY].filter(Boolean).join(" ");
  const e = j.current ? "Present" : [j.endM, j.endY].filter(Boolean).join(" ");
  return [s, e].filter(Boolean).join(" – ");
};

/* ---------- editor pieces ---------- */
function Field({ label, wide, ...p }) {
  return (
    <label className={`field ${wide ? "wide" : ""}`}>
      <span>{label}</span>
      {p.rows ? <textarea {...p} /> : <input {...p} />}
    </label>
  );
}
function Select({ label, value, onChange, options, disabled }) {
  return (
    <label className="field">
      <span>{label}</span>
      <select value={value} onChange={onChange} disabled={disabled}>
        <option value="">—</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}
function Card({ title, onAdd, addLabel, children }) {
  return (
    <section className="card">
      <header><h2>{title}</h2>{onAdd && <button className="ghost" onClick={onAdd}>+ {addLabel}</button>}</header>
      {children}
    </section>
  );
}
function Item({ label, onRemove, canRemove, children }) {
  return (
    <div className="item">
      <div className="item-head"><strong>{label}</strong>{canRemove && <button className="link-danger" onClick={onRemove}>Remove</button>}</div>
      <div className="grid">{children}</div>
    </div>
  );
}

/* ---------- app ---------- */
export default function App() {
  const [d, setD] = useState(() => {
    try { return JSON.parse(localStorage.getItem("resume-data")) || initial; } catch { return initial; }
  });
  useEffect(() => { try { localStorage.setItem("resume-data", JSON.stringify(d)); } catch {} }, [d]);

  const set = (k) => (e) => setD({ ...d, [k]: e.target.value });
  const upd = (sec, id, patch) => setD({ ...d, [sec]: d[sec].map((x) => (x.id === id ? { ...x, ...patch } : x)) });
  const add = (sec, make) => setD({ ...d, [sec]: [...d[sec], make()] });
  const del = (sec, id) => setD({ ...d, [sec]: d[sec].filter((x) => x.id !== id) });
  const bind = (sec, id, k) => ({ value: d[sec].find((x) => x.id === id)[k], onChange: (e) => upd(sec, id, { [k]: e.target.value }) });

  const skills = d.skills.split(",").map((s) => s.trim()).filter(Boolean);
  const jobs = d.jobs.filter((j) => j.role || j.company);
  const edu = d.edu.filter((e) => e.school || e.degree);
  const langs = d.langs.filter((l) => l.name);
  const certs = d.certs.filter((c) => c.name);
  const ghLink = d.githubUrl || (d.githubId ? `github.com/${d.githubId}` : "");

  return (
    <div className="app" style={{ "--accent": d.accent }}>
      <aside className="editor">
        <div className="topbar">
          <h1>Resume Builder</h1>
          <div className="actions">
            <button className="ghost" onClick={() => setD(sample)}>Load sample</button>
            <button className="ghost" onClick={() => window.confirm("Clear all details?") && setD({ ...initial, jobs: [blankJob()], edu: [blankEdu()], langs: [blankLang()], certs: [blankCert()] })}>Clear</button>
            <button className="primary" onClick={() => window.print()}>Download PDF</button>
          </div>
        </div>

        <Card title="Personal details">
          <div className="grid">
            <Field label="Full name" value={d.name} onChange={set("name")} placeholder="Ananya Rao" />
            <Field label="Job title" value={d.title} onChange={set("title")} placeholder="Full Stack Developer" />
            <Field label="Email" type="email" value={d.email} onChange={set("email")} />
            <Field label="Phone" value={d.phone} onChange={set("phone")} />
            <Field label="Location" value={d.location} onChange={set("location")} wide />
            <Field label="LinkedIn profile link" value={d.linkedinUrl} onChange={set("linkedinUrl")} placeholder="linkedin.com/in/your-id" wide />
            <Field label="GitHub ID" value={d.githubId} onChange={set("githubId")} />
            <Field label="GitHub link" value={d.githubUrl} onChange={set("githubUrl")} placeholder="github.com/your-id" />
          </div>
          <div className="swatches">
            <span>Accent colour</span>
            {ACCENTS.map((c) => (
              <button key={c} aria-label={`Accent ${c}`} className={`sw ${d.accent === c ? "on" : ""}`} style={{ background: c }} onClick={() => setD({ ...d, accent: c })} />
            ))}
          </div>
        </Card>

        <Card title="Summary">
          <Field label="Professional summary" rows={4} value={d.summary} onChange={set("summary")} placeholder="2–3 sentences about your experience and strengths" wide />
        </Card>

        <Card title="Professional experience" onAdd={() => add("jobs", blankJob)} addLabel="Add company">
          {d.jobs.map((j, i) => (
            <Item key={j.id} label={j.company || `Company ${i + 1}`} canRemove={d.jobs.length > 1} onRemove={() => del("jobs", j.id)}>
              <Field label="Job title" {...bind("jobs", j.id, "role")} />
              <Field label="Company" {...bind("jobs", j.id, "company")} />
              <Field label="Company website" placeholder="company.com" {...bind("jobs", j.id, "companyUrl")} />
              <Field label="Location" {...bind("jobs", j.id, "location")} />
              <Select label="Start month" options={MONTHS} {...bind("jobs", j.id, "startM")} />
              <Select label="Start year" options={YEARS} {...bind("jobs", j.id, "startY")} />
              <Select label="End month" options={MONTHS} disabled={j.current} {...bind("jobs", j.id, "endM")} />
              <Select label="End year" options={YEARS} disabled={j.current} {...bind("jobs", j.id, "endY")} />
              <label className="check wide">
                <input type="checkbox" checked={j.current} onChange={(e) => upd("jobs", j.id, { current: e.target.checked })} /> I currently work here (till now)
              </label>
              <Field label="Responsibilities & achievements (one per line)" rows={4} wide {...bind("jobs", j.id, "description")} />
            </Item>
          ))}
        </Card>

        <Card title="Education" onAdd={() => add("edu", blankEdu)} addLabel="Add education">
          {d.edu.map((e, i) => (
            <Item key={e.id} label={e.school || `Education ${i + 1}`} canRemove={d.edu.length > 1} onRemove={() => del("edu", e.id)}>
              <Field label="College / University" wide {...bind("edu", e.id, "school")} />
              <Field label="Degree" placeholder="B.Tech" {...bind("edu", e.id, "degree")} />
              <Field label="Field of study" {...bind("edu", e.id, "field")} />
              <Select label="Start year" options={YEARS} {...bind("edu", e.id, "startY")} />
              <Select label="End year" options={YEARS} {...bind("edu", e.id, "endY")} />
              <Field label="Grade / CGPA" wide {...bind("edu", e.id, "grade")} />
              <Field label="Other details" rows={2} wide {...bind("edu", e.id, "details")} />
            </Item>
          ))}
        </Card>

        <Card title="Skills">
          <Field label="Skills (comma separated)" rows={2} wide value={d.skills} onChange={set("skills")} placeholder="React, Node.js, SQL" />
        </Card>

        <Card title="Languages" onAdd={() => add("langs", blankLang)} addLabel="Add language">
          {d.langs.map((l) => (
            <div className="row" key={l.id}>
              <Field label="Language" {...bind("langs", l.id, "name")} />
              <label className="field"><span>Level</span>
                <select {...bind("langs", l.id, "level")}>{LEVELS.map((x) => <option key={x}>{x}</option>)}</select>
              </label>
              {d.langs.length > 1 && <button className="link-danger" onClick={() => del("langs", l.id)}>Remove</button>}
            </div>
          ))}
        </Card>

        <Card title="Certificates" onAdd={() => add("certs", blankCert)} addLabel="Add certificate">
          {d.certs.map((c, i) => (
            <Item key={c.id} label={c.name || `Certificate ${i + 1}`} canRemove={d.certs.length > 1} onRemove={() => del("certs", c.id)}>
              <Field label="Certificate name" wide {...bind("certs", c.id, "name")} />
              <Field label="Issuing organisation" {...bind("certs", c.id, "issuer")} />
              <Select label="Year" options={YEARS} {...bind("certs", c.id, "year")} />
              <Field label="Credential link" wide {...bind("certs", c.id, "url")} />
            </Item>
          ))}
        </Card>
      </aside>

      <main className="stage">
        <article className="paper" id="resume">
          <header className="r-head">
            <h1>{d.name || "Your Name"}</h1>
            {d.title && <p className="r-title">{d.title}</p>}
            <p className="r-contact">
              {[
                d.email && <a key="e" href={`mailto:${d.email}`}>{d.email}</a>,
                d.phone && <a key="p" href={`tel:${d.phone.replace(/\s/g, "")}`}>{d.phone}</a>,
                d.location && <span key="l">{d.location}</span>,
                d.linkedinUrl && <a key="li" href={href(d.linkedinUrl)} target="_blank" rel="noreferrer">LinkedIn: {bare(d.linkedinUrl)}</a>,
                ghLink && <a key="g" href={href(ghLink)} target="_blank" rel="noreferrer">GitHub: {d.githubId || bare(ghLink)}</a>,
              ].filter(Boolean).map((x, i) => <span className="c" key={i}>{x}</span>)}
            </p>
          </header>

          {d.summary && <RSec title="Summary"><p>{d.summary}</p></RSec>}

          {jobs.length > 0 && (
            <RSec title="Professional experience">
              {jobs.map((j) => (
                <div className="entry" key={j.id}>
                  <div className="e-top"><strong>{j.role}</strong><span className="date">{range(j)}</span></div>
                  <div className="e-sub">
                    {j.companyUrl ? <a href={href(j.companyUrl)} target="_blank" rel="noreferrer">{j.company}</a> : j.company}
                    {j.location && <span> · {j.location}</span>}
                  </div>
                  {j.description.trim() && <ul>{j.description.split("\n").filter((l) => l.trim()).map((l, i) => <li key={i}>{l.trim()}</li>)}</ul>}
                </div>
              ))}
            </RSec>
          )}

          {edu.length > 0 && (
            <RSec title="Education">
              {edu.map((e) => (
                <div className="entry" key={e.id}>
                  <div className="e-top"><strong>{[e.degree, e.field].filter(Boolean).join(", ")}</strong><span className="date">{[e.startY, e.endY].filter(Boolean).join(" – ")}</span></div>
                  <div className="e-sub">{e.school}{e.grade && <span> · {e.grade}</span>}</div>
                  {e.details && <p className="small">{e.details}</p>}
                </div>
              ))}
            </RSec>
          )}

          {skills.length > 0 && <RSec title="Skills"><p className="skills">{skills.map((s) => <span key={s}>{s}</span>)}</p></RSec>}

          {langs.length > 0 && <RSec title="Languages"><p>{langs.map((l) => `${l.name} (${l.level})`).join("   •   ")}</p></RSec>}

          {certs.length > 0 && (
            <RSec title="Certificates">
              {certs.map((c) => (
                <div className="entry tight" key={c.id}>
                  <div className="e-top">
                    <strong>{c.url ? <a href={href(c.url)} target="_blank" rel="noreferrer">{c.name}</a> : c.name}</strong>
                    <span className="date">{c.year}</span>
                  </div>
                  {c.issuer && <div className="e-sub">{c.issuer}</div>}
                </div>
              ))}
            </RSec>
          )}
        </article>
      </main>
    </div>
  );
}

function RSec({ title, children }) {
  return <section className="r-sec"><h2>{title}</h2>{children}</section>;
}
