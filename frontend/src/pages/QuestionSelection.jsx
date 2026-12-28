import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { GoArrowLeft } from "react-icons/go";
import { GiTrophyCup } from "react-icons/gi";
import { FaPlay } from "react-icons/fa";
import { FiSearch, FiChevronDown, FiChevronLeft, FiChevronRight, FiCheck, FiClock, FiX } from "react-icons/fi";
import api from "../api";

const LIMIT = 8;
const MINUTES = { easy: 15, medium: 25, hard: 40 };
const BADGES = {
  easy: "border-emerald-400/60 bg-emerald-500/30 text-emerald-200",
  medium: "border-amber-500/50 bg-amber-600/40 text-amber-100",
  hard: "border-rose-500/50 bg-rose-600/40 text-rose-100",
};
const TAGS = [
  "array", "string", "hashing", "two-pointers", "sliding-window",
  "binary-search", "recursion", "backtracking", "dynamic-programming",
  "greedy", "graph", "bfs", "dfs", "tree", "heap", "stack", "queue",
  "linked-list", "sorting", "bit-manipulation", "math", "other",
];

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" }) : "—";

const Badge = ({ level }) => (
  <span className={`inline-block rounded-full border px-3 py-0.5 text-[15px] capitalize ${BADGES[level] ?? ""}`}>{level}</span>
);

function Checkbox({ checked, disabled, onChange, label }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} aria-label={label} disabled={disabled}
      onClick={(e) => { e.stopPropagation(); onChange(); }}
      className={`flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border-2 disabled:cursor-not-allowed disabled:opacity-40 ${
        checked ? "border-[#18f0b0] bg-[#18f0b0] text-[#03130d]" : "border-[#8a8fb0]"
      }`}>
      {checked && <FiCheck size={17} strokeWidth={4} />}
    </button>
  );
}

const Filter = ({ label, value, onChange, children }) => (
  <span className="relative">
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}
      className="h-[54px] w-full cursor-pointer appearance-none rounded-xl border border-[#262a36] bg-[#090b10] pl-5 pr-11 text-lg capitalize outline-none focus:border-[#18f0b0] sm:w-[200px]">
      <option value="">{label}</option>
      {children}
    </select>
    <FiChevronDown className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2" />
  </span>
);

