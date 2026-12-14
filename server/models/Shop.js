const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 60 },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, trim: true, maxlength: 600, default: '' },
  createdAt: { type: Date, default: Date.now },
});

const shopSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 500, default: '' },
    address: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: true }, // [lng, lat]
    },
    tags: { type: [String], default: [] },
    brews: { type: [String], default: [] },
    priceLevel: { type: Number, min: 1, max: 3, default: 2 },
    hours: { type: String, default: '' },
    reviews: [reviewSchema],
    avgRating: { type: Number, default: 0 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

shopSchema.index({ location: '2dsphere' });
shopSchema.index({ name: 'text', city: 'text' });

shopSchema.methods.recalc = function () {
  this.reviewCount = this.reviews.length;
  const sum = this.reviews.reduce((t, r) => t + r.rating, 0);
  this.avgRating = this.reviewCount ? Math.round((sum / this.reviewCount) * 10) / 10 : 0;
};

module.exports = mongoose.model('Shop', shopSchema);
