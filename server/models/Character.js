const mongoose = require('mongoose');

const statField = { type: Number, min: 0, max: 100, default: 50 };

const characterSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required.'], trim: true, maxlength: 80 },
    type: {
      type: String,
      enum: { values: ['game', 'animated'], message: 'Type must be game or animated.' },
      required: [true, 'Type is required.'],
    },
    source: { type: String, required: [true, 'Source is required.'], trim: true, maxlength: 120 },
    image: {
      type: String,
      trim: true,
      default: '',
      validate: {
        validator: (v) => !v || /^https?:\/\//i.test(v),
        message: 'Image must be a link starting with http:// or https://',
      },
    },
    description: {
      type: String,
      required: [true, 'Description is required.'],
      trim: true,
      maxlength: 1500,
    },
    abilities: { type: [String], default: [] },
    stats: {
      power: statField,
      magic: statField,
      speed: statField,
      resolve: statField,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Character', characterSchema);
