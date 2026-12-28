const mongoose = require("mongoose");
const { Schema } = mongoose;

const ALGORITHMS = [
  "array",
  "string",
  "hashing",
  "two-pointers",
  "sliding-window",
  "binary-search",
  "recursion",
  "backtracking",
  "dynamic-programming",
  "greedy",
  "graph",
  "bfs",
  "dfs",
  "tree",
  "heap",
  "stack",
  "queue",
  "linked-list",
  "sorting",
  "bit-manipulation",
  "math",
  "other",
];

const DIFFICULTIES = ["easy", "medium", "hard"];
const LANGUAGES = [
  "cpp",
  "java",
  "python",
  "javascript",
  "c",
  "go",
  "rust",
  "other",
];

const MAX_CODE_SIZE = 50 * 1024; // ~50 KB

const questionBankSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    problemName: {
      type: String,
      required: [true, "Problem name is required"],
      trim: true,
      maxlength: 200,
    },

    url: {
      type: String,
      required: [true, "URL is required"],
      trim: true,
      match: [/^https?:\/\/.+/, "Enter a valid URL"],
    },

    difficulty: {
      type: String,
      enum: DIFFICULTIES,
      lowercase: true,
      required: true,
    },

    // Tags: one problem can belong to many categories
    algorithm: {
      type: [{ type: String, enum: ALGORITHMS }],
      validate: {
        validator: (arr) => arr.length > 0,
        message: "Select at least one algorithm",
      },
    },

    // Notes / logic used
    notes: {
      type: String,
      trim: true,
      maxlength: [10000, "Notes are too long"],
    },

    timeComplexity: { type: String, trim: true, maxlength: 50 },
    spaceComplexity: { type: String, trim: true, maxlength: 50 },

    // Code of the solution (size limited at schema level)
    code: {
      type: String,
      maxlength: [MAX_CODE_SIZE, "Code must be under 50 KB"],
    },
    language: {
      type: String,
      enum: LANGUAGES,
      lowercase: true,
    },

    // Cloudinary images: store URL + publicId (publicId is needed to delete later)
    images: {
      type: [
        {
          _id: false,
          url: { type: String, required: true },
          publicId: { type: String, required: true },
        },
      ],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: "Maximum 5 images per problem",
      },
    },
    attemptCount: { type: Number, default: 0 },
    lastAttemptedAt: Date,
    lastResult: { type: String, enum: ["solved", "unsolved"] },
    // Date you solved it
    date: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

// Normalize URL + remove duplicate tags, so the same data is never saved twice
questionBankSchema.pre("validate", function () {
  if (this.url) {
    try {
      const u = new URL(this.url);
      this.url = (u.origin + u.pathname).replace(/\/+$/, "");
    } catch (e) {
      // invalid URL: the `match` validator will report it
    }
  }
  if (this.algorithm) {
    this.algorithm = [...new Set(this.algorithm)];
  }
});

// Same user can't save the same problem twice (different users can)
questionBankSchema.index({ user: 1, url: 1 }, { unique: true });

// Fast queries for your 3 views
questionBankSchema.index({ user: 1, date: -1 }); // recently solved
questionBankSchema.index({ user: 1, algorithm: 1 }); // category filter

const QuestionBank = mongoose.model("QuestionBank", questionBankSchema);

module.exports = QuestionBank;
module.exports.ALGORITHMS = ALGORITHMS;
module.exports.DIFFICULTIES = DIFFICULTIES;
module.exports.LANGUAGES = LANGUAGES;
