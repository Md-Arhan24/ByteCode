import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BsStars } from "react-icons/bs";
import { FaLightbulb, FaPlay } from "react-icons/fa";
import { FiCheck, FiClock } from "react-icons/fi";
import { LuListChecks, LuMousePointer2 } from "react-icons/lu";
import { GoArrowLeft } from "react-icons/go";
import api from "../api";

const CREATE_URL = "/contest/create"; // must match where your router is mounted

// Same plan and minutes as the backend picker (easy 15, medium 25, hard 40)
const PLANS = {
  2: { easy: 1, medium: 1 },
  3: { easy: 1, medium: 1, hard: 1 },
  4: { easy: 1, medium: 2, hard: 1 },
};
const LEVELS = {
  easy: { label: "Easy", minutes: 15, dot: "bg-[#0fe0a2]" },
  medium: { label: "Medium", minutes: 25, dot: "bg-[#f5ae16]" },
  hard: { label: "Hard", minutes: 40, dot: "bg-[#f4445c]" },
};
const STEPS = ["Pick questions", "Solve against the clock", "Review your results"];

// Compact by default; roomier on tall screens
const cardClass =
  "flex min-w-0 flex-col rounded-2xl border bg-[#0a0d14] p-5 [@media(min-height:800px)]:p-8";
const dividerClass = "my-3 border-[#1d222e] [@media(min-height:800px)]:my-5";

