const errorHandler = (err, req, res, next) => {
  const status = res.statusCode === 200 ? 500 : res.statusCode;

  if (err.code === 11000) {
    return res.status(400).json({ message: "Duplicate data not allowed" });
  }

  res.status(status).json({
    message: err.message || "Server error",
  });
};

module.exports = errorHandler;
