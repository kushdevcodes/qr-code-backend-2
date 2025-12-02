import Contact from "../models/Contact.js";

export const createMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;

    const msg = await Contact.create({
      name,
      email,
      message
    });

    res.status(201).json({ success: true, msg });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
};

export const getMessages = async (req, res) => {
  const msgs = await Contact.find().sort({ createdAt: -1 });
  res.json(msgs);
};

export const markResolved = async (req, res) => {
  const msg = await Contact.findByIdAndUpdate(
    req.params.id,
    { status: "resolved" },
    { new: true }
  );
  res.json(msg);
};