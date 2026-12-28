const mongoose = require('mongoose');
const Contest = require('../models/contest');
const QuestionBank = require('../models/questionBank');
const handleError = require('../utils/handleError'); // adjust to your helper
const { pickQuestions, durationFor } = require('../utils/contestPicker');

const FIELDS = 'problemName url difficulty date lastAttemptedAt lastResult attemptCount';
const send = (res, status, contest) => res.status(status).json({ contest, serverTime: new Date() });
const fail = (res, status, message) => res.status(status).json({ message });

// Closes a contest once and records the results on the questions
async function finalize(contest) {
  const finishedAt = new Date(Math.min(Date.now(), contest.endsAt.getTime()));
  const closed = await Contest.findOneAndUpdate(
    { _id: contest._id, status: 'active' },
    { $set: { status: 'completed', finishedAt } },
    { returnDocument : 'after' },
  );
  if (!closed) return Contest.findById(contest._id); // another request closed it

  closed.questions.forEach((q) => {
    if (q.result === 'pending') q.result = 'unsolved';
  });
  await closed.save();

  await QuestionBank.bulkWrite(
    closed.questions.map((q) => ({
      updateOne: {
        filter: { _id: q.question, user: closed.user },
        update: { $inc: { attemptCount: 1 }, $set: { lastAttemptedAt: finishedAt, lastResult: q.result } },
      },
    })),
    { timestamps: false } // "Last Updated" should only change when the user edits
  );
  return closed;
}

const closeIfExpired = (contest) =>
  contest.status === 'active' && contest.endsAt <= new Date() ? finalize(contest) : contest;

// POST /contests/create  { mode: 'manual', questionIds: [] }  or  { mode: 'smart', count: 4 }
const createContest = async (req, res) => {
  try {
    const { mode, questionIds, count } = req.body;
    const user = req.user.id;

    const active = await Contest.findOne({ user, status: 'active' });
    if (active && (await closeIfExpired(active)).status === 'active') {
      return res.status(409).json({ message: 'Finish your active contest first', contestId: active._id });
    }

    let questions;
    if (mode === 'manual') {
      const ids = Array.isArray(questionIds) ? [...new Set(questionIds.map(String))] : [];
      if (ids.length < 2 || ids.length > 4 || !ids.every((id) => mongoose.isValidObjectId(id))) {
        return fail(res, 400, 'Select 2 to 4 different questions');
      }
      questions = await QuestionBank.find({ _id: { $in: ids }, user }).select(FIELDS).lean();
      if (questions.length !== ids.length) return fail(res, 404, 'Some questions were not found');
    } else if (mode === 'smart') {
      const size = Number(count);
      if (![2, 3, 4].includes(size)) return fail(res, 400, 'count must be 2, 3 or 4');
      const all = await QuestionBank.find({ user }).select(FIELDS).lean();
      if (all.length < size) return fail(res, 400, `You need at least ${size} saved questions`);
      questions = pickQuestions(all, size);
    } else {
      return fail(res, 400, "mode must be 'manual' or 'smart'");
    }

    const durationMinutes = durationFor(questions);
    const startedAt = new Date();
    const contest = await Contest.create({
      user,
      mode,
      durationMinutes,
      startedAt,
      endsAt: new Date(startedAt.getTime() + durationMinutes * 60000),
      questions: questions.map((q) => ({
        question: q._id,
        problemName: q.problemName,
        url: q.url,
        difficulty: q.difficulty,
      })),
    });
    send(res, 201, contest);
  } catch (err) {
    if (err.code === 11000) return fail(res, 409, 'Finish your active contest first');
    handleError(res, err);
  }
};

// GET /contests?id=...  (one)   or  GET /contests?page=1&limit=10  (history)
const getContests = async (req, res) => {
  try {
    const { id } = req.query;
    const user = req.user.id;

    if (id) {
      if (!mongoose.isValidObjectId(id)) return fail(res, 400, 'Invalid contest id');
      const contest = await Contest.findOne({ _id: id, user });
      if (!contest) return fail(res, 404, 'Contest not found');
      return send(res, 200, await closeIfExpired(contest));
    }

    const active = await Contest.findOne({ user, status: 'active' });
    if (active) await closeIfExpired(active);

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
    const [contests, total] = await Promise.all([
      Contest.find({ user }).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
      Contest.countDocuments({ user }),
    ]);
    res.json({ contests, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) {
    handleError(res, err);
  }
};

// POST /contests/submit  { id, questionId, result: 'solved' | 'unsolved' }
const submitResult = async (req, res) => {
  try {
    const { id, questionId, result } = req.body;
    if (![id, questionId].every((v) => v && mongoose.isValidObjectId(v))) {
      return fail(res, 400, 'Valid id and questionId are required');
    }
    if (!['solved', 'unsolved'].includes(result)) return fail(res, 400, "result must be 'solved' or 'unsolved'");

    const updated = await Contest.findOneAndUpdate(
      {
        _id: id,
        user: req.user.id,
        status: 'active',
        endsAt: { $gt: new Date() },
        'questions.question': questionId,
      },
      { $set: { 'questions.$.result': result } },
      { returnDocument : 'after' }
    );
    if (updated) return send(res, 200, updated);

    // Work out why nothing matched
    const contest = await Contest.findOne({ _id: id, user: req.user.id });
    if (!contest) return fail(res, 404, 'Contest not found');
    if ((await closeIfExpired(contest)).status !== 'active') return fail(res, 409, 'This contest has ended');
    return fail(res, 404, 'Question is not part of this contest');
  } catch (err) {
    handleError(res, err);
  }
};

// POST /contests/finish  { id }
const finishContest = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id || !mongoose.isValidObjectId(id)) return fail(res, 400, 'Valid contest id is required');
    const contest = await Contest.findOne({ _id: id, user: req.user.id });
    if (!contest) return fail(res, 404, 'Contest not found');
    send(res, 200, contest.status === 'active' ? await finalize(contest) : contest);
  } catch (err) {
    handleError(res, err);
  }
};

module.exports = { createContest, getContests, submitResult, finishContest };