const QuestionSelection = () => {
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [status, setStatus] = useState("loading");
  const [searchText, setSearchText] = useState("");
  const [query, setQuery] = useState({ page: 1, search: "", difficulty: "", tag: "" });
  const [selected, setSelected] = useState([]); // whole questions, so they survive page changes
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState("");

  const setFilter = (name, value) => setQuery((q) => ({ ...q, [name]: value, page: 1 }));
  const goTo = (page) => setQuery((q) => ({ ...q, page }));

  useEffect(() => {
    const timer = setTimeout(() => {
      const search = searchText.trim();
      setQuery((q) => (q.search === search ? q : { ...q, search, page: 1 }));
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    const params = Object.fromEntries(Object.entries(query).filter(([, v]) => v !== ""));
    api
      .get("/problems/questions", { params: { ...params, limit: LIMIT }, signal: controller.signal })
      .then(({ data }) => {
        setQuestions(data.questions ?? []);
        setPagination(data.pagination ?? { total: 0, pages: 1 });
        setStatus("ready");
      })
      .catch(() => !controller.signal.aborted && setStatus("error"));
    return () => controller.abort();
  }, [query]);

  const isSelected = (id) => selected.some((s) => s._id === id);
  const toggle = (question) =>
    setSelected((prev) => {
      if (prev.some((s) => s._id === question._id)) return prev.filter((s) => s._id !== question._id);
      return prev.length < 4 ? [...prev, question] : prev;
    });

  const startContest = async () => {
    setStarting(true);
    setError("");
    try {
      const { data } = await api.post("/contest/create", { mode: "manual", questionIds: selected.map((s) => s._id) });
      navigate(`/contest/${data.contest._id}`);
    } catch (err) {
      const { status: code, data } = err.response ?? {};
      if (code === 409 && data?.contestId) return navigate(`/contest/${data.contestId}`);
      setError(data?.message || "Could not start the contest. Try again.");
      setStarting(false);
    }
  };

  const { page, search, difficulty, tag } = query;
  const { total, pages } = pagination;
  const noneSaved = status === "ready" && total === 0 && !search && !difficulty && !tag;
  const message =
    status === "loading" ? "Loading problems..."
    : status === "error" ? "Could not load your problems. Refresh to try again."
    : questions.length === 0 ? "No problems match your filters." : "";
  const minutes = selected.reduce((sum, s) => sum + (MINUTES[s.difficulty] ?? 0), 0);
  const first = Math.max(1, Math.min(page - 2, pages - 4));
  const pageNumbers = Array.from({ length: Math.min(5, pages) }, (_, i) => first + i);
  const pageButton = "flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#05060a] px-4 py-8 text-white [color-scheme:dark] md:px-8">
      <button type="button" onClick={() => navigate("/contest")} className="flex cursor-pointer items-center gap-3 text-xl text-[#18f0b0] hover:underline">
        <GoArrowLeft size={24} /> Back
      </button>
      <h1 className="mt-4 text-[34px] font-bold">Select Questions</h1>
      <p className="text-xl text-[#9a9db5]">Choose 2 to 4 problems</p>

      {noneSaved ? (
        <p className="mt-10 rounded-xl border border-[#262a36] bg-[#090b10] py-16 text-center text-lg text-gray-400">No question added yet.</p>
      ) : (
        <>
          <div className="mt-5 flex flex-col gap-5 sm:flex-row">
            <label className="relative flex-1">
              <FiSearch size={22} className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-300" />
              <input type="search" value={searchText} onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search problems..." aria-label="Search problems"
                className="h-[54px] w-full rounded-xl border border-[#262a36] bg-[#090b10] pl-16 pr-4 text-lg outline-none focus:border-[#18f0b0]" />
            </label>
            <Filter label="Difficulty" value={difficulty} onChange={(v) => setFilter("difficulty", v)}>
              {Object.keys(MINUTES).map((d) => <option key={d} value={d}>{d}</option>)}
            </Filter>
            <Filter label="Tag" value={tag} onChange={(v) => setFilter("tag", v)}>
              {TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
            </Filter>
          </div>

          <div className="mt-7 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_396px]">
            <div className="overflow-hidden rounded-xl border border-[#262a36] bg-[#090b10]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] table-fixed text-left text-lg">
                  <colgroup>
                    {["11%", "34%", "18%", "23%", "14%"].map((w, i) => <col key={i} style={{ width: w }} />)}
                  </colgroup>
                  <thead className="bg-[#0d0f16] text-[#b9bbd0]">
                    <tr className="h-[68px]">
                      <th className="pl-8">
                        {/* clears the selection, or picks the first 4 on this page */}
                        <Checkbox label="Select or clear" checked={selected.length > 0}
                          disabled={!selected.length && !questions.length}
                          onChange={() => setSelected(selected.length ? [] : questions.slice(0, 4))} />
                      </th>
                      {["Title", "Difficulty", "Last Attempted", "Attempts"].map((h) => <th key={h} className="px-2 font-medium">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {message ? (
                      <tr><td colSpan={5} className="h-40 text-center text-gray-400">{message}</td></tr>
                    ) : (
                      questions.map((q) => {
                        const checked = isSelected(q._id);
                        const full = !checked && selected.length >= 4;
                        return (
                          <tr key={q._id} onClick={() => toggle(q)}
                            className={`h-[57px] border-t border-[#20242f] ${checked ? "bg-[#06261f]" : "hover:bg-white/[0.03]"} ${full ? "cursor-not-allowed" : "cursor-pointer"}`}>
                            <td className="pl-8"><Checkbox label={`Select ${q.problemName}`} checked={checked} disabled={full} onChange={() => toggle(q)} /></td>
                            <td className="truncate px-2" title={q.problemName}>{q.problemName}</td>
                            <td className="px-2"><Badge level={q.difficulty} /></td>
                            <td className="px-2">{formatDate(q.lastAttemptedAt || q.date)}</td>
                            <td className="px-2">{q.attemptCount ?? 0}</td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#20242f] px-8 py-4">
                <nav className="flex gap-4">
                  <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => goTo(page - 1)} className={`${pageButton} border-[#262a36]`}><FiChevronLeft /></button>
                  {pageNumbers.map((n) => (
                    <button key={n} type="button" onClick={() => goTo(n)} aria-current={n === page ? "page" : undefined}
                      className={`${pageButton} ${n === page ? "border-[#0fdc9c] bg-[#0fdc9c] font-bold text-[#03130d]" : "border-[#262a36]"}`}>{n}</button>
                  ))}
                  <button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => goTo(page + 1)} className={`${pageButton} border-[#262a36]`}><FiChevronRight /></button>
                </nav>
                <p className="text-[15px] text-[#9a9db5]">
                  Showing {total ? (page - 1) * LIMIT + 1 : 0} – {Math.min(page * LIMIT, total)} of {total}
                </p>
              </div>
            </div>

            <aside className="rounded-xl border border-[#262a36] bg-[#090b10] p-5">
              <h2 className="flex items-center gap-5 px-2 text-2xl font-bold">
                <GiTrophyCup size={34} className="text-[#18f0b0]" /> Your Contest
              </h2>
              <p className="mt-3 text-[22px] font-bold text-[#18f0b0]">{selected.length} of 4 selected</p>
              <ul className="mt-4 min-h-[230px] divide-y divide-[#20242f] border-y border-[#20242f]">
                {selected.map((s) => (
                  <li key={s._id} className="flex h-[61px] items-center gap-3 px-2 text-lg">
                    <span className="flex-1 truncate">{s.problemName}</span>
                    <Badge level={s.difficulty} />
                    <button type="button" aria-label={`Remove ${s.problemName}`} onClick={() => toggle(s)} className="ml-6 cursor-pointer text-[#b9bbd0] hover:text-white"><FiX size={24} /></button>
                  </li>
                ))}
                {!selected.length && <li className="py-6 text-center text-gray-500">Nothing selected yet.</li>}
              </ul>
              <div className="flex items-center gap-5 px-2 py-7">
                <FiClock size={30} className="text-[#18f0b0]" />
                <div>
                  <p className="text-[#9a9db5]">Estimated time:</p>
                  <p className="text-2xl font-bold text-[#18f0b0]">{minutes} min</p>
                </div>
              </div>
              <button type="button" onClick={startContest} disabled={selected.length < 2 || starting}
                className="flex h-[55px] w-full cursor-pointer items-center justify-center gap-4 rounded-xl bg-gradient-to-b from-[#24f3b6] to-[#08d596] text-xl font-bold text-[#03130d] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50">
                <FaPlay size={17} /> {starting ? "Starting..." : "Start Contest"}
              </button>
              {error && <p role="alert" className="mt-3 text-center text-rose-400">{error}</p>}
            </aside>
          </div>
        </>
      )}
    </div>
  );
};

export default QuestionSelection;