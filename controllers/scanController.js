import Scan from "../models/Scan.js";

export const getAllScansWithoutDummy = async (
  req,
  res
) => {
  try {
    const scans = await Scan.find({
      isDummy: { $ne: true },
    });

    res.status(200).json({
      success: true,
      total: scans.length,
    });
  } catch (err) {
    console.error(err);

    res.status(500).json({
      success: false,
      message: "Failed to fetch scans",
      error: err.message,
    });
  }
};