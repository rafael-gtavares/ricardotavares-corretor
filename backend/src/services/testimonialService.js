import { Testimonial } from "../model/Testimonial.js";
import { AppError } from "../helpers/AppError.js";

export function listPublishedTestimonials() {
  return Testimonial.find({ published: true }).select("author text rating").sort({ order: 1, createdAt: -1 }).limit(12).lean();
}

export function listAllTestimonials() {
  return Testimonial.find().select("-seedKey -__v").sort({ order: 1, createdAt: -1 }).lean();
}

export async function createTestimonial(data) {
  return (await Testimonial.create(data)).toObject();
}

export async function updateTestimonial(id, data) {
  const doc = await Testimonial.findById(id);
  if (!doc) throw AppError.notFound("Depoimento não encontrado.");
  doc.set(data);
  await doc.save();
  return doc.toObject();
}

export async function deleteTestimonial(id) {
  const doc = await Testimonial.findByIdAndDelete(id).lean();
  if (!doc) throw AppError.notFound("Depoimento não encontrado.");
  return { _id: doc._id };
}
