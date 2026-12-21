const mongoose = require("mongoose");
const QuestionBank = require("../models/questionBank.js"); // adjust path
const multer = require("multer");
const { storage } = require("../cloudConfig.js");
const { cloudinary } = require("../cloudConfig.js");

const MAX_IMAGES = 5;

const upload = multer({
  storage: multer.memoryStorage(), // file stays in RAM until we choose to upload it
  limits: { fileSize: 2 * 1024 * 1024, files: MAX_IMAGES },
  fileFilter: (req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) return cb(null, true);
    cb(new Error('Only jpg, png or webp images are allowed'));
  },
});

const parseForm = (req, res, next) => {
  upload.array('images', MAX_IMAGES)(req, res, (err) => {
    if (!err) return next();
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be under 2 MB'
      : err.code === 'LIMIT_UNEXPECTED_FILE' ? `Maximum ${MAX_IMAGES} images`
      : err.message;
    res.status(400).json({ message });
  });
};

const TEXT_FIELDS = [
  'problemName', 'url', 'difficulty', 'algorithm', 'notes',
  'timeComplexity', 'spaceComplexity', 'code', 'language', 'date',
]; // note: no `images` here, they come from files only

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });

// multipart gives a string for one value and an array for repeated values
const toArray = (v) => (v === undefined ? undefined : [].concat(v));

const uploadOne = (file, userId) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: `codeByte/${userId}`,
        resource_type: 'image',
        allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
      },
      (err, result) =>
        err ? reject(err) : resolve({ url: result.secure_url, publicId: result.public_id })
    );
    stream.end(file.buffer);
  });

// Uploads all files. If any fails, the ones that succeeded are deleted again.
const uploadAll = async (files, userId) => {
  const results = await Promise.allSettled(files.map((f) => uploadOne(f, userId)));
  const ok = results.filter((r) => r.status === 'fulfilled').map((r) => r.value);
  if (ok.length !== results.length) {
    await destroyImages(ok.map((i) => i.publicId));
    throw new Error('Image upload failed');
  }
  return ok;
};

const destroyImages = async (publicIds) => {
  const results = await Promise.allSettled(
    publicIds.map((id) => cloudinary.uploader.destroy(id))
  );
  results.forEach((r, i) => {
    if (r.status === 'rejected') console.error('Cloudinary delete failed:', publicIds[i], r.reason);
  });
};

//add images of that particular user
const cleanImages = (images, userId) => {
  if (!Array.isArray(images)) throw new Error("images must be an array");
  const prefix = `codeByte/${userId}/`;
  const seen = new Set();
  return images.map((img) => {
    if (
      !img ||
      typeof img.url !== "string" ||
      typeof img.publicId !== "string"
    ) {
      throw new Error("Invalid image data");
    }
    if (!img.publicId.startsWith(prefix) || seen.has(img.publicId)) {
      throw new Error("Invalid image");
    }
    seen.add(img.publicId);
    return { url: img.url, publicId: img.publicId };
  });
};

// Only these fields can be set by the client (prevents mass-assignment,
// e.g. a user sending { user: "someone else's id" })


const pick = (obj, keys) =>
  keys.reduce((acc, k) => {
    if (obj[k] !== undefined) acc[k] = obj[k];
    return acc;
  }, {});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// One place to turn errors into clean responses
const handleError = (res, err) => {
  if (err.code === 11000) {
    return res.status(409).json({ message: "You already saved this problem" });
  }
  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: messages.join(", ") });
  }
  if (err.name === "CastError") {
    return res.status(400).json({ message: "Invalid data format" });
  }
  if (
    ["images must be an array", "Invalid image data", "Invalid image"].includes(
      err.message,
    )
  ) {
    return res.status(400).json({ message: err.message });
  }
  if (err.status === 400) return res.status(400).json({ message: err.message });
  console.error(err);
  return res
    .status(500)
    .json({ message: "Something went wrong on the server" });
};

