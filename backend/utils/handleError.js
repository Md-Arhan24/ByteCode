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

module.exports = handleError;