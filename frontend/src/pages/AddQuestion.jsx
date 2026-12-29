import { useEffect, useRef, useState } from "react";
import { FaCode } from "react-icons/fa";
import {
  FiX,
  FiChevronDown,
  FiBold,
  FiItalic,
  FiCode,
  FiLink,
  FiList,
  FiCopy,
  FiCheck,
  FiUploadCloud,
  FiSave,
} from "react-icons/fi";
import api from "../api";
import { useNavigate } from "react-router-dom";

// Change these to match your backend
const API_URL = "/problems/questions/add";
const IMAGE_FIELD = "images"; // must match upload.array("images", 5)

const MAX_IMAGES = 5;
const MAX_SIZE = 2 * 1024 * 1024;
// Values below must match the enums in the QuestionBank model
const DIFFICULTIES = ["easy", "medium", "hard"];
const LANGUAGES = {
  java: "Java",
  cpp: "C++",
  python: "Python",
  javascript: "JavaScript",
  c: "C",
  go: "Go",
  rust: "Rust",
  other: "Other",
};
const MAIN_TAGS = [
  "array",
  "binary-search",
  "graph",
  "dynamic-programming",
  "greedy",
  "two-pointers",
  "string",
  "stack",
];
const MORE_TAGS = [
  "hashing",
  "sliding-window",
  "recursion",
  "backtracking",
  "bfs",
  "dfs",
  "tree",
  "heap",
  "queue",
  "linked-list",
  "sorting",
  "bit-manipulation",
  "math",
  "other",
];
const TAG_LABELS = { "dynamic-programming": "dp" };

const SAMPLE_CODE = `class Solution {
    public int maxSubArray(int[] nums) {
        // Your solution here...
    }
}`;

const initialForm = {
  problemName: "",
  url: "",
  difficulty: "easy",
  algorithm: [],
  notes: "",
  timeComplexity: "",
  spaceComplexity: "",
  code: "",
  language: "java",
};

const inputClass =
  "h-[43px] w-full rounded-lg border border-[#2a2e37] bg-[#0e1014] px-[15px] text-sm text-white " +
  "placeholder:text-gray-500 outline-none focus:border-[#19d39a] focus:ring-1 focus:ring-[#19d39a]";
const labelClass = "mb-[7px] block text-sm font-semibold text-gray-100";

// Small syntax highlighter, so no extra library is needed
const KEYWORDS =
  /^(class|public|private|protected|static|void|int|long|double|float|char|boolean|bool|return|if|else|for|while|break|continue|new|def|const|let|var|function|import|include|self|auto)$/;

