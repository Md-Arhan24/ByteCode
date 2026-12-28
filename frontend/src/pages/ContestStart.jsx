import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FaCode, FaStop } from "react-icons/fa";
import { FiCheck, FiExternalLink, FiInfo } from "react-icons/fi";
import api from "../api";

const BASE = "/contest"; // GET `${BASE}?id=`, POST `${BASE}/submit`, POST `${BASE}/finish`
const RADIUS = 147;
const LENGTH = 2 * Math.PI * RADIUS;
const BADGES = {
  easy: "border-emerald-400/70 bg-[#0b7a52] text-emerald-50",
  medium: "border-amber-400/70 bg-[#9a6207] text-amber-50",
  hard: "border-rose-400/60 bg-[#97192f] text-rose-50",
};
const outline =
  "flex h-[59px] cursor-pointer items-center justify-center gap-3 rounded-xl border px-6 font-medium disabled:cursor-default disabled:opacity-60";

const formatTime = (ms) => {
  const s = Math.ceil(ms / 1000);
  return [s / 3600, (s % 3600) / 60, s % 60].map((n) => String(Math.floor(n)).padStart(2, "0")).join(":");
};

const ContestStart = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [contest, setContest] = useState(null);
  const [remaining, setRemaining] = useState(null);
  const [busy, setBusy] = useState(""); // id of the question being saved, or "finish"
  const [error, setError] = useState("");
  const offset = useRef(0); // server clock minus browser clock
  const autoFinished = useRef(false);

  const apply = useCallback((data) => {
    offset.current = new Date(data.serverTime).getTime() - Date.now();
    setContest(data.contest);
  }, []);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get(BASE, { params: { id } });
      apply(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load the contest.");
    }
  }, [id, apply]);

  useEffect(() => {
    setContest(null);
    setRemaining(null);
    setError("");
    autoFinished.current = false;
    load();
  }, [load]);

  const active = contest?.status === "active";

  // Ended by button, by the timer, or already finished: show the status page
  useEffect(() => {
    if (contest?.status === "completed" && contest._id === id) {
      navigate(`/contest/${id}/result`, { replace: true });
    }
  }, [contest, id, navigate]);

  // Count down to endsAt, so a refresh never resets the timer
  useEffect(() => {
    if (!contest) return;
    const tick = () =>
      setRemaining(
        contest.status === "active"
          ? Math.max(0, new Date(contest.endsAt).getTime() - (Date.now() + offset.current))
          : 0,
      );
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [contest]);

  const finish = useCallback(async () => {
    setBusy("finish");
    setError("");
    try {
      const { data } = await api.post(`${BASE}/finish`, { id });
      apply(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not end the contest. Press End Contest to retry.");
    } finally {
      setBusy("");
    }
  }, [id, apply]);

  // Time is up: close the contest once
  useEffect(() => {
    if (active && remaining === 0 && !autoFinished.current) {
      autoFinished.current = true;
      finish();
    }
  }, [active, remaining, finish]);

  const submit = async (questionId, result) => {
    setBusy(questionId);
    setError("");
    try {
      const { data } = await api.post(`${BASE}/submit`, { id, questionId, result });
      apply(data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your answer. Try again.");
      if (err.response?.status === 409) load(); // contest already ended
    } finally {
      setBusy("");
    }
  };

  const endContest = () => {
    if (window.confirm("End the contest now? Unmarked questions count as unsolved.")) finish();
  };

  if (!contest || remaining === null)
    return <div className="fixed inset-0 z-40 bg-[#05060a] p-8 text-gray-400">{error || "Loading contest..."}</div>;

  const { questions, durationMinutes } = contest;
  const solved = questions.filter((q) => q.result === "solved").length;
  const current = active && questions.find((q) => q.result === "pending")?.question;
  const fraction = Math.min(1, remaining / (durationMinutes * 60000));

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[#05060a] text-white">
      <header className="flex min-h-[94px] flex-wrap items-center gap-x-8 gap-y-3 border-b border-[#1d212b] pr-6 md:pr-8">
        <div className="flex h-[94px] w-[272px] items-center gap-5 border-r border-[#1d212b] px-9 text-[28px] font-bold">
          <FaCode className="text-[#18e49d]" size={46} />
          <span>Code<span className="text-[#18e49d]">Byte</span></span>
        </div>
        <p className="flex items-center gap-4 pl-2 text-xl font-semibold text-[#18e49d]">
          <span className="h-4 w-4 rounded-full bg-[#18e49d]" />
          {active ? "Contest in progress" : "Contest complete"}
        </p>
        <div className="flex flex-1 items-center gap-7 pl-6 text-xl">
          <span className="whitespace-nowrap">{solved} of {questions.length} solved</span>
          <div role="progressbar" aria-valuenow={solved} aria-valuemin={0} aria-valuemax={questions.length}
            className="h-[14px] w-full max-w-[356px] overflow-hidden rounded-full bg-[#1e222b]">
            <div className="h-full rounded-full bg-[#18e49d] transition-all" style={{ width: `${(solved / questions.length) * 100}%` }} />
          </div>
        </div>
        {active ? (
          <button type="button" onClick={endContest} disabled={busy === "finish"}
            className="flex h-[54px] cursor-pointer items-center gap-4 rounded-xl border-2 border-[#f4253f] px-5 text-lg font-semibold text-[#f4253f] hover:bg-[#f4253f]/10 disabled:opacity-60">
            <FaStop /> {busy === "finish" ? "Ending..." : "End Contest"}
          </button>
        ) : (
          <button type="button" onClick={() => navigate("/contest")}
            className="h-[54px] cursor-pointer rounded-xl bg-[#18e49d] px-5 text-lg font-bold text-[#03130d]">
            New Contest
          </button>
        )}
      </header>

      <main className="mx-auto max-w-[1340px] px-4 pb-10 pt-9">
        <div className="relative mx-auto h-[310px] w-[310px] rounded-full shadow-[0_0_90px_rgba(24,228,157,0.12)]">
          <svg viewBox="0 0 310 310" aria-hidden="true" className="h-full w-full -rotate-90">
            <circle cx="155" cy="155" r={RADIUS} fill="none" stroke="#2a3039" strokeWidth="16" />
            {fraction > 0 && (
              <circle cx="155" cy="155" r={RADIUS} fill="none" stroke="#18e49d" strokeWidth="16" strokeLinecap="round"
                strokeDasharray={LENGTH} strokeDashoffset={LENGTH * (1 - fraction)} />
            )}
          </svg>
          <div role="timer" className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-[46px] tabular-nums">{formatTime(remaining)}</span>
            <span className="mt-1 text-xl text-[#b4b7c8]">Time remaining</span>
          </div>
        </div>

        {error && <p role="alert" className="mt-4 text-center text-rose-400">{error}</p>}

        <ol className="mt-12 space-y-[22px]">
          {questions.map((q, i) => {
            const done = q.result === "solved";
            const locked = !active || remaining === 0 || busy !== "";
            const highlight = done ? "border-[#1fe39b] bg-[#061a15]" : current === q.question ? "border-[#1fe39b] bg-[#0b0e14]" : "border-[#1f232d] bg-[#0b0d13]";
            return (
              <li key={q.question} className={`flex min-h-[107px] flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border-2 px-5 py-4 md:px-10 ${highlight}`}>
                <span className="w-14 text-[28px] font-semibold text-[#b4b7c8]">{i + 1}.</span>
                <h2 className="text-[28px] font-medium">{q.problemName}</h2>
                <span className={`ml-6 rounded-full border-2 px-5 py-1.5 font-bold capitalize ${BADGES[q.difficulty]}`}>{q.difficulty}</span>
                <div className="ml-auto flex flex-wrap items-center gap-6">
                  <a href={q.url} target="_blank" rel="noopener noreferrer" className={`${outline} border-[#2c313d] hover:bg-white/5`}>
                    Open Problem <FiExternalLink size={22} />
                  </a>
                  <span className="hidden h-[54px] w-px bg-[#2c313d] md:block" />
                  {done ? (
                    <button type="button" disabled={locked} onClick={() => submit(q.question, "unsolved")} title="Click to mark as unsolved"
                      className={`${outline} w-[197px] border-[#148a60] bg-[#0b3326] font-bold text-[#1ff0a6] disabled:!opacity-100`}>
                      <FiCheck size={26} /> Solved
                    </button>
                  ) : (
                    <div className="flex gap-[23px]">
                      <button type="button" disabled={locked} onClick={() => submit(q.question, "solved")}
                        className={`${outline} w-[127px] border-[#333947] hover:border-[#1fe39b]`}>
                        Solved
                      </button>
                      <button type="button" disabled={locked} aria-pressed={q.result === "unsolved"} onClick={() => submit(q.question, "unsolved")}
                        className={`${outline} w-[136px] ${q.result === "unsolved" ? "border-rose-600 bg-rose-950/60 text-rose-300" : "border-[#333947] hover:border-rose-500"}`}>
                        Unsolved
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <p className="mt-11 flex items-center justify-center gap-3 text-lg text-[#8f93a8]">
          <FiInfo size={26} />
          {active ? "Unmarked questions count as unsolved when time ends" : `You solved ${solved} of ${questions.length}.`}
        </p>
      </main>
    </div>
  );
};

export default ContestStart;