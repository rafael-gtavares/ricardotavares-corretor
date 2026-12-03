import mongoose from "mongoose";
import { FIELD_PROFILE_VALUES } from "../constants/categoryRules.js";

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 60 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Define quais campos específicos a categoria aceita (constants/categoryRules.js).
    fieldProfile: { type: String, enum: FIELD_PROFILE_VALUES, required: true },
    active: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true }
);

categorySchema.index({ active: 1, order: 1 });

export const Category = mongoose.model("Category", categorySchema);
