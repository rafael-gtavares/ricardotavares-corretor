import mongoose from "mongoose";
import { LEAD_SOURCE_VALUES, LEAD_STATUS_VALUES, LEAD_STATUSES } from "../constants/propertyEnums.js";

// Contato de interesse enviado pelo site. Dado pessoal (LGPD): só é
// acessível por rotas administrativas autenticadas.
const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, maxlength: 160 },
    phone: { type: String, trim: true, maxlength: 30 },
    message: { type: String, trim: true, maxlength: 2000 },
    property: { type: mongoose.Schema.Types.ObjectId, ref: "Property" },
    // Cópia do imóvel no momento do contato (mantida mesmo se o imóvel for excluído).
    propertyCode: { type: String },
    propertyTitle: { type: String },
    source: { type: String, enum: LEAD_SOURCE_VALUES, required: true },
    status: { type: String, enum: LEAD_STATUS_VALUES, default: LEAD_STATUSES.NOVO },
    consent: { type: Boolean, required: true },
    isDemo: { type: Boolean, default: false },
    seedKey: { type: String },
  },
  { timestamps: true }
);

leadSchema.index({ status: 1, createdAt: -1 });
leadSchema.index({ seedKey: 1 }, { unique: true, partialFilterExpression: { seedKey: { $type: "string" } } });

export const Lead = mongoose.model("Lead", leadSchema);
