import React, { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { HiUserAdd } from "react-icons/hi";
import {
  FiArrowRight,
  FiBookOpen,
  FiEye,
  FiEyeOff,
  FiLogIn,
  FiTrendingUp,
} from "react-icons/fi";
import { LuTrophy } from "react-icons/lu";
import api from '../api';

const inputClass =
  "w-full h-12 px-5 rounded-xl border border-white/10 bg-[#0a0c10] text-white placeholder:text-gray-500 outline-none transition focus:border-[#2bd9a0] focus:ring-1 focus:ring-[#2bd9a0]";

const Field = ({ label, children }) => (
  <div>
    <label className="mb-2 block text-base font-semibold text-white">
      {label}
    </label>
    {children}
  </div>
);

const HeroArt = () => (
  <svg
    viewBox="40 585 620 320"
    className="mt-10 w-full max-w-[540px]"
    aria-hidden="true"
  >
    <ellipse
      cx="325"
      cy="748"
      rx="272"
      ry="72"
      transform="rotate(-14 325 748)"
      fill="none"
      stroke="#2bd9a0"
      strokeOpacity=".35"
      strokeWidth="2"
    />
    <path
      d="M180 636 500 678 545 865 215 858Z"
      fill="#10161a"
      stroke="#2bd9a0"
      strokeOpacity=".35"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M215 858 545 865 620 880 270 880Z"
      fill="#0c1215"
      stroke="#2bd9a0"
      strokeOpacity=".25"
    />
    <circle cx="212" cy="666" r="7" fill="#e5605f" />
    <circle cx="234" cy="669" r="7" fill="#e9bd50" />
    <circle cx="256" cy="672" r="7" fill="#43c466" />
    <path
      d="M255 728 233 746l22 22M298 728l22 24-22 18M284 724l-14 52"
      fill="none"
      stroke="#2bd9a0"
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path
      d="M346 735l122 12M350 757l122 12M354 778l66 7"
      stroke="#26333d"
      strokeWidth="9"
      strokeLinecap="round"
    />
    <path
      d="M583 660C590 735 440 800 270 845S60 890 66 845"
      fill="none"
      stroke="#2bd9a0"
      strokeWidth="2.5"
    />
    {[
      [75, 688, FiTrendingUp],
      [418, 594, LuTrophy],
      [574, 720, FiBookOpen],
    ].map(([x, y, Icon]) => (
      <g key={x}>
        <rect
          x={x}
          y={y}
          width="64"
          height="64"
          rx="14"
          fill="#0f1b1a"
          stroke="#2bd9a0"
          strokeOpacity=".3"
        />
        <Icon x={x + 15} y={y + 15} size={34} color="#7ee8c4" />
      </g>
    ))}
  </svg>
);

export const LoginSignUp = () => {
  const [login, setLogin] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // const handleGoogleSuccess = async (credentialResponse) => {
  //   try {
  //     // credentialResponse.credential is the JWT ID token from Google
  //     const res = await api.post(
  //       "/user/google",
  //       { credential: credentialResponse.credential },
  //       { withCredentials: true },
  //     );
  //     console.log("Logged in user:", res.data);
  //     navigate("/dashboard");
  //   } catch (err) {
  //     setError(err.response?.data?.message || "Google sign-in failed.");
  //   }
  // };

  const handleGoogleSuccess = async ({ credential }) => {
  setError("");
  try {
    await api.post(
      "/user/google",
      { credential, mode: login ? "login" : "signup" },
      { withCredentials: true },
    );
    navigate("/dashboard");
  } catch (err) {
    if (err.response?.status === 404) switchMode(false); // open the Sign up tab
    setError(err.response?.data?.message || "Google sign-in failed.");
  }
};
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      // NOTE: the log in tab also posts here. Point it at your login route.
      const url = login
        ? "/user/login"
        : "/user/signup";
      const response = await api.post(url, formData, {
        withCredentials: true,
      });
      navigate("/dashboard");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          (login ? "Login failed. Try again." : "Signup failed. Try again."),
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (isLogin) => {
    setLogin(isLogin);
    setError("");
    setShowPassword(false);
  };

  const tabClass = (active) =>
    ` cursor-pointer flex h-14 flex-1 items-center justify-center gap-3 rounded-xl text-base font-semibold transition ${
      active ? "bg-[#2bd9a0] text-black" : "text-gray-300 hover:text-white"
    }`;

  return (
    <div className="flex min-h-screen bg-[#07090c] font-['Noto_Sans',sans-serif] text-white">
      {/* Left panel */}
      <div className="relative hidden w-[44.2%] flex-col justify-center overflow-hidden border-r border-white/10 px-[5%] py-10 lg:flex">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_0%_0%,rgba(20,160,110,.45),transparent_32%),radial-gradient(circle_at_100%_100%,rgba(20,160,110,.45),transparent_34%)]" />
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.03)_1px,transparent_1px)] bg-[size:64px_64px]" />

        <div className="relative">
          <div className="mb-16 flex items-center gap-6">
            <svg
              viewBox="0 0 72 46"
              className="w-[72px]"
              fill="none"
              stroke="#2bd9a0"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 9 4 23l14 14M54 9l14 14-14 14M42 4 30 42" />
            </svg>
            <span className="text-4xl font-bold">
              Code<span className="text-[#2bd9a0]">Byte</span>
            </span>
          </div>

          <h1 className="text-5xl font-bold leading-[1.15] text-gray-200 xl:text-6xl">
            Consistency
            <br />
            beats <span className="text-[#2bd9a0]">intensity.</span>
          </h1>
          <div className="my-7 h-2 w-20 rounded-full bg-[#2bd9a0]" />
          <p className="text-xl leading-8 text-gray-400">
            Track. Revise. Improve.
            <br />
            Your DSA journey, all in one place.
          </p>
          <HeroArt />
        </div>
      </div>

      {/* Right panel */}
      <div className="flex flex-1 items-center justify-center px-4 py-8">
        <div className="w-full max-w-[580px] rounded-2xl border border-white/10 bg-[#0d0f13] p-6 shadow-2xl sm:p-10">
          <div className="mb-10 flex rounded-xl border border-white/10 bg-[#13161c]">
            <button
              type="button"
              onClick={() => switchMode(false)}
              className={tabClass(!login)}
            >
              <HiUserAdd size={26} /> Sign up
            </button>
            <button
              type="button"
              onClick={() => switchMode(true)}
              className={tabClass(login)}
            >
              <FiLogIn size={24} /> Log in
            </button>
          </div>

          {error && (
            <p
              role="alert"
              className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400"
            >
              {error}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {!login && (
              <Field label="Username">
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  placeholder="Your username"
                  required={!login ? true : undefined}
                  className={inputClass}
                />
              </Field>
            )}

            <Field label="Email">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                className={inputClass}
              />
            </Field>

            <Field label="Password">
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={
                    login ? "Enter your password" : "Create a strong password"
                  }
                  required
                  className={`${inputClass} pr-14`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-white"
                >
                  {showPassword ? <FiEye size={22} /> : <FiEyeOff size={22} />}
                </button>
              </div>
              {!login && (
                <p className="mt-2 text-sm text-gray-500">
                  Use at least 8 characters with a mix of letters and numbers.
                </p>
              )}
            </Field>

            <button
              type="submit"
              disabled={loading}
              className="flex h-14 w-full items-center justify-center gap-4 rounded-xl bg-[#2bd9a0] font-bold text-black transition hover:bg-[#45e5b1] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? login
                  ? "Logging in..."
                  : "Signing up..."
                : login
                  ? "Log in"
                  : "Create account"}
              {!loading && <FiArrowRight size={22} />}
            </button>
          </form>

          <div className="my-6 flex items-center gap-5 text-gray-400">
            <span className="h-px flex-1 bg-white/10" />
            <p className="text-center">
              {login ? "Don’t have an account?" : "Already have an account?"}{" "}
              <button
                type="button"
                onClick={() => switchMode(!login)}
                className="text-[#2bd9a0] hover:underline"
              >
                {login ? "Sign up" : "Log in"}
              </button>
            </p>
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <div className="flex justify-center [color-scheme:light]">
            <GoogleLogin
              key={login ? "login" : "signup"}
              onSuccess={handleGoogleSuccess}
              onError={() => setError("Google Sign-In was unsuccessful.")}
              text={login ? "signin_with" : "signup_with"}
              theme="filled_black"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
