import mongoose from "mongoose"

const chatSchema = new mongoose.Schema(
  {
    sessionId: { type: mongoose.Schema.Types.ObjectId, ref: "ChatSession", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    role: { type: String, enum: ["user", "assistant", "admin"], required: true },
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "Admin", default: null },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

const Chat = mongoose.model('Chat', chatSchema);
export default Chat;