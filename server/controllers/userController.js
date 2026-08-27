const User = require("../models/User");

// @route GET /api/users/search?name=xyz
exports.searchUsers = async (req, res) => {
  try {
    const { name } = req.query;
    if (!name) return res.json([]);

    const users = await User.find({
      name: { $regex: name, $options: "i" },
      _id: { $ne: req.user._id }, // exclude self
    }).select("name email profilePic status isOnline");

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("name email profilePic status isOnline");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};