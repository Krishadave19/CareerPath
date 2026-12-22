import { useState } from "react";
import { User, Save } from "lucide-react";
import api, { errMsg } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [f, setF] = useState({ name: user.name, ...user.profile });
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      setUser((await api.put("/user/profile", f)).data);
      toast("Profile updated successfully.", "success");
    } catch (er) {
      toast(errMsg(er), "error");
    }
    setBusy(false);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <div className="glass flex items-center gap-4 p-6">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-violet-600 text-white"
          style={{ boxShadow: "0 4px 0 #0f766e, 0 12px 24px -8px rgba(20,184,166,0.48)" }}
        >
          <User size={26} />
        </div>
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Your Profile</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
        </div>
      </div>

      <form onSubmit={submit} className="glass mt-6 grid gap-4 p-6 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">Full Name</label>
          <input className="input" value={f.name || ""} onChange={set("name")} required />
        </div>
        <div>
          <label className="label">Education Level</label>
          <select className="input" value={f.education_level || ""} onChange={set("education_level")}>
            <option value="">Select</option><option value="10th">Class 10</option><option value="12th">Class 12</option>
            <option value="diploma">Diploma</option><option value="graduate">Graduate</option><option value="postgraduate">Postgraduate</option>
          </select>
        </div>
        <div>
          <label className="label">Stream</label>
          <select className="input" value={f.stream || ""} onChange={set("stream")}>
            <option value="">Not applicable</option><option value="science">Science</option><option value="commerce">Commerce</option><option value="arts">Arts</option>
          </select>
        </div>
        <div><label className="label">Subjects</label><input className="input" value={f.subjects || ""} onChange={set("subjects")} placeholder="Physics, Chemistry, Maths" /></div>
        <div><label className="label">Preferred Location</label><input className="input" value={f.location || ""} onChange={set("location")} placeholder="Ahmedabad, Rajkot, Anywhere" /></div>
        <div><label className="label">Interests</label><input className="input" value={f.interests || ""} onChange={set("interests")} placeholder="Technology, Aviation, Design" /></div>
        <div><label className="label">Skills</label><input className="input" value={f.skills || ""} onChange={set("skills")} placeholder="Problem solving, coding" /></div>
        <div>
          <label className="label">Budget</label>
          <select className="input" value={f.budget || ""} onChange={set("budget")}>
            <option value="">Not specified</option><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select>
        </div>
        <div><label className="label">Phone</label><input className="input" value={f.phone || ""} onChange={set("phone")} placeholder="+91 ..." /></div>
        <div className="sm:col-span-2">
          <label className="label">Long-term Goals</label>
          <textarea className="input" rows={3} value={f.goals || ""} onChange={set("goals")} placeholder="What career or impact are you aiming for?" />
        </div>
        <div className="sm:col-span-2">
          <button className="btn-primary px-6" disabled={busy}><Save size={16} /> {busy ? "Saving..." : "Save profile"}</button>
        </div>
      </form>
    </div>
  );
}