// ---------- GET /questions ----------
// Query params (all optional):
//   id=<questionId>        -> returns ONE full problem (with code + notes)
//   tag=binary-search      -> filter by algorithm tag
//   difficulty=easy
//   search=knight          -> search by problem name
//   days=3                 -> only problems solved in the last N days
//   page=1&limit=20        -> pagination
const getQuestions = async (req, res) => {
  try {
    const { id, tag, difficulty, search, days } = req.query;

    // Single problem (full details)
    if (id) {
      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({ message: "Invalid question id" });
      }
      const question = await QuestionBank.findOne({
        _id: id,
        user: req.user.id,
      }).lean();
      if (!question)
        return res.status(404).json({ message: "Question not found" });
      return res.json({ question });
    }

    // List
    const filter = { user: req.user.id };

    if (tag) filter.algorithm = String(tag).toLowerCase();
    if (difficulty) filter.difficulty = String(difficulty).toLowerCase();
    if (search)
      filter.problemName = {
        $regex: escapeRegex(String(search).trim()),
        $options: "i",
      };

    const d = parseInt(days, 10);
    if (d > 0)
      filter.date = { $gte: new Date(Date.now() - d * 24 * 60 * 60 * 1000) };

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 20, 1),
      100,
    );

    const [questions, total] = await Promise.all([
      QuestionBank.find(filter)
        .select("-code -notes") // keep lists light; full data comes from ?id=
        .sort({ date: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      QuestionBank.countDocuments(filter),
    ]);

    res.json({
      questions,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (err) {
    handleError(res, err);
  }
};

// ---------- POST /questions/add ----------
// const addQuestion = async (req, res) => {
//   try {
//     const data = pick(req.body, ADD_FIELDS);

//     // `user` always comes from the cookie, never from the request body
//     const question = await QuestionBank.create({ ...data, user: req.user.id });

//     res.status(201).json({ message: 'Problem added', question });
//   } catch (err) {
//     handleError(res, err);
//   }
// };
const addQuestion = async (req, res) => {
  let uploaded = [];
  try {
    const data = pick(req.body, TEXT_FIELDS);
    data.algorithm = toArray(data.algorithm);

    // 1) Validate everything except images BEFORE touching Cloudinary
    const doc = new QuestionBank({ ...data, user: req.user.id });
    await doc.validate();

    // 2) Upload images
    uploaded = await uploadAll(req.files || [], req.user.id);

    // 3) Save problem with the image paths
    doc.images = uploaded;
    await doc.save();

    res.status(201).json({ message: 'Problem added', question: doc });
  } catch (err) {
    // Rollback: the problem wasn't saved, so remove the images just uploaded
    if (uploaded.length) await destroyImages(uploaded.map((i) => i.publicId));
    handleError(res, err);
  }
};

// ---------- POST /questions/update ----------
// body: { id: "<questionId>", ...fieldsToChange }
// const updateQuestion = async (req, res) => {
//   try {
//     const { id } = req.body;
//     if (!id || !mongoose.isValidObjectId(id)) {
//       return res.status(400).json({ message: 'Valid question id is required' });
//     }

//     const updates = pick(req.body, UPDATE_FIELDS);
//     if (Object.keys(updates).length === 0) {
//       return res.status(400).json({ message: 'Nothing to update' });
//     }

//     // Ownership check is part of the query: other users' problems are never found
//     const question = await QuestionBank.findOne({ _id: id, user: req.user.id });
//     if (!question) return res.status(404).json({ message: 'Question not found' });

//     // Using doc.save() (not findOneAndUpdate) so validators and the
//     // URL-normalizing pre('validate') hook from the schema run correctly
//     question.set(updates);
//     await question.save();

//     res.json({ message: 'Problem updated', question });
//   } catch (err) {
//     handleError(res, err);
//   }
// };
const updateQuestion = async (req, res) => {
  let uploaded = [];
  try {
    const { id } = req.body;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: 'Valid question id is required' });
    }

    const updates = pick(req.body, TEXT_FIELDS);
    if (updates.algorithm !== undefined) updates.algorithm = toArray(updates.algorithm);

    const files = req.files || [];
    const removeIds = new Set(toArray(req.body.removeImages) || []);

    if (!Object.keys(updates).length && !files.length && !removeIds.size) {
      return res.status(400).json({ message: 'Nothing to update' });
    }

    // Ownership check is in the query
    const question = await QuestionBank.findOne({ _id: id, user: req.user.id});
    if (!question) return res.status(404).json({ message: 'Question not found' });

    // Only this problem's own images can be removed (a foreign publicId is simply ignored)
    const removed = question.images.filter((i) => removeIds.has(i.publicId));
    const kept = question.images.filter((i) => !removeIds.has(i.publicId));

    if (kept.length + files.length > MAX_IMAGES) {
      throw badRequest(`Maximum ${MAX_IMAGES} images per problem`);
    }

    question.set(updates);
    await question.validate(); // text fields valid? then upload

    uploaded = await uploadAll(files, req.user.id);
    question.images = [...kept, ...uploaded];
    await question.save();

    // Only after the DB save succeeded: delete the removed images
    await destroyImages(removed.map((i) => i.publicId));

    res.json({ message: 'Problem updated', question });
  } catch (err) {
    if (uploaded.length) await destroyImages(uploaded.map((i) => i.publicId));
    handleError(res, err);
  }
};

// ---------- POST /questions/delete ----------
// body: { id: "<questionId>" }
// const deleteQuestion = async (req, res) => {
//   try {
//     const { id } = req.body;
//     if (!id || !mongoose.isValidObjectId(id)) {
//       return res.status(400).json({ message: 'Valid question id is required' });
//     }

//     const question = await QuestionBank.findOneAndDelete({ _id: id, user: req.user.id });
//     if (!question) return res.status(404).json({ message: 'Question not found' });

//     // Optional: delete the Cloudinary images too, so storage doesn't pile up
//     // for (const img of question.images) {
//     //   await cloudinary.uploader.destroy(img.publicId).catch(() => {});
//     // }

//     res.json({ message: 'Problem deleted' });
//   } catch (err) {
//     handleError(res, err);
//   }
// };
const deleteQuestion = async (req, res) => {
  try {
    const { id } = req.body;
    if (!id || !mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Valid question id is required" });
    }

    const question = await QuestionBank.findOneAndDelete({
      _id: id,
      user: req.user.id,
    });
    if (!question)
      return res.status(404).json({ message: "Question not found" });

    await destroyImages(question.images.map((i) => i.publicId));

    res.json({ message: "Problem deleted" });
  } catch (err) {
    handleError(res, err);
  }
};

const addImage = async (req, res) => {
  if (!req.file) {
    return res
      .status(400)
      .json({ message: 'No image uploaded (field name must be "image")' });
  }
  // Send back only what your schema stores
  res.status(201).json({
    image: { url: req.file.path, publicId: req.file.filename },
  });
};

const uploadImage = (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? "Image must be under 2 MB"
          : err.message;
      return res.status(400).json({ message });
    }
    next();
  });
};

module.exports = {
  getQuestions,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  addImage,
  uploadImage,
  parseForm,
};
