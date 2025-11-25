import Chat from "../models/Chat.js";
import Groq from "groq-sdk";
import User from "../models/User.js";
import jwt from "jsonwebtoken";
import ChatSession from "../models/ChatSession.js";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export const supportChat = async (req, res) => {
  try {
    let user = null;
    const authHeader = req.headers.authorization;

    console.log(authHeader);

    if (authHeader) {
      try {
        const token = authHeader.split(" ")[1];
        user = jwt.verify(token, process.env.JWT_SECRET);
      } catch (err) {
        console.log("Invalid token → General chat mode");
      }
    }

    // Mode selection
    if (user) {
      return handleSupportChat(req, res, user);
    }

    return handleGeneralChat(req, res);
  } catch (error) {
    console.error("Chat Error:", error);
    res.status(500).json({ error: "Server error" });
  }
};

const handleGeneralChat = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        {
          role: "system",
          content:
            "You are a general AI assistant. The user is NOT logged in. Do NOT mention account-related info or features that require login.",
        },
        {
          role: "user",
          content: message,
        },
      ],
    });

    const aiReply = completion.choices[0].message.content;

    return res.json({ reply: aiReply });
  } catch (err) {
    console.error("General Chat Error:", err);
    res.status(500).json({ error: "General chat failed" });
  }
};

const handleSupportChat = async (req, res, user) => {
  try {
    const { message, sessionId } = req.body;
    const userId = user.userId;

    if (!message) {
      return res.status(400).json({ error: "Message is required" });
    }

    let session = null;

    // If no session provided → create a new session
    if (!sessionId) {
      session = await ChatSession.create({
        userId,
        title: message.slice(0, 40)
      });
    } else {
      session = await ChatSession.findById(sessionId);
      if (!session) return res.status(404).json({ error: "Invalid session" });
    }

    const sessionIdToUse = session._id;

    // Save user message
    await Chat.create({
      sessionId: sessionIdToUse,
      userId,
      role: "user",
      message,
    });

    const userData = await User.findById(userId);

    const systemPrompt = `
You are a technical support assistant for a QR SaaS platform.
User:
- Name: ${userData?.firstName}
- Email: ${userData?.email}
`;

    const completion = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: message },
      ],
    });

    const aiReply = completion.choices[0].message.content;

    await Chat.create({
      sessionId: sessionIdToUse,
      userId,
      role: "assistant",
      message: aiReply,
    });

    res.json({
      reply: aiReply,
      sessionId: sessionIdToUse
    });

  } catch (err) {
    console.error("Support Chat Error:", err);
    res.status(500).json({ error: "Support chat failed" });
  }
};

export const getChatHistory = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const userId = req.user.userId;

    const messages = await Chat.find({ sessionId, userId }).sort({ createdAt: 1 });

    res.json({ messages });
  } catch (err) {
    res.status(500).json({ error: "Failed to load chat history" });
  }
};

export const getAllChats = async (req, res) => {
  try {
    // Fetch chats grouped by user
    const chatGroups = await Chat.aggregate([
      {
        $group: {
          _id: "$userId",
          messages: {
            $push: {
              role: "$role",
              message: "$message",
              createdAt: "$createdAt"
            }
          },
          lastMessageAt: { $max: "$createdAt" }
        }
      },
      { $sort: { lastMessageAt: -1 } }
    ]);

    // Populate user details manually
    const populated = await Promise.all(
      chatGroups.map(async (group) => {
        const user = await User.findById(group._id).select("firstName lastName email");
        return {
          userId: user,
          messages: group.messages.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        };
      })
    );

    res.json({ chats: populated });
  } catch (err) {
    console.log("Admin fetch error:", err);
    res.status(500).json({ error: "Failed to fetch admin chats" });
  }
};

export const adminReply = async (req, res) => {
  try {
    const { sessionId, userId, message } = req.body;
    const adminId = req.user.userId;

    if (!sessionId || !userId || !message) {
      return res.status(400).json({ error: "Missing data" });
    }

    await Chat.create({
      sessionId,
      userId,
      role: "admin",
      adminId,
      message
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: "Admin reply failed" });
  }
};

export const getUserSessions = async (req, res) => {
  try {
    const userId = req.user.userId;

    const sessions = await ChatSession.find({ userId }).sort({ updatedAt: -1 });

    res.json({ sessions });
  } catch (err) {
    res.status(500).json({ error: "Failed to load sessions" });
  }
};

export const getAllSessions = async (req, res) => {
  try {
    const sessions = await ChatSession.find({})
      .populate("userId", "firstName lastName email")
      .sort({ updatedAt: -1 });

    res.json({ sessions });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch sessions" });
  }
};
