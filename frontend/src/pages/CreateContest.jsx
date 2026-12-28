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

const cardClass = "flex min-h-[570px] flex-col rounded-[20px] border bg-[#0a0d14] p-6 sm:p-10";

const CreateContest = () => {
  const navigate = useNavigate();
  const [count, setCount] = useState(4);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [select,setSelect] = useState(null);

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
    <div className="relative min-h-screen w-full min-w-0 overflow-hidden bg-[#05070b] px-4 py-10 text-white sm:px-10">
      {/* decorative wave, top right */}
      <svg aria-hidden="true" viewBox="0 0 320 190" className="pointer-events-none absolute right-0 top-0 w-80 text-[#0fe0a2]">
        <path d="M20 190C70 60 130 110 210 60S270 0 290 0H320V60C240 100 160 60 20 190Z" fill="currentColor" opacity=".07" />
        <path d="M45 150C90 60 160 100 320 25" fill="none" stroke="currentColor" opacity=".25" />
      </svg>

      <div className="relative mx-auto max-w-[1236px]">
       <button className="relative -left-[14vw] text-5xl inline cursor-pointer" onClick={()=> navigate('/dashboard')}> <GoArrowLeft/></button>
        <h1 className="text-4xl font-bold sm:text-[50px] sm:leading-[60px]">
          Create <span className="text-[#0fe6a8]">Contest</span>
        </h1>
        <p className="mt-1 text-lg text-[#a3a9c2] sm:text-2xl">Test yourself on problems you have already solved</p>

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {/* Smart Pick */}
          <section className={`${cardClass} border-2 ${select == 1 ? `border-[#0fe0a2]` :`border-[#1f2431]` } shadow-[0_0_24px_rgba(15,224,162,0.35),inset_0_0_40px_rgba(15,224,162,0.06)]`} onClick={() => setSelect(1)}>
            <div className="flex items-center gap-9">
              <BsStars size={62} className="shrink-0 text-[#0fe6a8]" />
              <h2 className="text-[34px] font-bold">Smart Pick</h2>
            </div>
            <p className="mt-3 text-[21px] leading-[31px] text-[#a3a9c2]">
              We choose questions that need revision, based on time, difficulty and past results.
            </p>
            <hr className="my-6 border-[#1d222e]" />

            <p className="mb-3 text-xl font-semibold">Number of questions</p>
            <div className="grid h-[54px] grid-cols-3 divide-x divide-[#262b38] rounded-full border border-[#262b38] bg-[#131722]">
              {[2, 3, 4].map((n) => (
                <button key={n} type="button" aria-pressed={count === n} onClick={() => setCount(n)}
                  className={` cursor-pointer text-[22px] font-bold first:rounded-l-full last:rounded-r-full ${
                    count === n ? "rounded-full bg-gradient-to-b from-[#18f0b0] to-[#08d596] text-[#03130d]" : "text-[#a3a9c2] hover:bg-white/5"
                  }`}>
                  {n}
                </button>
              ))}
            </div>

            <p className="mt-4 text-lg text-[#a3a9c2]">Preview:</p>
            <div className="mt-3 flex flex-wrap gap-5 px-3">
              {plan.map(([level, n]) => (
                <span key={level} className="flex h-12 items-center gap-4 rounded-full border border-[#262b38] bg-[#10141d] px-5 text-xl">
                  <span className={`h-3 w-3 rounded-full ${LEVELS[level].dot}`} /> {n} {LEVELS[level].label}
                </span>
              ))}
            </div>
            <hr className="mb-4 mt-6 border-[#1d222e]" />

            <p className="flex items-center gap-4 px-2 text-xl text-[#d5d8e6]">
              <FiClock size={28} className="text-[#a3a9c2]" /> Duration:
              <span className="-ml-1 font-bold text-[#0fe6a8]">{duration} min</span>
            </p>
            <button type="button" onClick={() => startSmartContest()} disabled={loading}
              className="cursor-pointer mt-3 flex h-[57px] w-full items-center justify-center gap-5 rounded-xl bg-gradient-to-b from-[#18f0b0] to-[#08d596] text-xl font-bold text-[#03130d] hover:brightness-110 active:scale-[0.98] disabled:opacity-60">
              <FaPlay size={17} /> {loading ? "Starting..." : "Start Smart Contest"}
            </button>
            {error && <p role="alert" className="mt-3 text-center text-rose-400">{error}</p>}
          </section>

          {/* Manual Pick */}
          <section className={`${cardClass} ${select == 2 ? `border-[#0fe0a2]` :`border-[#1f2431]` }`} onClick={() => setSelect(2)}>
            <div className="flex items-center gap-8">
              <LuListChecks size={68} className="shrink-0 text-[#0fe6a8]" />
              <h2 className="text-[34px] font-bold">Manual Pick</h2>
            </div>
            <p className="mt-3 text-2xl text-[#a3a9c2]">Choose 2 to 4 questions yourself.</p>
            <hr className="mt-10 border-[#1d222e]" />

            <div aria-hidden="true" className="relative flex flex-1 items-center justify-center py-8">
              <span className="absolute left-[24%] top-1/2 h-16 w-16 rounded-full bg-[#171b27]" />
              <span className="absolute left-[29%] top-[26%] h-6 w-6 rounded-full bg-[#171b27]" />
              <span className="absolute right-[24%] top-[60%] h-14 w-14 rounded-full bg-[#171b27]" />
              <div className="relative flex h-[154px] w-[138px] flex-col justify-center gap-3 rounded-2xl rounded-tr-[36px] border-[5px] border-[#565d76] bg-[#0d1119] px-5">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <FiCheck size={24} strokeWidth={4} className="shrink-0 text-[#0fe0a2]" />
                    <span className="h-2 flex-1 rounded-full bg-[#565d76]" />
                  </div>
                ))}
                {["-right-10 top-0 -rotate-[60deg]", "-right-14 top-4 -rotate-[30deg]", "-right-14 top-9 -rotate-12"].map((pos) => (
                  <span key={pos} className={`absolute h-1.5 w-6 rounded-full bg-[#0fe0a2] ${pos}`} />
                ))}
              </div>
            </div>

            <hr className="mb-8 border-[#1d222e]" />
            <button type="button" onClick={() => navigate("/contest/select")}
              className="flex h-[65px] w-full items-center justify-center gap-5 rounded-xl border-2 border-[#0fe0a2] text-xl font-bold text-[#0fe6a8] hover:bg-[#0fe0a2]/10 active:scale-[0.98] cursor-pointer">
              <LuMousePointer2 size={28} /> Select Questions
            </button>
          </section>
        </div>

        {/* How it works */}
        <section className="mt-9 rounded-[20px] border border-[#1f2431] bg-[#0a0d14] px-8 py-5">
          <h2 className="flex items-center gap-7 text-2xl font-bold">
            <FaLightbulb size={34} className="text-[#0fe6a8]" /> How it works
          </h2>
          <ol className="mt-1 flex flex-col gap-4 pl-[58px] md:flex-row md:items-center">
            {STEPS.map((step, i) => (
              <li key={step} className="flex items-center gap-6 text-xl text-[#d5d8e6] md:flex-1 md:last:flex-none">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-[#0fe0a2] font-bold text-[#0fe6a8]">{i + 1}</span>
                {step}
                {i < STEPS.length - 1 && <span className="mx-2 hidden h-px flex-1 bg-[#2a3040] md:block" />}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
};

export default CreateContest;