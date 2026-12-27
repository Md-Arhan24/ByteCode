import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { FiEdit3, FiUploadCloud, FiX, FiSave } from "react-icons/fi";
import api from "../api";
import background from '../assets/background.png';

// Built-in background. To use your own picture: import BG_IMAGE from "../assets/bg.jpg";
// const BG_IMAGE = `data:image/svg+xml,${encodeURIComponent(`
// <svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900" viewBox="0 0 1440 900">
//   <rect width="1440" height="900" fill="#08090c"/>
//   <radialGradient id="g"><stop stop-color="#19d39a" stop-opacity=".3"/><stop offset="1" stop-color="#19d39a" stop-opacity="0"/></radialGradient>
//   <circle cx="120" cy="800" r="520" fill="url(#g)"/><circle cx="1340" cy="80" r="460" fill="url(#g)"/>
//   <g fill="none" stroke="#19d39a" stroke-opacity=".16" stroke-width="2">
//     <path d="M0 620C300 480 520 800 860 680S1250 500 1440 580"/><path d="M0 660C300 520 520 840 860 720S1250 540 1440 620"/>
//     <path d="M150 170l-60 60 60 60M270 170l60 60-60 60M240 150l-60 160"/>
//   </g>
// </svg>`)}`;
const BG_IMAGE = background;

const MAX_IMAGES = 5;
const MAX_SIZE = 2 * 1024 * 1024;
const DIFFICULTIES = ["easy", "medium", "hard"];
const LANGUAGES = { java: "Java", cpp: "C++", python: "Python", javascript: "JavaScript", c: "C", go: "Go", rust: "Rust", other: "Other" };
const TAGS = [
  "array", "string", "hashing", "two-pointers", "sliding-window",
  "binary-search", "recursion", "backtracking", "dynamic-programming",
  "greedy", "graph", "bfs", "dfs", "tree", "heap", "stack", "queue",
  "linked-list", "sorting", "bit-manipulation", "math", "other",
];

const inputClass =
  "w-full rounded-lg border border-[#2a2e37] bg-[#0e1014] px-4 py-2.5 text-sm text-white outline-none focus:border-[#19d39a]";
const labelClass = "mb-2 block text-sm font-semibold text-gray-100";

function Thumb({ src, onRemove }) {
  return (
    <div className="relative h-24 w-36 rounded-lg border border-[#3a3f49] p-1">
      <img src={src} alt="Attached" className="h-full w-full rounded object-cover" />
      <button type="button" onClick={onRemove} aria-label="Remove image" className="absolute right-1 top-1 rounded-full bg-black/80 p-1">
        <FiX size={14} />
      </button>
    </div>
  );
}

