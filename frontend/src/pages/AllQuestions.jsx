import { useEffect, useState } from "react";
import api from "../api";
import { SiLeetcode } from "react-icons/si";
import { FaCode } from "react-icons/fa6";
import { FiSearch, FiChevronDown, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { TUFIcon } from "./icons/TUFIcon";
import { GoArrowLeft } from "react-icons/go";
import { useNavigate } from "react-router-dom";
import DetailNotes from "./DetailNotes";

const LIMIT = 12;
const GFG_LOGO = "https://media.geeksforgeeks.org/gfg-gg-logo.svg";

const CHIPS = [
  ["", "All"], ["array", "Array"], ["binary-search", "Binary Search"], ["graph", "Graph"],
  ["dynamic-programming", "DP"], ["greedy", "Greedy"], ["tree", "Tree"],
];
const TAGS = [
  "array", "string", "hashing", "two-pointers", "sliding-window",
  "binary-search", "recursion", "backtracking", "dynamic-programming",
  "greedy", "graph", "bfs", "dfs", "tree", "heap", "stack", "queue",
  "linked-list", "sorting", "bit-manipulation", "math", "other",
];
const BADGES = {
  easy: "border-emerald-500/50 bg-emerald-500/20 text-emerald-300",
  medium: "border-amber-500/40 bg-amber-600/30 text-amber-200",
  hard: "border-rose-500/50 bg-rose-600/30 text-rose-200",
};
// [heading, column width]
const COLUMNS = [
  ["#", "7%"], ["Title", "24%"], ["Tags", "20%"], ["Difficulty", "10.5%"],
  ["Time", "9%"], ["Space", "9%"], ["Date Solved", "12.5%"], ["Platform", "8%"],
];

const tagLabel = (tag) => (tag === "dynamic-programming" ? "dp" : tag);

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });

function PlatformIcon({ url }) {
  let host = "";
  try {
    host = new URL(url).hostname;
  } catch {
    // bad URL: fall back to the generic icon
  }
  const is = (domain) => host === domain || host.endsWith("." + domain);

  if (is("leetcode.com")) return <SiLeetcode size={22} className="text-[#ffa116]" />;
  if (is("takeuforward.org")) return <TUFIcon size={22} className="h-[22px] w-[22px]" />;
  if (is("geeksforgeeks.org")) return <img src={GFG_LOGO} alt="GeeksforGeeks" className="h-[22px] w-[22px]" />;
  return <FaCode size={22} className="text-gray-400" />;
}

function Select({ label, value, onChange, children }) {
  return (
    <span className="relative">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}
        className="h-12 appearance-none rounded-lg border border-[#2a2e37] bg-[#0e1015] pl-4 pr-11 text-[15px] outline-none focus:border-[#19d39a]">
        {children}
      </select>
      <FiChevronDown className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2" />
    </span>
  );
}

