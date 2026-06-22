const mongoose = require('mongoose');

const VoiceChatSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userQuery: {
    type: String,
    required: true
  },
  botResponse: {
    type: String,
    required: true
  },
  language: {
    type: String,
    required: true,
    enum: ['en', 'hi', 'mr']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('VoiceChat', VoiceChatSchema);
