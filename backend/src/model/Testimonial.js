import mongoose from "mongoose";

const testimonialSchema = new mongoose.Schema(
  {
    author: { type: String, required: true, trim: true, maxlength: 80 },
    text: { type: String, required: true, trim: true, maxlength: 600 },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    published: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    isDemo: { type: Boolean, default: false },
    seedKey: { type: String },
  },
  { timestamps: true }
);

testimonialSchema.index({ published: 1, order: 1 });
testimonialSchema.index({ seedKey: 1 }, { unique: true, partialFilterExpression: { seedKey: { $type: "string" } } });

export const Testimonial = mongoose.model("Testimonial", testimonialSchema);