const CreateContest = () => {
  const navigate = useNavigate();
  const [count, setCount] = useState(4);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [select, setSelect] = useState(null);

  const plan = Object.entries(PLANS[count]);
  const duration = plan.reduce((sum, [level, n]) => sum + n * LEVELS[level].minutes, 0);

  const startSmartContest = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post(CREATE_URL, { mode: "smart", count });
      navigate(`/contest/${data.contest._id}`);
    } catch (err) {
      const { status, data } = err.response ?? {};
      // A contest is already running: take the user to it
      if (status === 409 && data?.contestId) return navigate(`/contest/${data.contestId}`);
      setError(data?.message || "Could not start the contest. Try again.");
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full min-w-0 overflow-hidden bg-[#05070b] px-4 py-4 text-white sm:px-8 [@media(min-height:800px)]:py-8">
      {/* decorative wave, top right */}
      <svg aria-hidden="true" viewBox="0 0 320 190" className="pointer-events-none absolute right-0 top-0 w-40 text-[#0fe0a2] md:w-64">
        <path d="M20 190C70 60 130 110 210 60S270 0 290 0H320V60C240 100 160 60 20 190Z" fill="currentColor" opacity=".07" />
        <path d="M45 150C90 60 160 100 320 25" fill="none" stroke="currentColor" opacity=".25" />
      </svg>

      <div className="relative mx-auto max-w-[1080px]">
        <header className="flex items-start gap-3 sm:gap-4">
          <button type="button" aria-label="Back to dashboard" onClick={() => navigate("/dashboard")}
            className="mt-1 shrink-0 cursor-pointer rounded-lg border border-[#1f2431] p-2 text-xl hover:border-[#0fe0a2] hover:text-[#0fe6a8]">
            <GoArrowLeft />
          </button>
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl [@media(min-height:800px)]:text-4xl">
              Create <span className="text-[#0fe6a8]">Contest</span>
            </h1>
            <p className="text-sm text-[#a3a9c2] sm:text-base">Test yourself on problems you have already solved</p>
          </div>
        </header>

        <div className="mt-4 grid gap-4 md:grid-cols-2 lg:gap-6 [@media(min-height:800px)]:mt-8">
          {/* Smart Pick */}
          <section className={`${cardClass} border-2 ${select == 1 ? "border-[#0fe0a2]" : "border-[#1f2431]"} shadow-[0_0_24px_rgba(15,224,162,0.35),inset_0_0_40px_rgba(15,224,162,0.06)]`} onClick={() => setSelect(1)}>
            <div className="flex items-center gap-4">
              <BsStars className="shrink-0 text-3xl text-[#0fe6a8] [@media(min-height:800px)]:text-5xl" />
              <h2 className="text-xl font-bold sm:text-2xl">Smart Pick</h2>
            </div>
            <p className="mt-2 text-sm text-[#a3a9c2] lg:text-base">
              We choose questions that need revision, based on time, difficulty and past results.
            </p>
            <hr className={dividerClass} />

            <p className="mb-2 text-sm font-semibold sm:text-base">Number of questions</p>
            <div className="grid h-10 grid-cols-3 divide-x divide-[#262b38] rounded-full border border-[#262b38] bg-[#131722]">
              {[2, 3, 4].map((n) => (
                <button key={n} type="button" aria-pressed={count === n} onClick={() => setCount(n)}
                  className={`cursor-pointer text-base font-bold first:rounded-l-full last:rounded-r-full ${
                    count === n ? "rounded-full bg-gradient-to-b from-[#18f0b0] to-[#08d596] text-[#03130d]" : "text-[#a3a9c2] hover:bg-white/5"
                  }`}>
                  {n}
                </button>
              ))}
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <p className="text-sm text-[#a3a9c2]">Preview:</p>
              {plan.map(([level, n]) => (
                <span key={level} className="flex items-center gap-2 rounded-full border border-[#262b38] bg-[#10141d] px-3 py-1 text-sm">
                  <span className={`h-2 w-2 rounded-full ${LEVELS[level].dot}`} /> {n} {LEVELS[level].label}
                </span>
              ))}
            </div>

            <div className="mt-auto">
              <hr className={dividerClass} />
              <p className="flex items-center gap-2 text-sm text-[#d5d8e6] sm:text-base">
                <FiClock className="text-lg text-[#a3a9c2]" /> Duration:
                <span className="font-bold text-[#0fe6a8]">{duration} min</span>
              </p>
              <button type="button" onClick={() => startSmartContest()} disabled={loading}
                className="mt-3 flex h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-gradient-to-b from-[#18f0b0] to-[#08d596] text-base font-bold text-[#03130d] hover:brightness-110 active:scale-[0.98] disabled:opacity-60">
                <FaPlay size={13} /> {loading ? "Starting..." : "Start Smart Contest"}
              </button>
              {error && <p role="alert" className="mt-2 text-center text-sm text-rose-400">{error}</p>}
            </div>
          </section>

          {/* Manual Pick */}
          <section className={`${cardClass} ${select == 2 ? "border-[#0fe0a2]" : "border-[#1f2431]"}`} onClick={() => setSelect(2)}>
            <div className="flex items-center gap-4">
              <LuListChecks className="shrink-0 text-3xl text-[#0fe6a8] [@media(min-height:800px)]:text-5xl" />
              <h2 className="text-xl font-bold sm:text-2xl">Manual Pick</h2>
            </div>
            <p className="mt-2 text-sm text-[#a3a9c2] lg:text-base">Choose 2 to 4 questions yourself.</p>
            <hr className={dividerClass} />

            <div aria-hidden="true" className="relative flex flex-1 items-center justify-center py-4">
              <span className="absolute left-[20%] top-1/2 h-10 w-10 rounded-full bg-[#171b27]" />
              <span className="absolute right-[20%] top-[60%] h-9 w-9 rounded-full bg-[#171b27]" />
              <div className="relative flex h-28 w-24 flex-col justify-center gap-2 rounded-xl rounded-tr-3xl border-4 border-[#565d76] bg-[#0d1119] px-3">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-2">
                    <FiCheck size={16} strokeWidth={4} className="shrink-0 text-[#0fe0a2]" />
                    <span className="h-1.5 flex-1 rounded-full bg-[#565d76]" />
                  </div>
                ))}
                {["-right-7 top-0 -rotate-[60deg]", "-right-10 top-3 -rotate-[30deg]", "-right-10 top-7 -rotate-12"].map((pos) => (
                  <span key={pos} className={`absolute h-1 w-4 rounded-full bg-[#0fe0a2] ${pos}`} />
                ))}
              </div>
            </div>

            <hr className={dividerClass} />
            <button type="button" onClick={() => navigate("/contest/select")}
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-[#0fe0a2] text-base font-bold text-[#0fe6a8] hover:bg-[#0fe0a2]/10 active:scale-[0.98]">
              <LuMousePointer2 size={18} /> Select Questions
            </button>
          </section>
        </div>

        {/* How it works */}
        <section className="mt-4 flex flex-col gap-3 rounded-2xl border border-[#1f2431] bg-[#0a0d14] px-5 py-3 lg:flex-row lg:items-center lg:gap-8 [@media(min-height:800px)]:mt-6 [@media(min-height:800px)]:py-5">
          <h2 className="flex shrink-0 items-center gap-3 text-base font-bold">
            <FaLightbulb className="text-xl text-[#0fe6a8]" /> How it works
          </h2>
          <ol className="flex flex-1 flex-col gap-3 md:flex-row md:items-center">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-3 text-sm text-[#d5d8e6] md:flex-1 md:last:flex-none">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 border-[#0fe0a2] font-bold text-[#0fe6a8]">{i + 1}</span>
                {step}
                {i < STEPS.length - 1 && <span className="hidden h-px flex-1 bg-[#2a3040] md:mr-3 md:block" />}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
};

export default CreateContest;