import React, { useState } from 'react'
import { FaCode } from "react-icons/fa6";
import { GoTriangleRight } from "react-icons/go";
import { BsGraphUpArrow } from "react-icons/bs";
import { FiArrowRight, FiSave, FiFileText, FiTag, FiGithub, FiMail, FiMenu, FiX } from "react-icons/fi";
import { FaLinkedinIn } from "react-icons/fa";
import { LuTrophy } from "react-icons/lu";
import dashboard from '../assets/dashboard.png';
import background from '../assets/background.png';
import { useNavigate } from 'react-router-dom';
import CursorWater from './CursorWater';

const features = [
  { icon: FiSave, title: "Save problems", text: "Keep track of solved problems with ease." },
  { icon: FiFileText, title: "Smart notes", text: "Add notes, insights and key takeaways." },
  { icon: FiTag, title: "Topic tags", text: "Organize by topics, difficulty and more." },
  { icon: LuTrophy, title: "Mock contests", text: "Test your skills with real-like contests." },
];

const steps = [
  { title: "Add", text: "Save problems and write notes." },
  { title: "Revise", text: "Go over your notes and solutions." },
  { title: "Compete", text: "Take mock contests and track progress." },
];

const links = [
  { href: "#features", label: "Features" },
  { href: "#how", label: "How it works" },
];

const Logo = () => (
  <a href="#" className="flex items-center gap-2 text-lg font-bold text-white sm:gap-4 sm:text-[22px]">
    <FaCode className="text-[30px] text-[#2ee6a6] sm:text-[40px]" />
    <span>Code<span className="text-[#2ee6a6]">Byte</span></span>
  </a>
);

const container = "mx-auto w-full max-w-[1536px] px-4 md:px-[54px]";
const greenBtn = "flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#2ee6a6] font-bold text-[#06110d] transition hover:brightness-110 active:scale-95";

