import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { MdEdit, MdDelete } from "react-icons/md";
import { FaExternalLinkAlt } from "react-icons/fa";
import { CiCalendar, CiImageOn } from "react-icons/ci";
import { IoIosTime } from "react-icons/io";
import { IoFileTrayStackedOutline } from "react-icons/io5";
import {
  FiHome, FiChevronRight, FiFileText, FiTerminal, FiCopy, FiCheck,
  FiBarChart2, FiInfo, FiRefreshCw, FiX,
} from "react-icons/fi";
import api from "../api";

const BADGES = {
  easy: "border-emerald-500/50 bg-emerald-500/15 text-emerald-300",
  medium: "border-amber-500/50 bg-amber-500/15 text-amber-300",
  hard: "border-rose-500/50 bg-rose-500/15 text-rose-300",
};
const LANGUAGES = { cpp: "C++", java: "Java", python: "Python", javascript: "JavaScript", c: "C", go: "Go", rust: "Rust", other: "Other" };
const PLATFORMS = { "leetcode.com": "LeetCode", "takeuforward.org": "TakeUforward", "geeksforgeeks.org": "GeeksforGeeks" };

const titleCase = (tag) =>
  tag.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
const day = (d) => new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
const dayTime = (d) =>
  `${day(d)} • ${new Date(d).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}`;

function platformName(url) {
  try {
    const host = new URL(url).hostname;
    const key = Object.keys(PLATFORMS).find((d) => host === d || host.endsWith("." + d));
    return PLATFORMS[key] ?? "site";
  } catch {
    return "site";
  }
}

// Small syntax highlighter
const TYPES = /^(class|public|private|protected|static|void|int|long|double|float|char|bool|boolean|const|let|var|def|fn|func|vector|string)$/;
const FLOW = /^(if|else|for|while|return|break|continue|switch|case|new|import|include|from|in)$/;

