import { useMemo, useState } from "react";
import {
  ArrowUpRight,
  Bot,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Code2,
  ExternalLink,
  FileCheck2,
  FileText,
  Filter,
  Github,
  Gauge,
  Layers3,
  Menu,
  Play,
  Rocket,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Target,
  Timer,
  Trophy,
  Video,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";

type Competition = {
  id: string;
  name: string;
  host: string;
  mark: string;
  markTone: string;
  status: "Open" | "Urgent";
  deadline: string;
  deadlineLabel: string;
  daysLeft: string;
  prize: string;
  mode: string;
  eligibility: string;
  difficulty: "Fast build" | "Technical";
  score: number;
  tags: string[];
  url: string;
  description: string;
  fit: string[];
  idea: string;
  plan: { day: string; title: string; body: string }[];
  checklist: { label: string; detail: string; done: boolean }[];
};

const competitions: Competition[] = [
  {
    id: "zyrelyx",
    name: "Zyrelyx Global AI Hackathon",
    host: "Zyrelyx · Devpost",
    mark: "ZY",
    markTone: "violet",
    status: "Urgent",
    deadline: "Dec 07, 2026",
    deadlineLabel: "Tomorrow · Dec 07",
    daysLeft: "1 day",
    prize: "$15,000 cash",
    mode: "Online · Global",
    eligibility: "Students · 18+",
    difficulty: "Fast build",
    score: 92,
    tags: ["AI agents", "SaaS", "Online"],
    url: "https://zyrelyx-global-ai-hackathon.devpost.com/",
    description:
      "Build and deploy a practical AI agent or autonomous SaaS in a focused 7-day sprint. Judges score architecture, originality, utility and demo clarity.",
    fit: [
      "Bạn là sinh viên 18+ nên khớp điều kiện tham gia.",
      "Không cần phần cứng; một web app deploy được là đủ để demo.",
      "Sản phẩm ContestPilot giải đúng bài toán workflow bottleneck mà rubric ưu tiên.",
    ],
    idea: "ContestPilot: AI agent đọc hồ sơ cuộc thi, chấm độ phù hợp và tạo build plan + submission checklist cho builder mới.",
    plan: [
      { day: "01", title: "Ship the core loop", body: "Scout feed → chọn cuộc thi → xem fit score và idea đề xuất." },
      { day: "02", title: "Add the agent", body: "Kết nối LLM để giải thích match score và tạo kế hoạch theo thời gian còn lại." },
      { day: "03", title: "Polish + deploy", body: "Test happy path, thêm README, quay demo dưới 3 phút và nộp Devpost." },
    ],
    checklist: [
      { label: "Live deployment", detail: "URL sản phẩm chạy được để judges thử", done: true },
      { label: "Public source code", detail: "GitHub repo + license + README", done: false },
      { label: "Technical walkthrough", detail: "Video demo ngắn, nói rõ agent hoạt động thế nào", done: false },
      { label: "Devpost write-up", detail: "Problem · solution · architecture · impact", done: false },
    ],
  },
  {
    id: "qnx",
    name: "QNX Global Hackathon",
    host: "BlackBerry · Devpost",
    mark: "QNX",
    markTone: "blue",
    status: "Open",
    deadline: "Dec 15, 2026",
    deadlineLabel: "Dec 15 · 14:00 ET",
    daysLeft: "9 days",
    prize: "$50,000 prize pool",
    mode: "Online · Global",
    eligibility: "18+ · Individual or team",
    difficulty: "Technical",
    score: 58,
    tags: ["QNX 8.0", "Robotics", "Open source"],
    url: "https://qnx.devpost.com/",
    description:
      "Build an application, driver, library or host tool that runs on or supports QNX 8.0. QEMU is accepted, so target hardware is optional.",
    fit: [
      "Bạn đủ tuổi dự thi và có thể tham gia cá nhân.",
      "Cần học QNX 8.0 và chứng minh code thật sự build/run trên QNX.",
      "Đây là lựa chọn tốt hơn nếu bạn muốn tối ưu cho technical depth thay vì tốc độ.",
    ],
    idea: "QNX BuildLens: host tool kiểm tra project QNX, phát hiện thiếu buildfile và tạo checklist porting.",
    plan: [
      { day: "01–03", title: "Learn the target", body: "Cài QNX SDP 8.0, chạy sample trên QEMU, xác định một host tool nhỏ." },
      { day: "04–06", title: "Build proof", body: "Implement analyzer + QNX evidence trong repo, viết test và hướng dẫn chạy." },
      { day: "07–09", title: "Document + demo", body: "Quay video build/run, hoàn thiện category write-up và public repo." },
    ],
    checklist: [
      { label: "QNX evidence", detail: "QNX-specific files, APIs hoặc build output", done: false },
      { label: "Public repository", detail: "GitHub/GitLab/Bitbucket + open-source license", done: false },
      { label: "Under-3-minute demo", detail: "Video public trên YouTube", done: false },
      { label: "Build instructions", detail: "QNX version · target · toolchain · run steps", done: false },
    ],
  },
];

const profile = {
  age: 18,
  student: true,
  skill: "Beginner",
  time: "3–4 hours/day",
};

function scoreTone(score: number) {
  if (score >= 85) return "excellent";
  if (score >= 70) return "good";
  return "caution";
}

function IconMark({ competition }: { competition: Competition }) {
  return <div className={`mark ${competition.markTone}`}>{competition.mark}</div>;
}

export default function Home() {
  const [selectedId, setSelectedId] = useState("zyrelyx");
  const [query, setQuery] = useState("");
  const [filterOpen, setFilterOpen] = useState(false);
  const [saved, setSaved] = useState<string[]>(["zyrelyx"]);
  const [activeNav, setActiveNav] = useState("Scout");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiOutput, setAiOutput] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const selected = competitions.find((item) => item.id === selectedId) ?? competitions[0];
  const visible = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return competitions;
    return competitions.filter((item) =>
      [item.name, item.host, item.description, ...item.tags].join(" ").toLowerCase().includes(normalized),
    );
  }, [query]);

  const toggleSave = (id: string) => {
    setSaved((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
    setToast(saved.includes(id) ? "Removed from shortlist" : "Saved to your shortlist");
    window.setTimeout(() => setToast(null), 1800);
  };

  const askAgent = async () => {
    setAiLoading(true);
    setAiOutput(null);
    try {
      const response = await fetch("/api/ai/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ competition: selected, profile, request: "Give me the sharpest MVP direction and the first three actions I should take today." }),
      });
      if (!response.ok) throw new Error("Agent unavailable");
      const data = (await response.json()) as { result?: { answer?: string; nextActions?: string[]; risk?: string } };
      const result = data.result;
      const answer = result?.answer ?? "Bắt đầu với luồng end-to-end nhỏ nhất: chọn một cuộc thi, ship một hành động hữu ích, rồi ghi lại bằng chứng.";
      const actions = result?.nextActions?.length
        ? `\n\nHôm nay:\n${result.nextActions.map((action, index) => `${index + 1}. ${action}`).join("\n")}`
        : "";
      const risk = result?.risk ? `\n\nTránh: ${result.risk}` : "";
      setAiOutput(`${answer}${actions}${risk}`);
    } catch {
      setAiOutput("Bắt đầu với Zyrelyx: hoàn thiện feed 2 cuộc thi, nút fit score và một kế hoạch 3 ngày. Sau đó deploy bản demo rồi quay video walkthrough.");
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-symbol"><Target size={18} strokeWidth={2.5} /></div>
          <div><div className="brand-name">ContestPilot</div><div className="brand-caption">BUILD · SUBMIT · WIN</div></div>
        </div>
        <div className="sidebar-section-label">Workspace</div>
        <nav className="side-nav">
          {[{ label: "Scout", icon: Search }, { label: "Shortlist", icon: Star }, { label: "Build plan", icon: Layers3 }].map(({ label, icon: NavIcon }) => (
            <button key={label} className={`nav-item ${activeNav === label ? "active" : ""}`} onClick={() => setActiveNav(label)}>
              <NavIcon size={17} /> <span>{label}</span>{label === "Shortlist" && <span className="nav-count">{saved.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-section-label later-label">Your profile</div>
        <div className="profile-card">
          <div className="avatar">DM</div>
          <div><strong>Ducc Manhh</strong><span>Student · Beginner</span></div>
          <ChevronRight size={15} className="muted-icon" />
        </div>
        <div className="sidebar-tip">
          <div className="tip-icon"><Zap size={15} /></div>
          <div><strong>Ship the smallest proof</strong><p>Good hackathon entries feel real before they feel big.</p></div>
        </div>
        <div className="sidebar-footer"><span className="status-dot" /> Agent ready <span className="footer-version">v0.1</span></div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open menu"><Menu size={20} /></button>
          <div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{activeNav}</strong></div>
          <div className="top-actions"><span className="live-pill"><span className="live-dot" /> Live scout</span><button className="help-btn">?</button><div className="mini-avatar">DM</div></div>
        </header>

        <section className="content-wrap">
          <div className="eyebrow"><Sparkles size={14} /> Your competition command center</div>
          <div className="hero-row">
            <div><h1>Ship something<br /><em>worth winning.</em></h1><p className="hero-copy">ContestPilot turns open competitions into your next build plan — matched to your time, skills and shot at the podium.</p></div>
            <div className="hero-metric"><div className="metric-ring"><span>92</span><small>FIT</small></div><div><div className="metric-label">Best match right now</div><strong>Zyrelyx Global AI</strong><span className="metric-sub">Submission closes tomorrow</span></div></div>
          </div>

          <div className="stats-row">
            <div className="stat-card"><div className="stat-icon orange"><Trophy size={17} /></div><div><span>Open matches</span><strong>02</strong></div><small>verified now</small></div>
            <div className="stat-card"><div className="stat-icon red"><Timer size={17} /></div><div><span>Urgent deadline</span><strong>01</strong></div><small>within 48 hours</small></div>
            <div className="stat-card"><div className="stat-icon green"><Rocket size={17} /></div><div><span>Best build window</span><strong>3 days</strong></div><small>for your profile</small></div>
            <div className="stat-card signal-card"><div className="signal-bars"><i /><i /><i /><i /></div><div><span>Readiness signal</span><strong>Strong start</strong></div><small>keep scope tight</small></div>
          </div>

          <div className="section-heading"><div><div className="section-kicker">SCOUT FEED <span className="verified-label"><ShieldCheck size={12} /> VERIFIED</span></div><h2>Competitions worth your time</h2></div><div className="feed-controls"><div className="search-box"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search competitions" /></div><button className={`filter-btn ${filterOpen ? "active" : ""}`} onClick={() => setFilterOpen((value) => !value)}><Filter size={15} /> Filters</button></div></div>
          {filterOpen && <div className="filter-tray"><span>Showing: <strong>Online</strong></span><span>Profile: <strong>Student · Beginner</strong></span><span>Sort: <strong>Best fit first</strong></span><button onClick={() => setFilterOpen(false)}><X size={13} /> close</button></div>}

          <div className="workspace-grid">
            <div className="competition-list">
              {visible.map((competition) => (
                <article key={competition.id} className={`competition-card ${selected.id === competition.id ? "selected" : ""}`} onClick={() => { setSelectedId(competition.id); setAiOutput(null); }}>
                  <div className="card-topline"><IconMark competition={competition} /><div className="card-source"><strong>{competition.host}</strong><span className={`status-tag ${competition.status === "Urgent" ? "urgent" : "open"}`}>{competition.status}</span></div><button className={`save-btn ${saved.includes(competition.id) ? "saved" : ""}`} aria-label="Save competition" onClick={(event) => { event.stopPropagation(); toggleSave(competition.id); }}><Star size={16} fill={saved.includes(competition.id) ? "currentColor" : "none"} /></button></div>
                  <h3>{competition.name}</h3><p>{competition.description}</p>
                  <div className="tag-row">{competition.tags.map((tag) => <span key={tag} className="tag">{tag}</span>)}</div>
                  <div className="card-footer"><div className="deadline"><CalendarClock size={15} /><div><span>Submission deadline</span><strong>{competition.deadlineLabel}</strong></div></div><div className={`fit-score ${scoreTone(competition.score)}`}><span>FIT SCORE</span><strong>{competition.score}</strong></div></div>
                </article>
              ))}
              {visible.length === 0 && <div className="empty-state"><Search size={22} /><strong>No competitions found</strong><span>Try a broader search.</span></div>}
              <div className="source-note"><ShieldCheck size={13} /> Dates and rules are linked to the official competition pages. Scout feed updates as new contests open.</div>
            </div>

            <aside className="detail-panel">
              <div className="detail-head"><div><span className="panel-kicker">SELECTED OPPORTUNITY</span><div className="detail-title-row"><IconMark competition={selected} /><div><h2>{selected.name}</h2><span>{selected.host}</span></div></div></div><a href={selected.url} target="_blank" rel="noreferrer" className="external-link" aria-label="Open official page"><ExternalLink size={16} /></a></div>
              <div className="deadline-banner"><div className="banner-clock"><Clock3 size={18} /></div><div><span>DEADLINE</span><strong>{selected.deadline}</strong></div><div className="banner-days"><strong>{selected.daysLeft}</strong><span>left to ship</span></div></div>
              <div className="detail-stats"><div><span>Prize</span><strong>{selected.prize}</strong></div><div><span>Format</span><strong>{selected.mode}</strong></div><div><span>Eligibility</span><strong>{selected.eligibility}</strong></div></div>
              <div className="fit-block"><div className="fit-heading"><span>Your fit score</span><strong className={`fit-number ${scoreTone(selected.score)}`}>{selected.score}<small>/100</small></strong></div><div className="progress-track"><div className={`progress-fill ${scoreTone(selected.score)}`} style={{ width: `${selected.score}%` }} /></div><div className="fit-reason"><Gauge size={14} /><span>{selected.difficulty} for your current profile</span></div></div>
              <div className="why-block"><div className="subheading"><CheckCircle2 size={15} /> Why this fits you</div>{selected.fit.map((reason) => <div className="reason-row" key={reason}><span className="reason-check"><Check size={12} /></span><span>{reason}</span></div>)}</div>
              <div className="idea-block"><div className="subheading"><Sparkles size={15} /> Recommended direction</div><p>{selected.idea}</p><div className="idea-meta"><span><Bot size={13} /> agent-ready</span><span><Code2 size={13} /> MVP scope</span></div></div>
              <div className="panel-actions"><Button className="primary-cta" onClick={askAgent} disabled={aiLoading}>{aiLoading ? <><span className="button-spinner" /> Thinking...</> : <><Bot size={16} /> Ask ContestPilot</>}</Button><Button variant="outline" className="save-action" onClick={() => toggleSave(selected.id)}><Star size={15} fill={saved.includes(selected.id) ? "currentColor" : "none"} /> {saved.includes(selected.id) ? "Shortlisted" : "Save"}</Button></div>
              {aiOutput && <div className="ai-response"><div className="ai-response-head"><Bot size={15} /> Agent note <span>just now</span></div><p>{aiOutput}</p></div>}
            </aside>
          </div>

          <section className="build-section"><div className="build-section-head"><div><div className="section-kicker">YOUR BUILD ROOM <span className="live-mini">● LIVE</span></div><h2>From idea to submission</h2></div><div className="build-status"><span className="status-dot" /> Building for <strong>{selected.name}</strong></div></div><div className="build-grid"><div className="plan-card"><div className="plan-card-head"><div><span className="panel-kicker">RECOMMENDED MVP PLAN</span><h3>Three days to a credible demo</h3></div><button className="more-btn"><ArrowUpRight size={17} /></button></div>{selected.plan.map((step, index) => <div className="plan-step" key={step.day}><div className={`step-number ${index === 0 ? "current" : ""}`}>{step.day}</div><div><strong>{step.title}</strong><p>{step.body}</p></div>{index === 0 ? <span className="step-now">NOW</span> : <ChevronRight size={16} className="step-arrow" />}</div>)}</div><div className="checklist-card"><div className="plan-card-head"><div><span className="panel-kicker">SUBMISSION CHECKLIST</span><h3>Make the proof undeniable</h3></div><span className="check-count">{selected.checklist.filter((item) => item.done).length}/{selected.checklist.length}</span></div>{selected.checklist.map((item) => <div className="check-row" key={item.label}><span className={`check-box ${item.done ? "done" : ""}`}>{item.done && <Check size={12} />}</span><div><strong>{item.label}</strong><span>{item.detail}</span></div></div>)}<button className="view-checklist">Open full checklist <ArrowUpRight size={14} /></button></div></div></section>

          <footer className="page-footer"><span>ContestPilot is a build-planning prototype for the Zyrelyx Global AI Hackathon.</span><span><Github size={13} /> Built by Ducc Manhh · <a href={selected.url} target="_blank" rel="noreferrer">View official rules</a></span></footer>
        </section>
      </main>
      {toast && <div className="toast"><CheckCircle2 size={15} /> {toast}</div>}
    </div>
  );
}
