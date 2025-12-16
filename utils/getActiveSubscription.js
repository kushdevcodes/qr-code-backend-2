import Subscription from "../models/Subscription.js";

export const getActiveSubscription = async (userId) => {
  return await Subscription.findOne({
    userId,
    status: "active",
  }).sort({ createdAt: -1 });
};
