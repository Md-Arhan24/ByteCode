import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { BsStars } from "react-icons/bs";
import { FiPlay, FiArrowLeft, FiArrowRight, FiCheck, FiX, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { LuList } from "react-icons/lu";
import api from "../api";

const LIMIT = 5;
const DASHBOARD_PATH = "/dashboard"; // change if your dashboard route is different
const PILLS = { easy: "bg-[#24dc96]", medium: "bg-[#f7ad19]", hard: "bg-[#ee4459]" };
const RADIUS = 38;
const LENGTH = 2 * Math.PI * RADIUS;

const formatDate = (d) =>
  new Date(d).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });

function Ring({ rate }) {
  const color = rate >= 67 ? "#22df96" : rate > 0 ? "#f7b516" : "#b02f53";
  return (
    <div className="relative h-[86px] w-[86px]" aria-label={`Success rate ${rate}%`}>
      <svg viewBox="0 0 86 86" className="h-full w-full -rotate-90">
        <circle cx="43" cy="43" r={RADIUS} fill="none" stroke={rate ? "#35363f" : color} strokeWidth="7" />
        {rate > 0 && (
          <circle cx="43" cy="43" r={RADIUS} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round"
            strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - rate / 100)} />
        )}
      </svg>
      <span className="absolute inset-0 flex items-center justify-center text-lg font-bold">{rate}%</span>
    </div>
  );
}

function Stat({ label, value }) {
  return (
    <div className="border-[#2a2b35] xl:flex xl:h-[76px] xl:flex-col xl:justify-center xl:border-l xl:pl-7">
      <p className="text-[17px] text-[#8f8ea6]">{label}</p>
      <p className="mt-1 font-mono text-[26px] leading-8">{value}</p>
    </div>
  );
}

function ContestCard({ contest }) {
  const navigate = useNavigate();
  const { _id, mode, status, questions } = contest;
  const active = status === "active";
  const solved = questions.filter((q) => q.result === "solved").length;
  const rate = questions.length ? Math.round((solved / questions.length) * 100) : 0;
  const minutes = Math.round((new Date(contest.finishedAt || contest.endsAt) - new Date(contest.startedAt)) / 60000);
  const smart = mode === "smart";

  return (
    <li className="flex min-h-[124px] flex-wrap items-center gap-x-6 gap-y-4 rounded-2xl border border-[#22232d] bg-[#101117] px-[21px] py-4 xl:grid xl:grid-cols-[277px_minmax(0,1fr)_113px_136px_92px_163px] xl:gap-x-[21px]">
      <div className="w-full sm:w-auto">
        <p className="text-[22px] font-medium">{formatDate(contest.startedAt)}</p>
        <p className="mt-2 flex items-center gap-5 text-lg text-[#9594ab]">
          {smart ? <BsStars size={24} className="text-[#f7c625]" /> : <LuList size={24} className="text-white" />}
          {smart ? "Smart Pick" : "Manual Pick"}
          {active && <span className="rounded-full border border-[#22df96] px-2 text-sm text-[#22df96]">In progress</span>}
        </p>
      </div>

      <div className="flex w-full flex-wrap content-center items-center gap-x-3 gap-y-1 border-[#2a2b35] sm:w-auto sm:flex-1 xl:min-h-[76px] xl:border-l xl:pl-[21px]">
        {questions.map((q) => {
          const Mark = q.result === "solved" ? FiCheck : q.result === "unsolved" ? FiX : null;
          return (
            <span key={q.question} title={`${q.problemName}: ${q.result}`}
              className={`flex h-[30px] items-center gap-1 rounded-full px-[11px] text-sm font-medium capitalize text-[#0b0b0f] ${PILLS[q.difficulty]}`}>
              {q.difficulty} {Mark && <Mark strokeWidth={3} />}
            </span>
          );
        })}
      </div>

      <Stat label="Solved" value={`${solved} / ${questions.length}`} />
      <Stat label="Time Used" value={active ? "—" : `${minutes} min`} />
      <Ring rate={rate} />

      <button type="button" onClick={() => navigate(active ? `/contest/${_id}` : `/contest/${_id}/result`)}
        className={`ml-auto flex h-[51px] w-[163px] cursor-pointer items-center justify-center gap-4 rounded-xl border text-[17px] ${
          active ? "border-[#22df96] text-[#22df96] hover:bg-[#22df96]/10" : "border-[#4a4b58] hover:bg-white/5"
        }`}>
        {active ? "Resume" : "View Results"} <FiArrowRight size={20} />
      </button>
    </li>
  );
}

