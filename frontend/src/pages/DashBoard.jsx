import React, { useEffect, useState } from "react";
import { FaCode } from "react-icons/fa6";
import { IoMdHome } from "react-icons/io";
import { HiPencil, HiPlus } from "react-icons/hi2";
import {
  LuRefreshCw,
  LuFileText,
  LuTrophy,
  LuHistory,
  LuLogOut,
  LuChevronDown,
  LuChevronLeft,
  LuChevronRight,
  LuArrowRight,
  LuClock3,
  LuCalendarDays,
  LuMenu,
  LuX,
} from "react-icons/lu";
import api from "../api";
import AddQuestion from "./AddQuestion";
import { useNavigate } from "react-router-dom";

const DEFAULT_QUOTE = "Small steps every day lead to big results.";
const NAV = [
  ["Dashboard", IoMdHome],
  ["Notes", LuFileText],
  ["Contest", LuTrophy],
  ["Contest History", LuHistory],
];
const BADGE = {
  easy: "bg-emerald-950 border-emerald-700 text-emerald-300",
  medium: "bg-[#4d3608] border-[#80590d] text-amber-300",
  hard: "bg-[#4a1a27] border-[#83293e] text-rose-300",
};
const CARD = "min-w-0 rounded-xl border border-[#1d2a2c] bg-[#0c0f14]";

const dayKey = (d) => new Date(d).toDateString();
const addDays = (d, n) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addedOn = (p) => p.dateSolved || p.createdAt;
const formatDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      })
    : "-";
const greeting = () => {
  const h = new Date().getHours();
  if (h >= 5 && h < 12) return "Good morning";
  if (h >= 12 && h < 17) return "Good afternoon";
  return "Good evening";
};

function Scene() {
  return (
    <svg
      className="pointer-events-none absolute inset-y-0 right-0 h-full w-full opacity-30 sm:w-[65%] sm:opacity-100"
      viewBox="0 0 640 135"
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="glow">
          <stop offset="0%" stopColor="#2affc0" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#2affc0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="310" cy="65" r="110" fill="url(#glow)" />
      <circle cx="310" cy="76" r="43" fill="#5cf5c4" />
      <path
        d="M0 135L90 70L150 100L220 75L300 120L420 80L490 55L540 40L640 0V135Z"
        fill="#0b5a48"
        opacity="0.55"
      />
      <path
        d="M80 135L190 112L250 118L285 92L330 90L360 108L440 118L520 95L580 108L640 70V135Z"
        fill="#04231e"
      />
      <g fill="#03110f">
        <circle cx="308" cy="55" r="8" />
        <path d="M300 64Q312 60 318 72L322 88L336 96L330 101L312 93L288 97L282 91L298 85Z" />
        <path d="M278 68L288 86L302 86V89L286 89L275 69Z" />
      </g>
      <path
        d="M205 46q6-5 9 0q3-5 9 0M232 28q6-5 9 0q3-5 9 0M370 30q5-4 8 0q3-4 8 0"
        stroke="#03110f"
        strokeWidth="1.5"
        fill="none"
      />
    </svg>
  );
}