export const LandingPage = () => {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const goToAuth = () => navigate('/auth');

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#08090d] font-['Noto_Sans',sans-serif] text-white">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700;800&display=swap');
        html { scroll-behavior: smooth; }`}</style>

      <CursorWater />

      {/* Navbar */}
      <header className="border-b border-white/10">
        <nav className={`${container} flex h-[60px] items-center justify-between`}>
          <div className="flex items-center">
            <Logo />
            <span className="mx-9 hidden h-6 w-px bg-white/15 md:block" />
            <ul className="hidden gap-11 text-sm text-gray-200 md:flex">
              {links.map((l) => <li key={l.href}><a href={l.href} className="hover:text-[#2ee6a6]">{l.label}</a></li>)}
            </ul>
          </div>
          <div className="flex items-center gap-2 sm:gap-3 md:gap-5">
            <button className="hidden h-[38px] cursor-pointer rounded-lg border border-white/25 px-4 text-[13px] font-semibold hover:bg-white/5 sm:block" onClick={goToAuth}>Log in</button>
            <button className={`${greenBtn} h-[38px] px-3 text-[13px] sm:px-4`} onClick={goToAuth}>Get started</button>
            <button className="cursor-pointer p-1 text-2xl md:hidden" aria-label="Toggle menu" aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
              {menuOpen ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </nav>
        {menuOpen && (
          <ul className={`${container} space-y-3 border-t border-white/10 py-4 text-sm md:hidden`}>
            {links.map((l) => (
              <li key={l.href}><a href={l.href} className="block" onClick={() => setMenuOpen(false)}>{l.label}</a></li>
            ))}
            <li className="sm:hidden"><button className="cursor-pointer" onClick={goToAuth}>Log in</button></li>
          </ul>
        )}
      </header>

      {/* Hero */}
      <main className="relative isolate">
        <div className="pointer-events-none absolute left-1/2 top-[90px] -z-10 h-[520px] w-full max-w-[1200px] -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(46,230,166,0.28),transparent_68%)]" />

        <section className={`${container} my-[10px] pt-[14px] text-center`}>
          <h1 className="text-3xl font-extrabold leading-tight md:text-[43px] md:leading-[1.04]">
            Turn every solved problem<br className="hidden md:block" />
            {" "}into <span className="text-[#2ee6a6]">lasting knowledge</span>.
          </h1>
          <p className="mt-3 text-base text-gray-300 md:text-[19px]">
            Save your solutions, notes and complexity in one place. Revise faster, practice smarter.
          </p>
          <div className="mt-[18px] flex flex-col items-center justify-center gap-[15px] sm:flex-row">
            <button className={`${greenBtn} h-[40px] w-full max-w-[260px] text-xs shadow-[0_0_24px_rgba(46,230,166,0.25)] sm:w-[146px]`} onClick={goToAuth}>
              Start for free <FiArrowRight className="text-base" />
            </button>
            <a href="#how" className="flex h-[40px] w-full max-w-[260px] items-center justify-center gap-2 rounded-lg border border-[#2ee6a6]/70 text-xs font-bold hover:bg-[#2ee6a6]/10 sm:w-[175px]">
              <GoTriangleRight className="text-2xl text-[#7ff0cb]" /> See how it works
            </a>
          </div>

          <img
            src={dashboard}
            alt="CodeByte dashboard showing solved problems, streak and progress"
            className="mx-auto mt-[15px] block h-auto w-full max-w-[966px] rounded-xl border border-white/20 shadow-[0_0_60px_rgba(46,230,166,0.18)]"
          />
        </section>

        {/* Features */}
        <section id="features" className={`${container} my-[10px] grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5`}>
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex min-h-[119px] gap-4 rounded-xl border border-white/10 bg-[#121319] p-5 transition hover:-translate-y-1 hover:border-[#2ee6a6]/50 xl:gap-7">
              <Icon className="shrink-0 text-[37px] text-[#2ee6a6]" strokeWidth={1.7} />
              <div className="pt-2 xl:pt-[22px]">
                <h3 className="text-[17px] font-bold">{title}</h3>
                <p className="mt-1 max-w-[200px] text-[13px] leading-[18px] text-gray-300">{text}</p>
              </div>
            </div>
          ))}
        </section>

        {/* How it works */}
        <section id="how" className={`${container} mt-[16px]`}>
          <h2 className="text-center text-2xl font-bold">How it works</h2>
          <ol className="mx-auto mt-4 flex w-fit flex-col gap-5 lg:w-full lg:flex-row lg:items-start xl:pl-[145px] xl:pr-[33px]">
            {steps.map((step, i) => (
              <React.Fragment key={step.title}>
                <li className="flex shrink-0 gap-4">
                  <span className="mt-[2px] flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2ee6a6] text-xs font-bold text-[#06110d]">{i + 1}</span>
                  <div>
                    <h3 className="text-base font-bold">{step.title}</h3>
                    <p className="text-xs text-gray-300">{step.text}</p>
                  </div>
                </li>
                {i < steps.length - 1 && (
                  <li aria-hidden="true" className={`mr-[14px] hidden h-px flex-1 bg-[#2ee6a6]/50 lg:mt-[15px] lg:block ${i === 0 ? "lg:-ml-[76px]" : "lg:-ml-[26px]"}`} />
                )}
              </React.Fragment>
            ))}
          </ol>
        </section>

        {/* Call to action */}
        <section className={`${container} mt-[31px] pb-6`}>
          <div
            className="flex min-h-[80px] flex-col items-center gap-4 rounded-xl border border-[#2ee6a6]/40 bg-[#0d2a22] bg-cover bg-center px-6 py-4 text-center lg:flex-row lg:text-left"
            style={{ backgroundImage: `url(${background})` }}
          >
            <BsGraphUpArrow className="shrink-0 text-[36px] text-[#5cf0bd] 2xl:ml-[144px]" />
            <span className="mx-2 hidden h-11 w-px bg-white/30 lg:block xl:mx-6" />
            <div>
              <h2 className="text-[17px] font-bold">Ready to level up your DSA journey?</h2>
              <p className="mt-1 text-sm text-gray-300">Create your free account and start tracking your progress today.</p>
            </div>
            <button className={`${greenBtn} h-[47px] w-full max-w-[260px] shrink-0 text-sm lg:ml-auto lg:w-[238px] 2xl:mr-[152px]`} onClick={goToAuth}>
              Create your free account <FiArrowRight className="text-lg" />
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/10">
        <div className={`${container} flex min-h-[68px] flex-col items-center justify-between gap-4 py-3 md:flex-row`}>
          <div className="lg:w-[260px]"><Logo /></div>
          <ul className="flex flex-wrap justify-center gap-x-7 gap-y-2 text-xs text-gray-300">
            {[...links, { href: "#", label: "Privacy" }, { href: "#", label: "Terms" }].map((l) => (
              <li key={l.label}><a href={l.href} className="hover:text-[#2ee6a6]">{l.label}</a></li>
            ))}
          </ul>
          <div className="flex justify-end gap-7 text-xl text-gray-300 lg:w-[260px]">
            <a href="https://github.com/Md-Arhan24" aria-label="GitHub" className="hover:text-[#2ee6a6]"><FiGithub /></a>
            <a href="https://www.linkedin.com/in/mohammedarhanahmed/" aria-label="LinkedIn" className="hover:text-[#2ee6a6]"><FaLinkedinIn /></a>
            <a href="mailto:arhanmohammed001@gmail.com" aria-label="Email" className="hover:text-[#2ee6a6]"><FiMail /></a>
          </div>
        </div>
      </footer>
    </div>
  )
}