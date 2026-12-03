import mongoose from "mongoose";
import { PURPOSE_VALUES, STATUS_VALUES, STATUSES } from "../constants/propertyEnums.js";

const { Schema } = mongoose;

const nonNegative = { type: Number, min: [0, "O valor não pode ser negativo."] };
const nonNegativeInt = {
  type: Number,
  min: [0, "O valor não pode ser negativo."],
  validate: { validator: (v) => v == null || Number.isInteger(v), message: "Informe um número inteiro." },
};

const imageSchema = new Schema(
  {
    url: { type: String, required: true },
    thumbUrl: { type: String, required: true },
    // Chaves usadas pelo provider para remover os arquivos.
    storageKey: { type: String, required: true },
    thumbStorageKey: { type: String, required: true },
    provider: { type: String, required: true },
    width: Number,
    height: Number,
    order: { type: Number, default: 0 },
    isCover: { type: Boolean, default: false },
  },
  { _id: true }
);

const addressSchema = new Schema(
  {
    zipCode: { type: String, trim: true },
    street: { type: String, trim: true },
    number: { type: String, trim: true },
    complement: { type: String, trim: true },
    neighborhood: { type: String, required: [true, "Bairro é obrigatório."], trim: true },
    city: { type: String, required: [true, "Cidade é obrigatória."], trim: true },
    state: { type: String, required: [true, "Estado é obrigatório."], trim: true, uppercase: true, maxlength: 2 },
    fullAddress: { type: String, trim: true },
    // Quando false, rua e número não são exibidos no site público.
    showExactAddress: { type: Boolean, default: false },
  },
  { _id: false }
);

const propertySchema = new Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    title: { type: String, required: [true, "Título é obrigatório."], trim: true, maxlength: 140 },
    description: { type: String, required: [true, "Descrição é obrigatória."], trim: true, maxlength: 8000 },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: [true, "Categoria é obrigatória."] },
    purpose: { type: String, enum: PURPOSE_VALUES, required: [true, "Finalidade é obrigatória."] },
    price: { ...nonNegative, required: [true, "Preço é obrigatório."] },
    status: { type: String, enum: STATUS_VALUES, default: STATUSES.DISPONIVEL },
    featured: { type: Boolean, default: false },
    address: { type: addressSchema, required: true },
    features: {
      totalArea: nonNegative,
      builtArea: nonNegative,
      bedrooms: nonNegativeInt,
      suites: nonNegativeInt,
      bathrooms: nonNegativeInt,
      parkingSpaces: nonNegativeInt,
    },
    details: {
      landArea: nonNegative,
      privateArea: nonNegative,
      condoArea: nonNegative,
      condoFee: nonNegative,
      iptu: nonNegative,
      floors: nonNegativeInt,
      floor: { type: Number },
      furnished: { type: Boolean },
      acceptsFinancing: { type: Boolean },
    },
    // Área principal exibida nos cards e usada no filtro de metragem.
    // Calculada: área privativa > área construída > área total.
    mainArea: { type: Number },
    amenities: { type: [{ type: String, trim: true, maxlength: 80 }], default: [] },
    additionalInfo: { type: String, trim: true, maxlength: 2000 },
    images: { type: [imageSchema], default: [] },
    createdBy: { type: Schema.Types.ObjectId, ref: "User" },
    updatedBy: { type: Schema.Types.ObjectId, ref: "User" },
    // Dados de demonstração criados pelo seed (removíveis com seed:clean-demo).
    isDemo: { type: Boolean, default: false },
    seedKey: { type: String },
  },
  { timestamps: true }
);

propertySchema.pre("validate", function deriveFields() {
  this.mainArea = this.details?.privateArea || this.features?.builtArea || this.features?.totalArea || undefined;

  const a = this.address;
  if (!a) return;
  const streetLine = [a.street, a.number].filter(Boolean).join(", ");
  const parts = [streetLine, a.complement, a.neighborhood, [a.city, a.state].filter(Boolean).join(" - ")].filter(Boolean);
  a.fullAddress = parts.join(", ") + (a.zipCode ? ` — CEP ${a.zipCode}` : "");
});

// Índices das consultas de busca pública, dashboard e listagem admin.
propertySchema.index({ status: 1, purpose: 1, category: 1, price: 1 });
propertySchema.index({ status: 1, createdAt: -1 });
propertySchema.index({ "address.city": 1, "address.neighborhood": 1 });
propertySchema.index({ featured: 1, status: 1 });
propertySchema.index({ updatedAt: -1 });
propertySchema.index({ status: 1, mainArea: 1 });
propertySchema.index({ seedKey: 1 }, { unique: true, partialFilterExpression: { seedKey: { $type: "string" } } });

export const Property = mongoose.model("Property", propertySchema);
