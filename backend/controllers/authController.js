const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const asyncHandler = require("../utils/asyncHandler");

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  const exists = await User.findOne({ email }).select("_id").lean();
  if (exists) return res.status(400).json({ message: "Email already exists" });

  const user = await User.create({ name, email, password, role });
  user.password = undefined;
  res.status(201).json({ user, token: generateToken(user) });
});

exports.login = asyncHandler(async (req, res) => {
  const user = await User.findOne({ email: req.body.email }).select("+password");
  if (!user || !(await user.matchPassword(req.body.password))) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  user.password = undefined;
  res.json({ user, token: generateToken(user) });
});

exports.me = asyncHandler(async (req, res) => {
  res.json(req.user);
});

exports.students = asyncHandler(async (req, res) => {
  const students = await User.find({ role: "student" })
    .select("name email")
    .lean();
  res.json(students);
});
