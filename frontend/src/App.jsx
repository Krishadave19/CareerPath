import { Routes, Route } from "react-router-dom";
import Layout from "./layouts/Layout";
import Protected from "./components/Protected";
import { STAGES } from "./routes/config";
import Home from "./pages/Home";
import Explore from "./pages/Explore";
import CareerDetails from "./pages/CareerDetails";
import ResourcePage from "./pages/ResourcePage";
import AIAdvisor from "./pages/AIAdvisor";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import { Login, Register } from "./pages/AuthPages";
import { About, Contact, NotFound } from "./pages/Static";
import Admin from "./pages/Admin";

const GOV_FIELDS = [["Eligibility", "eligibility"], ["Education", "education"], ["Age limit", "age_limit"], ["Physical requirements", "physical_requirements"],
  ["Selection process", "selection_process"], ["Exam pattern", "exam_pattern"], ["Syllabus", "syllabus"], ["How to apply", "application_info"], ["Note", "status_note"]];

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/careers" element={<Explore titleKey="careers" />} />
        {STAGES.map((s) => <Route key={s.path} path={s.path} element={<Explore key={s.path} titleKey={s.key} fixed={s.fixed} />} />)}
        <Route path="/careers/:id" element={<CareerDetails />} />
        <Route path="/government-jobs" element={<ResourcePage titleKey="govJobs" endpoint="/government-jobs" titleField="title" badgeField="category" fields={GOV_FIELDS}
          tabs={["Defence", "Civil Services", "Other"]} tabParam="category"
          note="The Indian Navy is a military service. The Merchant Navy is commercial shipping. They are different careers with different entry routes." />} />
        <Route path="/exams" element={<ResourcePage titleKey="exams" endpoint="/exams" titleField="name" badgeField="level"
          fields={[["Conducted by", "conducting_body"], ["For courses", "for_courses"], ["Eligibility", "eligibility"], ["Pattern", "pattern"], ["Note", "status_note"]]} />} />
        <Route path="/colleges" element={<ResourcePage titleKey="colleges" endpoint="/colleges" titleField="name" badgeField="type"
          filters={[{ name: "state", placeholder: "State" }]}
          fields={[["City", "city"], ["State", "state"], ["Courses", "courses"], ["Approvals", "approvals_note"]]} />} />
        <Route path="/scholarships" element={<ResourcePage titleKey="scholarships" endpoint="/scholarships" titleField="name" badgeField="provider"
          fields={[["Level", "level"], ["Eligibility", "eligibility"], ["Benefit", "benefit"], ["Dates", "deadline_note"]]} />} />
        <Route path="/ai-advisor" element={<AIAdvisor />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<Protected><Dashboard /></Protected>} />
        <Route path="/profile" element={<Protected><Profile /></Protected>} />
        <Route path="/admin" element={<Protected role="admin"><Admin /></Protected>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