function highlight(code, language) {
  const comment = language === "python" ? "#.*" : "\\/\\/.*";
  const tokens = new RegExp(`(${comment}|"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\\b\\w+\\b)`, "g");

  return code.split(tokens).map((part, i, parts) => {
    if (i % 2 === 0) return part;
    let color = "";
    if (part.startsWith("//") || part.startsWith("#")) color = "text-[#5c9e68]";
    else if (/^["']/.test(part)) color = "text-[#ce9178]";
    else if (TYPES.test(part)) color = "text-[#4fa8f0]";
    else if (FLOW.test(part)) color = "text-[#c586c0]";
    else if (/^\d+$/.test(part)) color = "text-[#f08d49]";
    else if (/^[A-Z]/.test(part) || parts[i + 1]?.startsWith("(")) color = "text-[#f1d36b]";
    return <span key={i} className={color}>{part}</span>;
  });
}

const markdown = {
  p: (props) => <p className="mb-3 whitespace-pre-line" {...props} />,
  ul: (props) => <ul className="mb-4 list-disc pl-8 marker:text-[#2fd598]" {...props} />,
  ol: (props) => <ol className="mb-3 list-decimal pl-8 marker:font-bold marker:text-[#2fd598]" {...props} />,
  h1: (props) => <h3 className="mb-2 text-xl font-bold" {...props} />,
  h2: (props) => <h3 className="mb-2 text-lg font-bold" {...props} />,
  h3: (props) => <h3 className="mb-2 font-bold" {...props} />,
  code: (props) => <code className="font-mono text-[0.95em]" {...props} />,
  pre: (props) => <pre className="mb-3 overflow-x-auto rounded-lg bg-black/40 p-3" {...props} />,
  a: (props) => <a className="text-[#2fd598] underline" target="_blank" rel="noopener noreferrer" {...props} />,
};

function Card({ icon: Icon, title, action, children }) {
  return (
    <section className="rounded-xl border border-[#262a33] bg-[#121319] p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-4 text-xl font-bold">
          <Icon size={24} className="text-[#2fd598]" /> {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}

const DetailNotes = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [question, setQuestion] = useState(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [copied, setCopied] = useState(false);
  const [zoomed, setZoomed] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setQuestion(null);
    setError("");
    api
      .get("/problems/questions", { params: { id }, signal: controller.signal })
      .then(({ data }) => setQuestion(data.question)) // single item: "question", not "questions"
      .catch((err) => {
        if (!controller.signal.aborted)
          setError(err.response?.data?.message || "Could not load this problem.");
      });
    return () => controller.abort();
  }, [id]);

  const copyCode = async () => {
    await navigator.clipboard.writeText(question.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${question.problemName}"? This cannot be undone.`)) return;
    setDeleting(true);
    setActionError("");
    try {
      const res = await api.post(`/problems/questions/delete`,{id}); // change to your delete route
      navigate("/notes");
    } catch (err) {
      setActionError(err.response?.data?.message || "Could not delete this problem.");
      setDeleting(false);
    }
  };

  if (!question)
    return (
      <div className="detailnotes min-h-screen w-full bg-[#09090d] p-8 text-gray-400">
        {error || "Loading..."}
      </div>
    );

  const { problemName, url, difficulty, algorithm = [], notes, code, language, images = [] } = question;
  const button = "flex h-11 items-center gap-3 rounded-lg border px-4 text-sm hover:bg-white/5 disabled:opacity-50";

  return (
    <div className="detailnotes min-h-screen w-full min-w-0 bg-[#09090d] px-4 py-6 text-white md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex items-center gap-3 text-base text-gray-400">
          <Link to="/dashboard" aria-label="Home"><FiHome size={20} /></Link>
          <FiChevronRight size={14} />
          <Link to="/notes">Notes</Link>
          <FiChevronRight size={14} />
          <span className="text-[#2fd598]">{problemName}</span>
        </nav>
        <div className="flex gap-3">
          <button type="button" onClick={() => navigate(`/notes/${id}/edit`)} className={`${button} border-[#2d313b] cursor-pointer`}>
            <MdEdit size={19} /> Edit
          </button>
          <button type="button" onClick={handleDelete} disabled={deleting} className={`${button} border-rose-900 text-rose-400 cursor-pointer`}>
            <MdDelete size={19} /> {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
      {actionError && <p role="alert" className="mt-2 text-right text-sm text-rose-400">{actionError}</p>}

      <header className="mt-1 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-6">
            <h1 className="text-[44px] font-bold leading-tight">{problemName}</h1>
            <span className={`rounded-full border px-4 py-1 font-semibold capitalize ${BADGES[difficulty] ?? ""}`}>{difficulty}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-4">
            {algorithm.map((t) => (
              <span key={t} className="rounded-full border border-[#2d313b] bg-[#14161c] px-4 py-1.5 text-[15px]">{titleCase(t)}</span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-4 pb-4 text-sm">
          <a href={url} target="_blank" rel="noopener noreferrer" className={`${button} border-[#2d313b]`}>
            <FaExternalLinkAlt size={14} /> Open on {platformName(url)}
          </a>
          <span className="flex items-center gap-3 border-l border-[#262a33] pl-4">
            <CiCalendar size={21} /> Solved: {day(question.date)}
          </span>
        </div>
      </header>

      <div className="mt-6 grid items-start gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="space-y-5">
          <Card icon={FiFileText} title="Approach / Notes">
            <div className="break-words text-[17px] leading-relaxed text-gray-200">
              {notes ? <ReactMarkdown components={markdown}>{notes}</ReactMarkdown>
                : <p className="text-gray-500">No notes added.</p>}
            </div>
          </Card>

          <Card icon={FiTerminal} title="Solution" action={code && (
            <div className="flex gap-3 text-sm">
              {language && <span className="rounded-full border border-[#2d313b] px-4 py-1.5">{LANGUAGES[language] ?? language}</span>}
              <button type="button" onClick={copyCode} className="flex items-center gap-2 rounded-full border border-[#2d313b] px-4 py-1.5 hover:bg-white/5">
                {copied ? <FiCheck /> : <FiCopy />} {copied ? "Copied" : "Copy"}
              </button>
            </div>
          )}>
            {code ? (
              <div className="flex overflow-auto rounded-xl border border-[#23262e] bg-[#0b0b10] py-3 font-mono text-[15px] leading-[23px]">
                <div aria-hidden="true" className="w-12 shrink-0 select-none pr-4 text-right text-gray-500">
                  {code.split("\n").map((_, i) => <div key={i}>{i + 1}</div>)}
                </div>
                <pre className="pl-4 pr-6 [font:inherit]">{highlight(code, language)}</pre>
              </div>
            ) : <p className="text-gray-500">No code added.</p>}
          </Card>
        </div>

        <div className="space-y-5">
          <Card icon={FiBarChart2} title="Complexity">
            <div className="grid grid-cols-2 gap-5">
              {[[IoIosTime, "Time", question.timeComplexity], [IoFileTrayStackedOutline, "Space", question.spaceComplexity]].map(
                ([Icon, label, value]) => (
                  <div key={label} className="flex gap-4 rounded-xl border border-[#262a33] bg-[#181a21] p-4">
                    <Icon size={26} className="shrink-0 text-[#2fd598]" />
                    <div className="min-w-0">
                      <p className="text-gray-300">{label}</p>
                      <p className="mt-1 break-words font-serif text-2xl">{value || "—"}</p>
                    </div>
                  </div>
                ),
              )}
            </div>
          </Card>

          <Card icon={CiImageOn} title="Images">
            {images.length ? (
              <div className="grid grid-cols-2 gap-4">
                {images.map((img, i) => (
                  <button key={img.publicId} type="button" onClick={() => setZoomed(img.url)} className="overflow-hidden rounded-lg bg-white">
                    <img src={img.url} alt={`${problemName} ${i + 1}`} className="h-[115px] w-full object-contain" />
                  </button>
                ))}
              </div>
            ) : <p className="text-gray-500">No images added.</p>}
          </Card>

          <Card icon={FiInfo} title="Details">
            <dl className="space-y-5 border-t border-[#262a33] pt-4 text-[15px] text-gray-300">
              {[[CiCalendar, "Created On", question.createdAt], [FiRefreshCw, "Last Updated", question.updatedAt]].map(
                ([Icon, label, value]) => (
                  <div key={label} className="flex flex-wrap items-center justify-between gap-2 px-2">
                    <dt className="flex items-center gap-4"><Icon size={20} /> {label}</dt>
                    <dd>{dayTime(value)}</dd>
                  </div>
                ),
              )}
            </dl>
          </Card>
        </div>
      </div>

      {zoomed && (
        <div onClick={() => setZoomed("")} className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-6">
          <button type="button" aria-label="Close image" className="absolute right-6 top-6"><FiX size={28} /></button>
          <img src={zoomed} alt="" className="max-h-full max-w-full rounded-lg" />
        </div>
      )}
    </div>
  );
};

export default DetailNotes;