const AllQuestions = ({ onSelect }) => {
  const [problems, setProblems] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [status, setStatus] = useState("loading");
  const [searchText, setSearchText] = useState("");
  const [query, setQuery] = useState({ page: 1, search: "", tag: "", difficulty: "", sort: "newest" });
  const navigate = useNavigate();

  // Any filter change goes back to page 1
  const setFilter = (name, value) => setQuery((q) => ({ ...q, [name]: value, page: 1 }));
  const goTo = (page) => setQuery((q) => ({ ...q, page }));

  // Wait until the user stops typing before searching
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
        setProblems(data.questions ?? []);
        setPagination(data.pagination ?? { total: 0, pages: 1 });
        setStatus("ready");
      })
      .catch((err) => {
        if (controller.signal.aborted) return; // replaced by a newer request
        console.error("questions failed:", err);
        setStatus("error");
      });

    return () => controller.abort();
  }, [query]);

  const { page } = query;
  const { total, pages } = pagination;
  const first = Math.max(1, Math.min(page - 2, pages - 4));
  const pageNumbers = Array.from({ length: Math.min(5, pages) }, (_, i) => first + i);
  const message =
    status === "loading" ? "Loading problems..."
    : status === "error" ? "Could not load your problems. Refresh to try again."
    : problems.length === 0 ? "No problems found."
    : "";
  const navButton =
    "flex h-11 items-center gap-3 rounded-lg border border-[#2a2e37] px-5 text-sm hover:bg-white/5 disabled:opacity-40";

    function combo(id){
      onSelect?.(id);
      navigate(`/notes/${id}`);
    }

  return (
    <div className="allQuestion min-h-screen w-full min-w-0 bg-[#08090c] px-4 py-7 text-white [color-scheme:dark] md:px-8">
      <header className="flex flex-wrap items-start gap-4">
        <div className="mr-auto">
          <h1 className="text-[34px] font-bold leading-10"> <button className='cursor-pointer item-center self-center' onClick={() => navigate('/dashboard')}><GoArrowLeft/></button> Notes</h1>
          <p className="mt-1 text-base text-gray-400">Your DSA problem collection and notes</p>
        </div>
        <label className="relative">
          <FiSearch size={21} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-300" />
          <input type="search" value={searchText} onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search problems..." aria-label="Search problems"
            className="h-12 w-[308px] max-w-full rounded-lg border border-[#2a2e37] bg-[#0e1015] pl-14 pr-3 text-sm outline-none focus:border-[#19d39a]" />
        </label>
        <Select label="Difficulty" value={query.difficulty} onChange={(v) => setFilter("difficulty", v)}>
          <option value="">Difficulty</option>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </Select>
        <Select label="Tag" value={query.tag} onChange={(v) => setFilter("tag", v)}>
          <option value="">Tag</option>
          {TAGS.map((t) => <option key={t} value={t}>{t}</option>)}
        </Select>
        <Select label="Sort" value={query.sort} onChange={(v) => setFilter("sort", v)}>
          <option value="newest">Sort by date</option>
          <option value="oldest">Oldest first</option>
        </Select>
        <span className="self-center pl-3 text-base font-medium text-[#19d39a]">
          {total} {total === 1 ? "problem" : "problems"}
        </span>
      </header>

      <div className="mt-8 flex flex-wrap gap-[15px]">
        {CHIPS.map(([value, label]) => (
          <button key={label} type="button" aria-pressed={query.tag === value}
            onClick={() => setFilter("tag", value)}
            className={`h-[41px] rounded-full border px-[22px] text-[15px] ${
              query.tag === value
                ? "border-[#19d39a] bg-[#19d39a] font-semibold text-[#04150f]"
                : "border-[#2a2e37] bg-[#101217] hover:border-gray-500"
            }`}>
            {label}
          </button>
        ))}
      </div>

      <div className="mt-[22px] overflow-x-auto rounded-xl border border-[#23262e] bg-[#0f1116]">
        <table className="w-full min-w-[1050px] table-fixed text-left text-[15px]">
          <colgroup>
            {COLUMNS.map(([name, width]) => <col key={name} style={{ width }} />)}
          </colgroup>
          <thead className="bg-[#13151b] text-gray-300">
            <tr className="h-[55px]">
              {COLUMNS.map(([name]) => <th key={name} className="px-2 font-semibold first:pl-6">{name}</th>)}
            </tr>
          </thead>
          <tbody>
            {message ? (
              <tr>
                <td colSpan={COLUMNS.length} className="h-40 text-center text-gray-400">{message}</td>
              </tr>
            ) : (
              problems.map((p, i) => (
                <tr key={p._id} onClick={() => combo(p._id)}
                  className="group h-[50px] cursor-pointer border-t border-[#20232a] hover:bg-[#0f1f1c]">
                  <td className="pl-6 pr-2 group-hover:font-semibold group-hover:text-[#19d39a] group-hover:shadow-[inset_4px_0_0_#19d39a]">
                    {(page - 1) * LIMIT + i + 1}
                  </td>
                  <td className="truncate px-2" title={p.problemName}>{p.problemName}</td>
                  <td className="px-2">
                    <div className="flex flex-wrap gap-x-4 gap-y-1 py-1">
                      {p.algorithm?.map((t) => (
                        <span key={t} className="rounded-full bg-[#1b1e26] px-[11px] py-1 text-[13px] text-gray-300">
                          {tagLabel(t)}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-2">
                    <span className={`inline-block rounded-lg border px-[11px] py-[3px] text-[13px] capitalize ${BADGES[p.difficulty] ?? ""}`}>
                      {p.difficulty}
                    </span>
                  </td>
                  <td className="truncate px-2">{p.timeComplexity || "—"}</td>
                  <td className="truncate px-2">{p.spaceComplexity || "—"}</td>
                  <td className="px-2 text-gray-300">{formatDate(p.date)}</td>
                  <td className="px-2">
                    <a href={p.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.problemName}`}
                      onClick={(e) => e.stopPropagation()} className="flex justify-center">
                      <PlatformIcon url={p.url} />
                    </a>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav className="mt-9 flex flex-wrap items-center gap-[15px]">
          <button type="button" disabled={page <= 1} onClick={() => goTo(page - 1)} className={navButton}>
            <FiChevronLeft size={18} /> Previous
          </button>
          {pageNumbers.map((n) => (
            <button key={n} type="button" onClick={() => goTo(n)} aria-current={n === page ? "page" : undefined}
              className={`h-[42px] w-[41px] rounded-lg border text-[15px] ${
                n === page
                  ? "border-[#19d39a] bg-[#19d39a] font-semibold text-[#04150f]"
                  : "border-[#20232a] bg-[#101217] hover:bg-white/5"
              }`}>
              {n}
            </button>
          ))}
          <button type="button" disabled={page >= pages} onClick={() => goTo(page + 1)} className={navButton}>
            Next <FiChevronRight size={18} />
          </button>
        </nav>
      )}
    </div>
  );
};

export default AllQuestions;