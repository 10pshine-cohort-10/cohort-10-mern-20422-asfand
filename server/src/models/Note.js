const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    content: {
      type: String,
      default: '',
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Note must belong to a user'],
    },
  },
  {
    timestamps: true,
  }
);

// index on user for fetching all notes of a specific user
noteSchema.index({ user: 1 });

const Note = mongoose.model('Note', noteSchema);

module.exports = Note;
