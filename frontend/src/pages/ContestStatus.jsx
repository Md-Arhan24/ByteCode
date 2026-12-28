import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { FaTrophy, FaStar, FaCheckCircle, FaTimesCircle, FaPlay } from "react-icons/fa";
import { GiLaurels } from "react-icons/gi";
import { FiCalendar, FiClock, FiExternalLink, FiList } from "react-icons/fi";
import { IoStatsChart } from "react-icons/io5";
import { LuHistory } from "react-icons/lu";
import api from "../api";
import { GoArrowLeft } from "react-icons/go";


const BADGES = {
  easy: "border-emerald-500/70 bg-[#0b7a57] text-emerald-50",
  medium: "border-amber-500/70 bg-[#946406] text-amber-50",
  hard: "border-rose-500/70 bg-[#a71f34] text-rose-50",
};
// [left %, top px, rotation, colour]
const CONFETTI = [
  [14, 66, 30, "#0fd996"], [27, 50, 60, "#0fd996"], [10, 113, 20, "#f4b62f"], [17, 156, 40, "#0fd996"],
  [77, 56, -45, "#0fd996"], [97, 66, -30, "#0fd996"], [103, 115, -20, "#f4b62f"], [96, 158, -35, "#0fd996"],
];

function Trophy() {
  return (
    <div aria-hidden="true" className="relative mx-auto h-[215px] w-[380px] max-w-full bg-[radial-gradient(circle_at_50%_55%,rgba(15,217,150,0.22),transparent_60%)]">
      {CONFETTI.map(([left, top, turn, color]) => (
        <span key={`${left}-${top}`} className="absolute h-2 w-4 rounded-sm"
          style={{ left: `${left}%`, top, rotate: `${turn}deg`, backgroundColor: color }} />
      ))}
      <GiLaurels size={250} className="absolute left-1/2 top-1 -translate-x-1/2 text-[#f4bd45]" />
      <FaTrophy size={140} className="absolute left-1/2 top-[68px] -translate-x-1/2 text-[#ffc13b]" />
      <FaStar size={38} className="absolute left-1/2 top-[94px] -translate-x-1/2 text-white" />
    </div>
  );
}

function Stat({ icon, value, label }) {
  return (
    <div className="flex h-[135px] items-center gap-10 rounded-2xl border border-[#232835] bg-[#090c13] px-10">
      <span className="text-[#0fd996]">{icon}</span>
      <div>
        <p className="text-[40px] font-bold leading-tight">{value}</p>
        <p className="text-[22px] text-[#a5abc4]">{label}</p>
      </div>
    </div>
  );
}

const ContestStatus = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contest, setContest] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setContest(null);
    setError("");
    api
      .get("/contest", { params: { id }, signal: controller.signal })
      .then(({ data }) => setContest(data.contest))
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.response?.data?.message || "Could not load the results.");
      });
    return () => controller.abort();
  }, [id]);

  if (!contest) return <p className="min-h-screen w-full bg-[#04060a] p-8 text-gray-400">{error || "Loading results..."}</p>;
  if (contest.status === "active") return <Navigate to={`/contest/${id}`} replace />;

  const { questions } = contest;
  const solved = questions.filter((q) => q.result === "solved").length;
  const finished = new Date(contest.finishedAt || contest.endsAt);
  const minutes = Math.round((finished - new Date(contest.startedAt)) / 60000);
  const rate = questions.length ? Math.round((solved / questions.length) * 100) : 0;
  const action = "flex h-[63px] w-full cursor-pointer items-center justify-center gap-6 rounded-xl text-[22px] font-bold sm:w-[280px]";

  return (
    <div className="min-h-screen w-full min-w-0 bg-[#04060a] px-4 pb-10 pt-3 text-white sm:px-9">
       <div className="goArrow inline text-5xl cursor-pointer" onClick={() => navigate('/dashboard')}>
         <GoArrowLeft/>
       </div>
      <div className="mx-auto max-w-[1215px]">
        <Trophy />
        <h1 className="mt-4 text-center text-4xl font-bold sm:text-[54px]">
          Contest <span className="text-[#0fe0a0]">Complete</span>
        </h1>
        <p className="mt-2 flex items-center justify-center gap-4 text-2xl text-[#9399b3]">
          <FiCalendar size={27} />
          {finished.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
        </p>

        <div className="mt-8 grid gap-8 md:grid-cols-3">
          <Stat icon={<FaCheckCircle size={58} />} value={`${solved} / ${questions.length}`} label="Solved" />
          <Stat icon={<FiClock size={58} />} value={minutes < 1 ? "<1 min" : `${minutes} min`} label="Time Used" />
          <Stat icon={<IoStatsChart size={52} />} value={`${rate}%`} label="Success Rate" />
        </div>

        <section className="mt-9 rounded-2xl border border-[#232835] bg-[#090c13] px-4 pb-1">
          <h2 className="flex h-[73px] items-center gap-6 border-b border-[#232835] px-3 text-[28px] font-bold">
            <FiList size={32} className="text-[#0fe0a0]" /> Question Results
          </h2>
          <ol className="divide-y divide-[#1c202b]">
            {questions.map((q, i) => {
              const ok = q.result === "solved";
              return (
                <li key={q.question} className="flex min-h-[64px] flex-wrap items-center gap-y-2 px-3 py-2 text-[21px] md:grid md:grid-cols-[62px_minmax(0,1fr)_228px_280px_1fr]">
                  <span className="w-12 font-semibold">{i + 1}.</span>
                  <span className="mr-4 truncate" title={q.problemName}>{q.problemName}</span>
                  <span className={`mr-4 justify-self-start rounded-full border px-4 py-0.5 text-lg font-bold capitalize ${BADGES[q.difficulty]}`}>
                    {q.difficulty}
                  </span>
                  <span className={`flex items-center gap-4 font-semibold ${ok ? "text-[#0fe0a0]" : "text-[#ff4d5e]"}`}>
                    {ok ? <FaCheckCircle size={30} /> : <FaTimesCircle size={30} />}
                    {ok ? "Solved" : "Unsolved"}
                  </span>
                  <span className="ml-auto flex h-9 items-center justify-center border-[#2c3240] md:ml-0 md:border-l">
                    <Link to={`/notes/${q.question}`} className="flex items-center gap-4 font-semibold text-[#0fe0a0] hover:underline">
                      <FiExternalLink size={24} /> Review Notes
                    </Link>
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        <div className="mt-10 flex flex-col items-center justify-center gap-6 sm:flex-row">
          <button type="button" onClick={() => navigate("/contest")}
            className={`${action} bg-gradient-to-b from-[#0ff0aa] to-[#08cf92] text-[#03130d] hover:brightness-110`}>
            <FaPlay size={20} /> New Contest
          </button>
          <button type="button" onClick={() => navigate("/contest/history")}
            className={`${action} border-2 border-[#0fe0a0] hover:bg-[#0fe0a0]/10`}>
            <LuHistory size={29} className="text-[#0fe0a0]" /> View History
          </button>
        </div>
      </div>
    </div>
  );
};

export default ContestStatus;