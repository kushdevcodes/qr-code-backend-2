import Subscription from "../models/Subscription.js";
import User from "../models/User.js";

export const getMySubscriptions = async (req, res) => {
  try {
    const userId = req.user.userId;

    const subs = await Subscription.find({ userId })
      .sort({ createdAt: -1 });

    return res.json({ subscriptions: subs });
  } catch (error) {
    console.log("Get My Subscriptions Error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

export const getAllSubscriptions = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      plan,
      search
    } = req.query;

    const filter = {};

    if (status) filter.status = status;
    if (plan) filter.plan = plan;

    // search by user name or email
    let userIds = [];
    if (search) {
      const users = await User.find({
        $or: [
          { name: new RegExp(search, "i") },
          { email: new RegExp(search, "i") }
        ]
      }).select("_id");

      userIds = users.map(u => u._id);
      filter.userId = { $in: userIds };
    }

    const subscriptions = await Subscription.find(filter)
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    const total = await Subscription.countDocuments(filter);

    res.json({
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      subscriptions
    });
  } catch (error) {
    console.log("Admin fetch subscriptions error:", error);
    return res.status(500).json({ message: "Server error" });
  }
};