function highlight(code, language) {
  const comment = language === "python" ? "#.*" : "\\/\\/.*";
  const tokens = new RegExp(
    `(${comment}|"(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\\b\\w+\\b)`,
    "g",
  );

  return code.split(tokens).map((part, i, parts) => {
    if (i % 2 === 0) return part;
    let color = "";
    if (part.startsWith("//") || part.startsWith("#")) color = "text-[#4f9a5b]";
    else if (/^["']/.test(part)) color = "text-[#ce9178]";
    else if (KEYWORDS.test(part)) color = "text-[#4fa8f0]";
    else if (parts[i + 1]?.startsWith("(")) color = "text-[#f1d36b]";
    else if (/^[A-Z]/.test(part)) color = "text-[#4ec9b0]";
    else if (/^\d+$/.test(part)) color = "text-[#b5cea8]";
    return (
      <span key={i} className={color}>
        {part}
      </span>
    );
  });
}

function Required() {
  return <span className="text-[#19d39a] underline decoration-dotted"> *</span>;
}

export default function AddQuestion({ onClose, onSaved }) {
  const [formData, setFormData] = useState(initialForm);
  const [images, setImages] = useState([]); // [{ file, preview }]
  const [showMore, setShowMore] = useState(false);
  const [codeFocused, setCodeFocused] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const notesRef = useRef(null);
  const imagesRef = useRef(images);
  imagesRef.current = images;
  const navigate = useNavigate();

  // Free preview URLs when the modal closes
  useEffect(
    () => () =>
      imagesRef.current.forEach((i) => URL.revokeObjectURL(i.preview)),
    [],
  );

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && !loading && onClose?.();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loading, onClose]);

  const setField = (name, value) =>
    setFormData((prev) => ({ ...prev, [name]: value }));
  const handleChange = (e) => setField(e.target.name, e.target.value);

  const toggleTag = (tag) =>
    setFormData((prev) => ({
      ...prev,
      algorithm: prev.algorithm.includes(tag)
        ? prev.algorithm.filter((t) => t !== tag)
        : [...prev.algorithm, tag],
    }));

  const addImages = (fileList) => {
    const files = Array.from(fileList);
    const valid = files.filter(
      (f) => f.type.startsWith("image/") && f.size <= MAX_SIZE,
    );
    const accepted = valid.slice(0, MAX_IMAGES - images.length);
    setError(
      accepted.length < files.length
        ? "Some files were skipped. Add up to 5 images, 2 MB each."
        : "",
    );
    setImages((prev) => [
      ...prev,
      ...accepted.map((file) => ({ file, preview: URL.createObjectURL(file) })),
    ]);
  };

  const removeImage = (preview) => {
    URL.revokeObjectURL(preview);
    setImages((prev) => prev.filter((i) => i.preview !== preview));
  };

  const formatNotes = (before, after = "", fallback = "text") => {
    const el = notesRef.current;
    const { selectionStart: start, selectionEnd: end } = el;
    const selected = formData.notes.slice(start, end) || fallback;
    setField(
      "notes",
      formData.notes.slice(0, start) +
        before +
        selected +
        after +
        formData.notes.slice(end),
    );
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(
        start + before.length,
        start + before.length + selected.length,
      );
    });
  };

  const handleTab = (e) => {
    if (e.key !== "Tab" || e.shiftKey) return;
    e.preventDefault();
    const el = e.target;
    el.setRangeText("    ", el.selectionStart, el.selectionEnd, "end");
    setField("code", el.value);
  };

  const copyCode = async () => {
    await navigator.clipboard.writeText(formData.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (formData.algorithm.length === 0) {
      setError("Select at least one algorithm tag.");
      return;
    }
    setLoading(true);

    const body = new FormData();
    Object.entries(formData).forEach(([key, value]) => {
      if (Array.isArray(value)) value.forEach((v) => body.append(key, v));
      else if (value !== "") body.append(key, value);
    });
    body.append("date", new Date().toISOString());
    images.forEach((i) => body.append(IMAGE_FIELD, i.file));

    try {
      // Do not set Content-Type: the browser adds the multipart boundary
      //   const res = await fetch(API_URL, { method: "POST", body, credentials: "include" });
      const res = await api.post(API_URL, body);
      const data = res.data;
      if (!res.status)
        throw new Error(
          data.message || "Could not save the problem. Try again.",
        );
      onSaved?.(data.question);
      onClose?.();
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const shownCode = formData.code || (codeFocused ? "" : SAMPLE_CODE);
  const lineCount = Math.max(5, shownCode.split("\n").length);
  const tags = showMore ? [...MAIN_TAGS, ...MORE_TAGS] : MAIN_TAGS;

  const tools = [
    [FiBold, "Bold", () => formatNotes("**", "**")],
    [FiItalic, "Italic", () => formatNotes("_", "_")],
    [FiCode, "Code", () => formatNotes("`", "`")],
    [FiLink, "Link", () => formatNotes("[", "](url)")],
    [FiList, "List", () => formatNotes("\n- ")],
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 backdrop-blur-[3px]">
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-question-title"
        className="relative max-h-full w-full max-w-[794px] overflow-y-auto rounded-2xl border border-[#2c3039] bg-[#121419] px-[25px] pb-4 pt-7 text-left text-white shadow-2xl [color-scheme:dark]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-5 top-5 text-gray-300 hover:text-white"
        >
          <FiX size={22} />
        </button>

        <header className="mb-[18px] flex items-center gap-4">
          <FaCode className="text-[#19d39a]" size={50} />
          <div>
            <h1
              id="add-question-title"
              className="text-[22px] font-bold leading-7"
            >
              Add Question
            </h1>
            <p className="text-[13.5px] text-gray-400">
              Save a new DSA problem to track your progress
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-x-[26px] gap-y-[18px] sm:grid-cols-2">
          <label>
            <span className={labelClass}>
              Problem name
              <Required />
            </span>
            <input
              name="problemName"
              required
              maxLength={200}
              value={formData.problemName}
              onChange={handleChange}
              placeholder="Maximum Subarray"
              className={inputClass}
            />
          </label>
          <label>
            <span className={labelClass}>
              Problem URL
              <Required />
            </span>
            <input
              type="url"
              name="url"
              required
              pattern="https?://.+"
              value={formData.url}
              onChange={handleChange}
              placeholder="https://leetcode.com/problems/maximum-subarray"
              className={inputClass}
            />
          </label>

          <div>
            <span className={labelClass}>Difficulty</span>
            <div className="grid h-[41px] grid-cols-3 rounded-[10px] bg-[#1c1f26] p-[2px]">
              {DIFFICULTIES.map((level) => (
                <button
                  key={level}
                  type="button"
                  aria-pressed={formData.difficulty === level}
                  onClick={() => setField("difficulty", level)}
                  className={`rounded-lg text-sm font-semibold capitalize transition-colors ${
                    formData.difficulty === level
                      ? "bg-[#19d39a] text-[#04150f]"
                      : "text-gray-200 hover:bg-white/5"
                  }`}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
          <label>
            <span className={labelClass}>Language</span>
            <span className="relative block">
              <FaCode
                className="pointer-events-none absolute left-[15px] top-1/2 -translate-y-1/2 text-[#19d39a]"
                size={20}
              />
              <select
                name="language"
                value={formData.language}
                onChange={handleChange}
                className={`${inputClass} appearance-none !pl-[52px]`}
              >
                {Object.entries(LANGUAGES).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
              <FiChevronDown
                className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
                size={17}
              />
            </span>
          </label>

          <label>
            <span className={labelClass}>Time complexity</span>
            <input
              name="timeComplexity"
              maxLength={50}
              value={formData.timeComplexity}
              onChange={handleChange}
              placeholder="O(n)"
              className={inputClass}
            />
          </label>
          <label>
            <span className={labelClass}>Space complexity</span>
            <input
              name="spaceComplexity"
              maxLength={50}
              value={formData.spaceComplexity}
              onChange={handleChange}
              placeholder="O(1)"
              className={inputClass}
            />
          </label>
        </div>

        <div className="mt-[20px]">
          <span className={labelClass}>Algorithm tags</span>
          <div className="flex flex-wrap gap-[9px]">
            {tags.map((tag) => {
              const active = formData.algorithm.includes(tag);
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTag(tag)}
                  className={`flex h-[31px] items-center gap-3 rounded-full border px-3 text-xs ${
                    active
                      ? "border-[#19d39a] bg-[#19d39a] font-semibold text-[#04150f]"
                      : "border-[#2e323b] bg-[#191c22] text-gray-300 hover:border-gray-500"
                  }`}
                >
                  {TAG_LABELS[tag] ?? tag}
                  {active && <FiX size={14} />}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => setShowMore((v) => !v)}
              className="h-[31px] rounded-full border border-[#2e323b] bg-[#191c22] px-3 text-xs text-gray-400 hover:border-gray-500"
            >
              {showMore ? "− Less" : "+ More"}
            </button>
          </div>
        </div>

        <div className="mt-[18px]">
          <label htmlFor="notes" className={labelClass}>
            Notes (Markdown supported)
          </label>
          <div className="relative rounded-lg border border-[#2a2e37] bg-[#0e1014] focus-within:border-[#19d39a]">
            <textarea
              id="notes"
              name="notes"
              maxLength={10000}
              ref={notesRef}
              value={formData.notes}
              onChange={handleChange}
              placeholder="Add your notes, insights, or approach..."
              className="block h-[78px] w-full resize-none bg-transparent py-3 pl-[17px] pr-[175px] text-sm outline-none placeholder:text-gray-500"
            />
            <div className="absolute right-3 top-2 flex gap-1">
              {tools.map(([Icon, label, action]) => (
                <button
                  key={label}
                  type="button"
                  onClick={action}
                  title={label}
                  aria-label={label}
                  className="rounded p-[7px] text-gray-300 hover:bg-white/10"
                >
                  <Icon size={15} />
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-[18px]">
          <label htmlFor="code" className={labelClass}>
            Code <span className="font-normal">(optional)</span>
          </label>
          <div className="relative rounded-lg border border-[#2a2e37] bg-[#0b0c10] focus-within:border-[#19d39a]">
            <div className="flex h-[112px] overflow-auto font-mono text-[13px] leading-[19px]">
              <div
                aria-hidden="true"
                className="h-max min-h-full w-11 shrink-0 select-none bg-[#111318] py-[7px] pr-4 text-right text-gray-600"
              >
                {Array.from({ length: lineCount }, (_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              <div className="relative h-max min-h-full flex-1">
                <pre
                  aria-hidden="true"
                  className="m-0 w-max min-w-full py-[7px] pl-1 pr-12 [font:inherit]"
                >
                  {highlight(shownCode, formData.language)}{" "}
                </pre>
                <textarea
                  id="code"
                  name="code"
                  maxLength={50 * 1024}
                  value={formData.code}
                  onChange={handleChange}
                  onKeyDown={handleTab}
                  onFocus={() => setCodeFocused(true)}
                  onBlur={() => setCodeFocused(false)}
                  onScroll={(e) => {
                    e.target.scrollTop = 0;
                    e.target.scrollLeft = 0;
                  }}
                  spellCheck="false"
                  wrap="off"
                  className="absolute inset-0 h-full w-full resize-none overflow-hidden whitespace-pre bg-transparent py-[7px] pl-1 pr-12 text-transparent caret-white outline-none [font:inherit]"
                />
              </div>
            </div>
            <button
              type="button"
              onClick={copyCode}
              aria-label="Copy code"
              className="absolute right-3 top-2 rounded p-1 text-gray-300 hover:bg-white/10"
            >
              {copied ? <FiCheck size={17} /> : <FiCopy size={17} />}
            </button>
          </div>
        </div>

        <div className="mt-[14px]">
          <span className={labelClass}>
            Add images <span className="font-normal">(optional)</span>
          </span>
          <div className="flex flex-wrap gap-2">
            {images.length < MAX_IMAGES && (
              <label
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  addImages(e.dataTransfer.files);
                }}
                className="flex h-[92px] min-w-[250px] flex-1 cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#4a4f5a] bg-[#14161c] text-center text-[13px] text-gray-400 hover:border-[#19d39a] focus-within:border-[#19d39a]"
              >
                <FiUploadCloud className="text-[#19d39a]" size={30} />
                Drag images or click to upload (max 5, 2 MB each)
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  className="sr-only"
                  onChange={(e) => {
                    addImages(e.target.files);
                    e.target.value = "";
                  }}
                />
              </label>
            )}
            {images.map(({ file, preview }) => (
              <div
                key={preview}
                className="relative h-[92px] w-[153px] rounded-lg border border-dashed border-[#3a3f49] p-2"
              >
                <img
                  src={preview}
                  alt={file.name}
                  className="h-full w-full rounded object-cover"
                />
                <button
                  type="button"
                  onClick={() => removeImage(preview)}
                  aria-label={`Remove ${file.name}`}
                  className="absolute right-1 top-1 rounded-full bg-[#1c1f26] p-1"
                >
                  <FiX size={15} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {error && (
          <p role="alert" className="mt-3 text-sm text-red-400">
            {error}
          </p>
        )}

        <footer className="mt-5 flex justify-end gap-[19px] border-t border-[#262a32] pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="h-[42px] w-[89px] rounded-lg border border-[#474c57] text-sm font-semibold hover:bg-white/5 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className=" cursor-pointer flex h-[42px] min-w-[140px] items-center justify-center gap-2 rounded-lg bg-[#19d39a] px-4 text-sm font-bold text-[#04150f] hover:bg-[#2be0aa] disabled:opacity-60"
          >
            <FiSave size={17} />
            {loading ? "Saving..." : "Save problem"}
          </button>
        </footer>
      </form>
    </div>
  );
}
