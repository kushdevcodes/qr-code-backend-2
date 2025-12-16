export const PLANS = {
  free: {
    monthly: 0,
    annual: 0,
    durationDays: 365,
    maxQRCodes: 5,
    maxScans: 1000,
    scanReset: "monthly",
  },
  pro: {
    monthly: 300,
    annual: 3000,
    razorpayPlanId: {
      monthly: "plan_RmrKDNlGjlsk7w",
      annual: "plan_RmrLW4HfOQagew"
    },
    durationDays: { monthly: 30, annual: 365 },
    maxQRCodes: 50,
    maxScans: Infinity,
    scanReset: "none",
  },
  premium: {
    monthly: 600,
    annual: 6000,
    razorpayPlanId: {
      monthly: "plan_RmrMJANhdsoaH5",
      annual: "plan_RmrMqvPlD9YB5U"
    },
    durationDays: { monthly: 30, annual: 365 },
    maxQRCodes: 250,
    maxScans: Infinity,
    scanReset: "none",
  }
}