function EditForm({ question }) {
  const navigate = useNavigate();
  const goBack = () => navigate(`/notes/${question._id}`);
  const [form, setForm] = useState({
    difficulty: question.difficulty ?? "easy",
    language: question.language ?? "java",
    timeComplexity: question.timeComplexity ?? "",
    spaceComplexity: question.spaceComplexity ?? "",
    algorithm: question.algorithm ?? [],
    notes: question.notes ?? "",
    code: question.code ?? "",
  });
  const [oldImages, setOldImages] = useState(question.images ?? []);
  const [removedIds, setRemovedIds] = useState([]);
  const [newImages, setNewImages] = useState([]); // [{ file, preview }]
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Free preview URLs when leaving the page
  const previews = useRef(newImages);
  previews.current = newImages;
  useEffect(() => () => previews.current.forEach((i) => URL.revokeObjectURL(i.preview)), []);

  const setField = (name, value) => setForm((f) => ({ ...f, [name]: value }));
  const handleChange = (e) => setField(e.target.name, e.target.value);
  const toggleTag = (tag) =>
    setField("algorithm", form.algorithm.includes(tag) ? form.algorithm.filter((t) => t !== tag) : [...form.algorithm, tag]);

  const count = oldImages.length + newImages.length;

  const addImages = (list) => {
    const files = Array.from(list);
    const ok = files.filter((f) => f.type.startsWith("image/") && f.size <= MAX_SIZE).slice(0, MAX_IMAGES - count);
    setError(ok.length < files.length ? "Some files were skipped. Up to 5 images, 2 MB each." : "");
    setNewImages((prev) => [...prev, ...ok.map((file) => ({ file, preview: URL.createObjectURL(file) }))]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.algorithm.length) return setError("Select at least one algorithm tag.");
    setError("");
    setSaving(true);

    const body = new FormData();
    body.append("id", question._id);
    Object.entries(form).forEach(([key, value]) => {
      if (Array.isArray(value)) value.forEach((v) => body.append(key, v));
      else body.append(key, value); // "" clears a field
    });
    removedIds.forEach((publicId) => body.append("removeImages", publicId));
    newImages.forEach((i) => body.append("images", i.file));

    try {
      await api.post("/problems/questions/update", body, { headers: { "Content-Type": "multipart/form-data" } });
      goBack();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update the problem. Try again.");
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-5 rounded-2xl border border-white/10 bg-[#121419]/90 p-5 shadow-2xl backdrop-blur sm:p-8">
      <header className="flex items-center gap-4">
        <FiEdit3 size={34} className="shrink-0 text-[#19d39a]" />
        <div className="min-w-0">
          <h1 className="text-2xl font-bold">Edit Question</h1>
          <p className="truncate text-sm text-gray-400">{question.problemName}</p>
        </div>
      </header>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <span className={labelClass}>Difficulty</span>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-[#1c1f26] p-1">
            {DIFFICULTIES.map((d) => (
              <button key={d} type="button" aria-pressed={form.difficulty === d} onClick={() => setField("difficulty", d)}
                className={`rounded-md py-1.5 text-sm font-semibold capitalize ${form.difficulty === d ? "bg-[#19d39a] text-[#04150f]" : "hover:bg-white/5"}`}>
                {d}
              </button>
            ))}
          </div>
        </div>
        <label>
          <span className={labelClass}>Language</span>
          <select name="language" value={form.language} onChange={handleChange} className={inputClass}>
            {Object.entries(LANGUAGES).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </label>
        <label>
          <span className={labelClass}>Time complexity</span>
          <input name="timeComplexity" maxLength={50} value={form.timeComplexity} onChange={handleChange} className={inputClass} />
        </label>
        <label>
          <span className={labelClass}>Space complexity</span>
          <input name="spaceComplexity" maxLength={50} value={form.spaceComplexity} onChange={handleChange} className={inputClass} />
        </label>
      </div>

      <div>
        <span className={labelClass}>Algorithm tags</span>
        <div className="flex flex-wrap gap-2">
          {TAGS.map((t) => (
            <button key={t} type="button" aria-pressed={form.algorithm.includes(t)} onClick={() => toggleTag(t)}
              className={`rounded-full border px-3 py-1 text-xs ${form.algorithm.includes(t) ? "border-[#19d39a] bg-[#19d39a] font-semibold text-[#04150f]" : "border-[#2e323b] bg-[#191c22] text-gray-300"}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <label className="block">
        <span className={labelClass}>Notes (Markdown supported)</span>
        <textarea name="notes" rows={5} maxLength={10000} value={form.notes} onChange={handleChange} className={inputClass} />
      </label>
      <label className="block">
        <span className={labelClass}>Code</span>
        <textarea name="code" rows={10} maxLength={50 * 1024} wrap="off" spellCheck="false" value={form.code} onChange={handleChange} className={`${inputClass} font-mono`} />
      </label>

      <div>
        <span className={labelClass}>Images ({count}/{MAX_IMAGES})</span>
        <div className="flex flex-wrap gap-3">
          {oldImages.map((img) => (
            <Thumb key={img.publicId} src={img.url}
              onRemove={() => {
                setOldImages((prev) => prev.filter((i) => i.publicId !== img.publicId));
                setRemovedIds((prev) => [...prev, img.publicId]);
              }} />
          ))}
          {newImages.map((img) => (
            <Thumb key={img.preview} src={img.preview}
              onRemove={() => {
                URL.revokeObjectURL(img.preview);
                setNewImages((prev) => prev.filter((i) => i.preview !== img.preview));
              }} />
          ))}
          {count < MAX_IMAGES && (
            <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); addImages(e.dataTransfer.files); }}
              className="flex h-24 min-w-[180px] flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-[#4a4f5a] text-xs text-gray-400 focus-within:border-[#19d39a] hover:border-[#19d39a]">
              <FiUploadCloud size={26} className="text-[#19d39a]" />
              Drag images or click to upload
              <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => { addImages(e.target.files); e.target.value = ""; }} />
            </label>
          )}
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-red-400">{error}</p>}

      <footer className="flex justify-end gap-3 border-t border-white/10 pt-4">
        <button type="button" onClick={goBack} disabled={saving} className="rounded-lg border border-[#474c57] px-5 py-2.5 text-sm font-semibold hover:bg-white/5">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="flex items-center gap-2 rounded-lg bg-[#19d39a] px-5 py-2.5 text-sm font-bold text-[#04150f] disabled:opacity-60">
          <FiSave /> {saving ? "Saving..." : "Save changes"}
        </button>
      </footer>
    </form>
  );
}

export default function EditQuestion() {
  const { id } = useParams();
  const [question, setQuestion] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    setQuestion(null);
    setError("");
    api
      .get("/problems/questions", { params: { id }, signal: controller.signal })
      .then(({ data }) => setQuestion(data.question))
      .catch((err) => {
        if (!controller.signal.aborted)
          setError(err.response?.data?.message || "Could not load this problem.");
      });
    return () => controller.abort();
  }, [id]);

  return (
    <div className="min-h-screen w-full bg-[#08090c] bg-cover bg-center bg-fixed px-4 py-8 text-white [color-scheme:dark]"
      style={{ backgroundImage: `url("${BG_IMAGE}")` }}>
      {question ? <EditForm key={question._id} question={question} />
        : <p className="text-center text-gray-400">{error || "Loading..."}</p>}
    </div>
  );
}