const ContestHistory = () => {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [contests, setContests] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 1 });
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const controller = new AbortController();
    setStatus("loading");
    api
      .get("/contest", { params: { page, limit: LIMIT }, signal: controller.signal })
      .then(({ data }) => {
        setContests(data.contests ?? []);
        setPagination(data.pagination ?? { total: 0, pages: 1 });
        setStatus("ready");
      })
      .catch(() => !controller.signal.aborted && setStatus("error"));
    return () => controller.abort();
  }, [page]);

  const { total, pages } = pagination;
  const first = Math.max(1, Math.min(page - 1, pages - 2));
  const numbers = Array.from({ length: Math.min(3, pages) }, (_, i) => first + i);
  const message =
    status === "loading" ? "Loading contests..."
    : status === "error" ? "Could not load your contests. Refresh to try again."
    : contests.length === 0 ? "No contests yet. Start your first one." : "";
  const pageButton =
    "flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border text-lg font-semibold disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#0a0a0f] px-4 py-6 text-white md:pl-[26px] md:pr-5">
      <button type="button" onClick={() => navigate(DASHBOARD_PATH)}
        className="mb-2 flex cursor-pointer items-center gap-2 text-white text-2xl hover:underline">
        <FiArrowLeft size={18} /> Back to Dashboard
      </button>

      <header className="flex flex-wrap items-center justify-between gap-4 pl-2">
        <div>
          <h1 className="text-4xl font-bold sm:text-[48px] sm:leading-[56px]">
            Contest <span className="text-[#22df96]">History</span>
          </h1>
          <p className="text-[21px] text-[#8f8ea6]">Review your past contests and track your progress</p>
        </div>
        <div className="flex items-center gap-7">
          <p className="text-[22px] font-semibold text-[#22df96]">{total} {total === 1 ? "contest" : "contests"}</p>
          <span className="h-12 w-px bg-[#2a2b35]" />
          <button type="button" onClick={() => navigate("/contest")}
            className="flex h-[57px] cursor-pointer items-center gap-4 rounded-xl bg-[#22df96] px-6 text-[21px] font-medium text-[#04150f] hover:brightness-110">
            <FiPlay size={21} strokeWidth={3} /> New Contest
          </button>
        </div>
      </header>

      {message ? (
        <p className="mt-8 rounded-2xl border border-[#22232d] bg-[#101117] py-16 text-center text-lg text-[#8f8ea6]">{message}</p>
      ) : (
        <ul className="mt-7 space-y-[17px]">
          {contests.map((c) => <ContestCard key={c._id} contest={c} />)}
        </ul>
      )}

      {total > 0 && (
        <nav className="mt-[46px] flex flex-wrap items-center justify-center gap-[15px]">
          <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage(page - 1)} className={`${pageButton} border-[#262732]`}>
            <FiChevronLeft />
          </button>
          {numbers.map((n) => (
            <button key={n} type="button" onClick={() => setPage(n)} aria-current={n === page ? "page" : undefined}
              className={`${pageButton} ${n === page ? "border-[#22df96] bg-[#22df96] text-[#04150f]" : "border-[#262732]"}`}>
              {n}
            </button>
          ))}
          <button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => setPage(page + 1)} className={`${pageButton} border-[#262732]`}>
            <FiChevronRight />
          </button>
          <span className="mx-3 h-11 w-px bg-[#2a2b35]" />
          <p className="text-[17px] text-[#8f8ea6]">
            Showing {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)} of {total}
          </p>
        </nav>
      )}
    </div>
  );
};

export default ContestHistory;