function Calendar({ solvedDays }) {
  const today = new Date();
  const [month, setMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1),
  );
  const offset = month.getDay();
  const length = new Date(
    month.getFullYear(),
    month.getMonth() + 1,
    0,
  ).getDate();
  const cells = Array.from(
    { length: Math.ceil((offset + length) / 7) * 7 },
    (_, i) => addDays(month, i - offset),
  );
  const move = (n) =>
    setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));

  return (
    <section className={`${CARD} px-3 pb-4 pt-5 sm:px-4`}>
      <div className="flex items-center gap-3 px-1">
        <LuCalendarDays className="shrink-0 text-2xl text-[#12e6ac] sm:text-3xl" />
        <h3 className="flex-1 text-lg font-semibold text-white sm:text-xl">
          {month.toLocaleDateString("en-US", {
            month: "long",
            year: "numeric",
          })}
        </h3>
        <button
          aria-label="Previous month"
          onClick={() => move(-1)}
          className="p-1 text-2xl"
        >
          <LuChevronLeft />
        </button>
        <button
          aria-label="Next month"
          onClick={() => move(1)}
          className="p-1 text-2xl"
        >
          <LuChevronRight />
        </button>
      </div>
      <div className="mt-5 grid grid-cols-7 gap-y-1 text-center">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <span key={d} className="pb-2 text-xs sm:text-base">
            {d}
          </span>
        ))}
        {cells.map((d) => {
          const isToday = dayKey(d) === dayKey(today);
          const outside = d.getMonth() !== month.getMonth();
          return (
            <div
              key={d.toISOString()}
              className={`mx-auto flex aspect-square w-full max-w-[46px] flex-col items-center justify-center rounded-full text-sm font-semibold sm:text-lg ${
                isToday
                  ? "bg-[#12e6ac] text-black"
                  : outside
                    ? "text-gray-500"
                    : "text-gray-100"
              }`}
            >
              {d.getDate()}
              {solvedDays.has(dayKey(d)) && (
                <span
                  className={`mt-0.5 h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2 ${isToday ? "bg-emerald-900" : "bg-[#12e6ac]"}`}
                />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function ActionCard({ icon: Icon, title, text, badge, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`${CARD} flex min-h-[122px] items-center gap-4 bg-gradient-to-br from-[#0c0f14] via-[#0c0f14] to-[#0a2a23] px-4 py-4 text-left hover:border-emerald-500 sm:gap-5 sm:px-6`}
    >
      <Icon className="shrink-0 text-4xl text-[#12e6ac] sm:text-5xl" />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-6 gap-y-1 text-lg font-semibold text-white">
          {title}
          {badge && (
            <span className="rounded-md bg-[#12e6ac] px-2 text-sm text-black">
              {badge}
            </span>
          )}
        </span>
        <span className="mt-1 block text-sm text-gray-300">{text}</span>
        {children}
      </span>
      <LuArrowRight className="shrink-0 text-2xl text-[#12e6ac]" />
    </button>
  );
}

export const DashBoard = () => {
  const [user, setUser] = useState({ name: "username" });
  const [problems, setProblems] = useState([]);
  const [status, setStatus] = useState("loading");
  const [draft, setDraft] = useState(null); // null means the quote is not being edited
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false); // sidebar drawer on small screens
  const navigate = useNavigate();

  useEffect(() => {
    api
      .post("/user/getInfo")
      .then(({ data }) => setUser(data.user ?? data))
      .catch((err) => console.error("getInfo failed:", err));
    api
      .get("/problems/questions")
      .then(({ data }) => {
        setProblems(Array.isArray(data) ? data : (data.questions ?? []));
        setStatus("ready");
      })
      .catch((err) => {
        console.error("questions failed:", err);
        setStatus("error");
      });
  }, []);

  const name = user.name || "username";
  const recent = [...problems]
    .sort((a, b) => new Date(addedOn(b) || 0) - new Date(addedOn(a) || 0))
    .slice(0, 10);
  const solvedDays = new Set(
    problems.filter(addedOn).map((p) => dayKey(addedOn(p))),
  );
  const today = new Date();

  // Streak stays alive until a full day is missed
  let day = solvedDays.has(dayKey(today)) ? today : addDays(today, -1);
  let streak = 0;
  while (solvedDays.has(dayKey(day))) {
    streak += 1;
    day = addDays(day, -1);
  }

  const saveQuote = async (e) => {
    e.preventDefault();
    const quote = draft.trim();

    try {
      await api.post("/user/updateQuote", { quote });
      setUser((prev) => ({ ...prev, quote }));
      setDraft(null);
    } catch (err) {
      console.error("updateQuote failed:", err);
      alert("Could not save your quote. Please try again.");
    }
  };

  const logout = async () => {
    try {
      await api.post("/user/logout");
      navigate("/");
    } catch (e) {
      console.log(e);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#06080c] text-gray-200 font-['Noto_Sans','Segoe_UI',sans-serif] lg:flex-row">
      {/* Top bar: phones and tablets only */}
      <div className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-[#1a1f27] bg-[#090c11] px-4 lg:hidden">
        <button
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
          className="p-1 text-2xl"
        >
          <LuMenu />
        </button>
        <FaCode className="text-3xl text-[#12e6ac]" />
        <span className="text-xl font-bold text-white">
          Code<span className="text-[#12e6ac]">Byte</span>
        </span>
      </div>

      {menuOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 lg:hidden"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <aside
        className={`fixed left-0 top-0 z-40 flex h-dvh w-[238px] shrink-0 flex-col overflow-y-auto overflow-x-hidden border-r border-[#1a1f27] bg-[#090c11] transition-all lg:visible lg:sticky lg:z-auto lg:translate-x-0 ${
          menuOpen ? "visible translate-x-0" : "invisible -translate-x-full"
        }`}
      >
        <svg
          className="pointer-events-none absolute left-0 top-1/2 w-full"
          viewBox="0 0 238 240"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M238 0C170 120 60 30 0 160V240C70 100 180 150 238 0Z"
            fill="#10b981"
            opacity="0.12"
          />
        </svg>
        <div className="flex h-[88px] shrink-0 items-center gap-3 px-5 lg:h-[108px] lg:gap-4 lg:px-8">
          <FaCode className="text-4xl text-[#12e6ac] lg:text-5xl" />
          <span className="text-2xl font-bold text-white">
            Code<span className="text-[#12e6ac]">Byte</span>
          </span>
          <button
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
            className="ml-auto text-2xl lg:hidden"
          >
            <LuX />
          </button>
        </div>
        <div className="relative px-3">
          {/* No route exists for Quick Revision yet. Add navigate("/your-route") here. */}
          <button
            onClick={() => setMenuOpen(false)}
            className="mb-5 flex h-[62px] w-full items-center gap-3 rounded-xl border-2 border-[#12e6ac] bg-emerald-950/60 px-4 font-semibold text-[#12e6ac] shadow-[0_0_18px_rgba(18,230,172,0.45)]"
          >
            <LuRefreshCw className="text-3xl" />
            Quick Revision
            <LuChevronRight className="ml-auto text-xl" />
          </button>
          {NAV.map(([label, Icon]) => (
            <button
              key={label}
              onClick={() => {
                setMenuOpen(false);
                navigate(`/${label.toLowerCase().replace(/\s+/g, "")}`);
              }}
              className={`flex cursor-pointer w-full items-center gap-5 rounded-lg border px-5 ${
                label === "Dashboard"
                  ? "mb-2 h-[61px] border-emerald-800/70 bg-emerald-950/60 font-semibold text-[#12e6ac]"
                  : "h-14 border-transparent hover:bg-white/5"
              }`}
            >
              <Icon className="shrink-0 text-3xl" />
              {label}
            </button>
          ))}
        </div>
        <div className="relative mx-6 mt-auto border-t border-[#1f2430] py-5">
          <div className="flex items-center gap-3 px-2">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#12e6ac] font-bold text-black">
              {name[0].toUpperCase()}
            </span>
            <span className="min-w-0 flex-1 truncate font-semibold text-white">
              {name}
            </span>
            <LuChevronDown className="shrink-0 text-xl" />
          </div>
          <button
            onClick={logout}
            className="mt-6 flex items-center gap-5 px-3 text-sm hover:text-white cursor-pointer"
          >
            <LuLogOut className="text-2xl" />
            Logout
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
        <header className="flex flex-col items-start justify-between gap-4 sm:flex-row">
          <div className="min-w-0">
            <h1 className="break-words text-2xl font-bold text-white sm:text-3xl">
              {greeting()}, <span className="text-[#12e6ac]">{name}</span>
            </h1>
            <p className="mt-1 text-base text-gray-300 sm:text-lg">
              Keep going! You’re doing great. 🚀
            </p>
          </div>
          <button
            onClick={() => setOpen(true)}
            className="mt-1 flex h-[50px] w-full shrink-0 items-center justify-center gap-3 rounded-lg bg-gradient-to-br from-[#2af5bd] to-[#08c994] font-semibold text-black shadow-[0_0_20px_rgba(18,230,172,0.35)] cursor-pointer sm:w-[180px]"
          >
            <HiPlus className="text-2xl" />
            Add Question
          </button>
          {open && (
            <AddQuestion
              onClose={() => setOpen(false)}
              onSaved={(q) => console.log(q)}
            />
          )}
        </header>

        <section className="relative mt-6 flex min-h-[136px] flex-col items-start overflow-hidden rounded-xl border border-emerald-700 bg-gradient-to-r from-[#0a1014] to-[#083a2e] px-5 py-5 sm:flex-row sm:items-center sm:px-8 sm:pb-16 xl:px-11 xl:pb-5">
          <Scene />
          <span className="relative mr-6 hidden self-start font-serif text-8xl font-bold leading-none text-[#12e6ac] sm:block xl:mr-10">
            “
          </span>
          <div className="relative w-full min-w-0 sm:flex-1 xl:max-w-[58%]">
            {draft !== null ? (
              <form
                onSubmit={saveQuote}
                className="flex flex-col gap-2 sm:flex-row"
              >
                <input
                  autoFocus
                  aria-label="Your quote"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  className="w-full min-w-0 max-w-[420px] rounded-lg border border-emerald-600 bg-black/60 px-3 py-2 outline-none"
                />
                <button className="rounded-lg bg-[#12e6ac] px-4 py-2 font-semibold text-black cursor-pointer">
                  Save
                </button>
              </form>
            ) : (
              <p className="break-words text-lg font-semibold italic sm:text-2xl">
                {user.quote ? (
                  `${user.quote}”`
                ) : (
                  <>
                    Small steps every day lead to{" "}
                    <span className="text-[#12e6ac]">big results.</span>”
                  </>
                )}
              </p>
            )}
            <p className="mt-2">
              — {user.quote ? user.quoteAuthor || name : "Unknown"}
            </p>
          </div>
          <button
            onClick={() =>
              setDraft(draft === null ? user.quote || DEFAULT_QUOTE : null)
            }
            className="relative mt-4 flex items-center gap-2 self-end rounded-full border border-emerald-600 bg-black/40 px-4 py-2 text-sm sm:absolute sm:bottom-4 sm:right-5 sm:mt-0"
          >
            <HiPencil className="text-lg" />
            {draft === null ? "Edit Quote" : "Cancel"}
          </button>
        </section>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,818fr)_minmax(0,397fr)]">
          <section className={CARD}>
            <div className="flex h-16 items-center gap-3 border-b border-[#1d2a2c] px-4 sm:px-7">
              <LuClock3 className="shrink-0 text-2xl text-[#12e6ac] sm:text-3xl" />
              <h3 className="flex-1 text-lg font-semibold text-white sm:text-xl">
                Recently added
              </h3>
              <button
                onClick={() => navigate("/notes")}
                className="flex shrink-0 items-center gap-2 font-semibold text-[#12e6ac] cursor-pointer"
              >
                View all <LuArrowRight />
              </button>
            </div>
            <ul className="px-2 pb-3 sm:px-5">
              {recent.length === 0 && (
                <li className="py-20 text-center text-gray-400">
                  {status === "loading"
                    ? "Loading problems..."
                    : status === "error"
                      ? "Could not load problems. Refresh to try again."
                      : "No problem added yet."}
                </li>
              )}
              {recent.map((p, i) => (
                <li
                  key={p._id || p.id || i}
                  className="border-b border-[#171d24]"
                >
                  {/* Two lines per row on phones, five columns from md up */}
                  <button
                    onClick={() => navigate(`/notes/${p._id || p.id}`)}
                    className="grid w-full grid-cols-[minmax(0,1fr)_auto_20px] items-center gap-x-2 gap-y-1 px-2 py-2 text-left text-[15px] hover:bg-emerald-950/30 md:min-h-[43px] md:grid-cols-[minmax(0,36fr)_minmax(0,29fr)_minmax(0,14fr)_minmax(0,18fr)_24px] md:py-1"
                  >
                    <span className="col-start-1 row-start-1 truncate pr-3 font-medium text-white md:col-start-auto md:row-start-auto">
                      {p.problemName}
                    </span>
                    <span className="col-start-1 row-start-2 flex min-w-0 gap-2 overflow-hidden md:col-start-auto md:row-start-auto md:gap-3">
                      {(p.algorithm || []).slice(0, 2).map((t) => (
                        <span
                          key={t}
                          className="truncate rounded-full bg-[#1b1e29] px-3 py-0.5 text-xs md:text-sm"
                        >
                          {t}
                        </span>
                      ))}
                    </span>
                    <span className="col-start-2 row-start-1 justify-self-end md:col-start-auto md:row-start-auto md:justify-self-start">
                      <span
                        className={`rounded-lg border px-2.5 py-0.5 text-sm capitalize ${BADGE[String(p.difficulty).toLowerCase()] || "border-gray-700"}`}
                      >
                        {p.difficulty}
                      </span>
                    </span>
                    <span className="col-start-2 row-start-2 justify-self-end whitespace-nowrap text-xs md:col-start-auto md:row-start-auto md:justify-self-start md:text-sm">
                      {formatDate(addedOn(p))}
                    </span>
                    <LuChevronRight className="col-start-3 row-span-2 row-start-1 text-xl md:col-start-auto md:row-span-1 md:row-start-auto" />
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <div className="grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 xl:flex xl:flex-col">
            <Calendar solvedDays={solvedDays} />
            <section
              className={`${CARD} flex flex-1 items-end justify-between gap-3 px-4 py-4 sm:px-6`}
            >
              <div>
                <p className="text-lg font-semibold">
                  🔥 <span className="ml-2">Streak</span>
                </p>
                <p className="text-xl font-semibold text-white">
                  <span className="mr-3 text-4xl text-[#12e6ac]">{streak}</span>
                  day streak
                </p>
              </div>
              <div
                className="flex items-end gap-1.5 sm:gap-2.5"
                aria-hidden="true"
              >
                {[12, 19, 25, 32, 40, 50].map((h) => (
                  <span
                    key={h}
                    style={{ height: h }}
                    className="w-2 bg-gradient-to-t from-emerald-600 to-[#12e6ac] sm:w-3"
                  />
                ))}
              </div>
            </section>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-[368fr_391fr_438fr]">
          <ActionCard
            icon={LuTrophy}
            title="Create a contest"
            text="Challenge yourself or your friends."
            onClick={() => navigate("/contest")}
          />
        </div>
      </main>
    </div>
  );
};
