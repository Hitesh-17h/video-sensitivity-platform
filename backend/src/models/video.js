const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
  },
  filename: { 
    type: String, 
    required: true 
  },
  filepath: { 
    type: String, 
    required: true 
  },
  filesize: { 
    type: Number, 
    required: true 
  },
  duration: { 
    type: Number 
  },
  status: {
    type: String,
    enum: ['uploading', 'processing', 'safe', 'flagged', 'error'],
    default: 'processing'
  },
  processingProgress: { 
    type: Number, 
    default: 0 
  },
  sensitivityScore: { 
    type: Number 
  },
  uploadedBy: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User',
    required: true 
  }
}, { timestamps: true });

module.exports = mongoose.model('Video', videoSchema);