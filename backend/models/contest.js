const mongoose = require('mongoose');
const { Schema } = mongoose;

// Name, URL and difficulty are copied, so history survives if a question is deleted.
const contestQuestionSchema = new Schema(
  {
    question: { type: Schema.Types.ObjectId, ref: 'QuestionBank', required: true },
    problemName: { type: String, required: true },
    url: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
    result: { type: String, enum: ['pending', 'solved', 'unsolved'], default: 'pending' },
  },
  { _id: false }
);

const contestSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    mode: { type: String, enum: ['manual', 'smart'], required: true },
    questions: [contestQuestionSchema],
    status: { type: String, enum: ['active', 'completed'], default: 'active' },
    durationMinutes: { type: Number, required: true },
    startedAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    finishedAt: Date,
  },
  { timestamps: true }
);

contestSchema.index({ user: 1, createdAt: -1 });
// The database itself allows only one active contest per user
contestSchema.index({ user: 1 }, { unique: true, partialFilterExpression: { status: 'active' } });

module.exports = mongoose.model('Contest', contestSchema);