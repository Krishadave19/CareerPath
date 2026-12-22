import { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { ShieldCheck, Plus, Pencil, Trash2, Search } from "lucide-react";
import api, { errMsg } from "../services/api";
import { useToast } from "../context/ToastContext";
import Skeleton from "../components/Skeleton";

const RES = ["careers", "categories", "government-jobs", "exams", "colleges", "scholarships", "announcements"];

function Overview() {
  const [d, setD] = useState(null);
  useEffect(() => { api.get("/admin/dashboard").then((r) => setD(r.data)); }, []);
  if (!d) return <Skeleton className="h-72" />;
  const data = Object.entries(d).map(([name, value]) => ({ name: name.replace(/_/g, " "), value }));

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
        {data.map(({ name, value }) => (
          <div key={name} className="glass p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{name}</p>
            <p className="mt-1.5 font-display text-3xl font-bold text-gradient">{value}</p>
          </div>
        ))}
      </div>

      <div className="glass p-6">
        <h2 className="mb-4 text-base font-bold">Content Distribution</h2>
        <div className="h-80">
          <ResponsiveContainer>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.2)" />
              <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#a8a29e" }} interval={0} angle={-20} height={60} textAnchor="end" />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#a8a29e" }} />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid rgba(167,139,250,0.35)",
                  backgroundColor: "rgba(11,17,25,0.95)",
                  color: "#fafaf9",
                }}
              />
              <Bar dataKey="value" fill="url(#cpSolarBar)" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="cpSolarBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14b8a6" />
                  <stop offset="55%" stopColor="#8b5cf6" />
                  <stop offset="100%" stopColor="#10b981" />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function Students() {
  const [rows, setRows] = useState(null);
  useEffect(() => { api.get("/admin/students", { params: { per_page: 50 } }).then((r) => setRows(r.data.items)); }, []);
  if (!rows) return <Skeleton className="h-48" />;

  return (
    <div className="glass overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200/80 bg-slate-100/70 text-xs uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.03]">
            <tr><th className="px-5 py-3">Name</th><th className="px-5 py-3">Email</th><th className="px-5 py-3">Level</th><th className="px-5 py-3">Stream</th><th className="px-5 py-3">Joined</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-200/60 dark:divide-white/[0.06]">
            {rows.map((u) => (
              <tr key={u.id} className="hover:bg-teal-500/[0.04] dark:hover:bg-white/[0.03]">
                <td className="px-5 py-3 font-semibold">{u.name}</td>
                <td className="px-5 py-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                <td className="px-5 py-3">{u.profile?.education_level || "—"}</td>
                <td className="px-5 py-3 capitalize">{u.profile?.stream || "—"}</td>
                <td className="px-5 py-3 text-slate-500">{u.created_at?.slice(0, 10)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No students registered yet.</p>}
    </div>
  );
}

function Manager({ res }) {
  const toast = useToast();
  const [schema, setSchema] = useState([]);
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState("");
  const [form, setForm] = useState(null);
  const [editing, setEditing] = useState(null);

  const load = () => api.get(`/admin/${res}`, { params: { per_page: 100 } }).then((r) => setRows(r.data.items));
  useEffect(() => { setForm(null); setFilter(""); api.get(`/admin/${res}/schema`).then((r) => setSchema(r.data)); load(); }, [res]);

  const label = (r) => r.title || r.name || `#${r.id}`;
  const filtered = rows.filter((r) => label(r).toLowerCase().includes(filter.trim().toLowerCase()));

  const submit = async (e) => {
    e.preventDefault();
    const body = { ...form };
    schema.forEach((s) => { if (s.type === "number" && body[s.name] !== undefined && body[s.name] !== "") body[s.name] = Number(body[s.name]); });
    try {
      if (editing) await api.put(`/admin/${res}/${editing}`, body); else await api.post(`/admin/${res}`, body);
      toast("Saved successfully.", "success"); setForm(null); setEditing(null); load();
    } catch (er) { toast(errMsg(er), "error"); }
  };

  const del = async (id) => {
    if (!window.confirm("Delete this item?")) return;
    try { await api.delete(`/admin/${res}/${id}`); toast("Deleted.", "success"); load(); } catch (er) { toast(errMsg(er), "error"); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[220px] max-w-sm flex-1">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-3 text-slate-400" />
          <input className="input !pl-10" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder={`Filter ${res}...`} />
        </div>
        <button className="btn-primary" onClick={() => { setEditing(null); setForm({}); }}><Plus size={16} /> Add new</button>
      </div>

      {form && (
        <form onSubmit={submit} className="glass grid gap-4 border-teal-400/50 p-5 sm:grid-cols-2">
          <div className="sm:col-span-2"><h3 className="text-base font-bold">{editing ? `Edit #${editing}` : `Create ${res}`}</h3></div>
          {schema.map((s) => (
            <div key={s.name} className={s.type === "text" ? "sm:col-span-2" : ""}>
              <label className="label">{s.name.replace(/_/g, " ")}{s.required ? " *" : ""}</label>
              {s.type === "bool" ? (
                <label className="inline-flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={!!form[s.name]} onChange={(e) => setForm({ ...form, [s.name]: e.target.checked })} /> Enabled
                </label>
              ) : s.type === "number" ? (
                <input className="input" type="number" value={form[s.name] ?? ""} onChange={(e) => setForm({ ...form, [s.name]: e.target.value })} />
              ) : (
                <textarea className="input" rows={s.type === "text" ? 2 : 1} value={form[s.name] ?? ""} onChange={(e) => setForm({ ...form, [s.name]: e.target.value })} />
              )}
            </div>
          ))}
          <div className="flex gap-2 sm:col-span-2">
            <button className="btn-primary">Save</button>
            <button type="button" className="btn-ghost" onClick={() => { setForm(null); setEditing(null); }}>Cancel</button>
          </div>
        </form>
      )}

      <div className="glass divide-y divide-slate-200/70 dark:divide-white/[0.07]">
        {filtered.map((r) => (
          <div key={r.id} className="flex items-center justify-between gap-3 px-4 py-3 text-sm">
            <span className="min-w-0 truncate font-medium">{label(r)}</span>
            <span className="flex shrink-0 gap-2">
              <button className="btn-ghost !px-3 !py-1.5 text-xs" onClick={() => { setEditing(r.id); setForm(r); }}><Pencil size={13} /> Edit</button>
              <button className="btn-ghost !px-3 !py-1.5 text-xs text-rose-500 hover:border-rose-400/50" onClick={() => del(r.id)}><Trash2 size={13} /> Delete</button>
            </span>
          </div>
        ))}
        {filtered.length === 0 && <p className="p-8 text-center text-sm text-slate-500">No items found.</p>}
      </div>
    </div>
  );
}

export default function Admin() {
  const [tab, setTab] = useState("overview");
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="glass flex items-center gap-4 p-6">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-violet-600 text-white"
          style={{ boxShadow: "0 4px 0 #0f766e, 0 10px 20px -6px rgba(20,184,166,0.48)" }}
        >
          <ShieldCheck size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Admin Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Manage CareerPath content, verified links, announcements, and registered students.</p>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {["overview", "students", ...RES].map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`${tab === t ? "btn-primary" : "btn-ghost"} !rounded-full !px-4 !py-1.5 text-xs capitalize`}>
            {t.replace("-", " ")}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {tab === "overview" ? <Overview /> : tab === "students" ? <Students /> : <Manager res={tab} />}
      </div>
    </div>
  );
}
