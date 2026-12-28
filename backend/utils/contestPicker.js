const DAY = 24 * 60 * 60 * 1000;

const PLANS = {
  2: ['easy', 'medium'],
  3: ['easy', 'medium', 'hard'],
  4: ['easy', 'medium', 'medium', 'hard'],
};
// Where to borrow from when a difficulty runs out, nearest first
const FALLBACK = {
  easy: ['medium', 'hard'],
  medium: ['easy', 'hard'],
  hard: ['medium', 'easy'],
};
const MINUTES = { easy: 15, medium: 25, hard: 40 };

const lastSeen = (q) => new Date(q.lastAttemptedAt || q.date).getTime();

// Higher score = needs revision more
function scoreQuestion(q, now = Date.now()) {
  const days = Math.max(0, (now - lastSeen(q)) / DAY);
  const age = (Math.min(days, 60) / 60) * 50;
  const failed = q.lastResult === 'unsolved' ? 30 : 0;
  const rare = 20 / (1 + (q.attemptCount || 0));
  return age + failed + rare;
}

function pickQuestions(questions, count, { now = Date.now(), random = Math.random } = {}) {
  const plan = PLANS[count];
  const used = new Set();
  const picked = new Array(plan.length).fill(null);
  const fresh = questions.filter((q) => now - lastSeen(q) >= 3 * DAY);

  // Random choice among the 3 best unused questions of one difficulty
  const take = (pool, difficulty) => {
    const top = pool
      .filter((q) => q.difficulty === difficulty && !used.has(String(q._id)))
      .sort((a, b) => scoreQuestion(b, now) - scoreQuestion(a, now))
      .slice(0, 3);
    if (!top.length) return null;
    const choice = top[Math.floor(random() * top.length)];
    used.add(String(choice._id));
    return choice;
  };

  // Fresh questions first, then recently attempted ones only if still short.
  // Exact difficulties are filled before any borrowing.
  for (const pool of [fresh, questions]) {
    plan.forEach((difficulty, i) => {
      picked[i] = picked[i] || take(pool, difficulty);
    });
    plan.forEach((difficulty, i) => {
      for (const other of FALLBACK[difficulty]) picked[i] = picked[i] || take(pool, other);
    });
  }
  return picked.filter(Boolean);
}

const durationFor = (questions) => questions.reduce((sum, q) => sum + MINUTES[q.difficulty], 0);

module.exports = { pickQuestions, scoreQuestion, durationFor };