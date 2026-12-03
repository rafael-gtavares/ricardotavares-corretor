import { describe, expect, it, vi } from "vitest";
import { checkSeedAllowed } from "../scripts/seed/guards.js";
import { runSeed } from "../scripts/seed/runSeed.js";
import { provisionAdmin } from "../scripts/seed/provisionAdmin.js";
import { buildDemoProperties } from "../scripts/seed/data/properties.js";
import { propertyBodySchema } from "../src/validators/propertySchemas.js";
import { validateCategoryFields } from "../src/constants/categoryRules.js";
import { DEFAULT_CATEGORIES } from "../src/constants/defaultCategories.js";
import { Category } from "../src/model/Category.js";
import { Property } from "../src/model/Property.js";
import { Lead } from "../src/model/Lead.js";
import { Testimonial } from "../src/model/Testimonial.js";
import { User } from "../src/model/User.js";

describe("guardas do seed", () => {
  it("nunca roda em produção, nem com --force", () => {
    expect(checkSeedAllowed({ nodeEnv: "production", dbName: "rt-dev", force: true }).allowed).toBe(false);
  });
  it("exige banco com nome de desenvolvimento, salvo --force", () => {
    expect(checkSeedAllowed({ nodeEnv: "development", dbName: "rt-imoveis" }).allowed).toBe(false);
    expect(checkSeedAllowed({ nodeEnv: "development", dbName: "rt-imoveis", force: true }).allowed).toBe(true);
    expect(checkSeedAllowed({ nodeEnv: "development", dbName: "rt-imoveis-dev" }).allowed).toBe(true);
    expect(checkSeedAllowed({ nodeEnv: "development", dbName: "" }).allowed).toBe(false);
  });
});

describe("dados de demonstração", () => {
  const now = new Date("2026-12-01T12:00:00Z");
  const defs = buildDemoProperties(now);
  const profiles = Object.fromEntries(DEFAULT_CATEGORIES.map((c) => [c.slug, c.fieldProfile]));

  it("são determinísticos", () => {
    expect(buildDemoProperties(now)).toEqual(defs);
  });

  it("cobrem todas as categorias, finalidades, status e destaques", () => {
    expect(defs.length).toBeGreaterThanOrEqual(40);
    expect(new Set(defs.map((d) => d.categorySlug))).toEqual(new Set(DEFAULT_CATEGORIES.map((c) => c.slug)));
    expect(new Set(defs.map((d) => d.data.purpose))).toEqual(new Set(["venda", "aluguel"]));
    expect(new Set(defs.map((d) => d.data.status))).toEqual(new Set(["disponivel", "reservado", "vendido", "alugado"]));
    expect(defs.filter((d) => d.data.featured).length).toBeGreaterThanOrEqual(6);
    expect(new Set(defs.map((d) => d.seedKey)).size).toBe(defs.length);
  });

  it("status coerentes com a finalidade", () => {
    for (const d of defs) {
      if (d.data.status === "vendido") expect(d.data.purpose).toBe("venda");
      if (d.data.status === "alugado") expect(d.data.purpose).toBe("aluguel");
    }
  });

  it("passam na validação da API e nas regras da categoria", () => {
    for (const d of defs) {
      const parsed = propertyBodySchema.parse({ ...d.data, category: "64b7f0c2a1b2c3d4e5f60718" });
      expect(validateCategoryFields(profiles[d.categorySlug], parsed)).toEqual([]);
    }
  });

  it("datas de cadastro espalhadas pelos últimos 12 meses", () => {
    const months = new Set(defs.map((d) => d.createdAt.toISOString().slice(0, 7)));
    expect(months.size).toBeGreaterThanOrEqual(10);
    expect(defs.every((d) => d.createdAt <= now)).toBe(true);
  });
});

describe("execução do seed", () => {
  it("é idempotente e preserva edições e dados reais", async () => {
    const real = await Category.create({ slug: "flat", name: "Flat", fieldProfile: "apartamento" });
    const first = await runSeed({ propertyLimit: 10, withImages: true });
    expect(first.properties.created).toBe(10);
    expect(first.categoriesCreated).toBe(DEFAULT_CATEGORIES.length);

    const counts = async () => ({
      categories: await Category.countDocuments(),
      properties: await Property.countDocuments(),
      leads: await Lead.countDocuments(),
      testimonials: await Testimonial.countDocuments(),
    });
    const before = await counts();
    expect(before.properties).toBe(10);
    expect(before.testimonials).toBe(6);
    expect(before.leads).toBeGreaterThan(0);

    const withPhotos = await Property.findOne({ seedKey: "demo-property-01" }).lean();
    expect(withPhotos.images.length).toBeGreaterThan(0);
    expect(withPhotos.images.filter((i) => i.isCover)).toHaveLength(1);
    expect(withPhotos.isDemo).toBe(true);

    // Edição feita pelo "admin" não pode ser sobrescrita.
    await Property.updateOne({ seedKey: "demo-property-01" }, { $set: { title: "Título editado pelo corretor" } });
    await Category.updateOne({ slug: "casa" }, { $set: { name: "Casas" } });

    const second = await runSeed({ propertyLimit: 10, withImages: true });
    expect(second.properties).toMatchObject({ created: 0, skipped: 10 });
    expect(second.leadsCreated).toBe(0);
    expect(second.testimonialsCreated).toBe(0);
    expect(await counts()).toEqual(before);
    expect((await Property.findOne({ seedKey: "demo-property-01" })).title).toBe("Título editado pelo corretor");
    expect((await Category.findOne({ slug: "casa" })).name).toBe("Casas");
    expect(await Category.exists({ _id: real._id })).toBeTruthy();
  });

  it("repara imóveis do seed que ficaram sem fotos", async () => {
    await runSeed({ propertyLimit: 2, withImages: false });
    expect((await Property.findOne({ seedKey: "demo-property-01" })).images).toHaveLength(0);
    const result = await runSeed({ propertyLimit: 2, withImages: true });
    expect(result.properties.imagesRepaired).toBe(2);
    expect((await Property.findOne({ seedKey: "demo-property-01" })).images.length).toBeGreaterThan(0);
  });
});

describe("provisionamento do administrador", () => {
  function fakeAuth(user) {
    return {
      getUserByEmail: vi.fn(async () => {
        if (!user) throw Object.assign(new Error("not found"), { code: "auth/user-not-found" });
        return user;
      }),
      setCustomUserClaims: vi.fn(async () => {}),
    };
  }

  it("concede o papel admin a usuário existente e cria o perfil sem senha", async () => {
    const auth = fakeAuth({ uid: "u1", email: "corretor@exemplo.com", customClaims: {} });
    const result = await provisionAdmin(auth, "corretor@exemplo.com");
    expect(result.status).toBe("granted");
    expect(auth.setCustomUserClaims).toHaveBeenCalledWith("u1", { role: "admin" });
    const user = await User.findOne({ firebaseUid: "u1" }).lean();
    expect(user.role).toBe("admin");
    expect(user).not.toHaveProperty("password");
  });

  it("não altera quem já é admin nem sobrescreve outro papel", async () => {
    const admin = fakeAuth({ uid: "u1", email: "a@x.com", customClaims: { role: "admin" } });
    expect((await provisionAdmin(admin, "a@x.com")).status).toBe("already-admin");
    expect(admin.setCustomUserClaims).not.toHaveBeenCalled();

    const other = fakeAuth({ uid: "u2", email: "b@x.com", customClaims: { role: "corretor" } });
    await expect(provisionAdmin(other, "b@x.com")).rejects.toThrow(/já possui o papel/);
    expect(other.setCustomUserClaims).not.toHaveBeenCalled();
  });

  it("não cria usuário no Firebase quando o e-mail não existe", async () => {
    const auth = fakeAuth(null);
    await expect(provisionAdmin(auth, "novo@x.com")).rejects.toThrow(/não existe no Firebase/);
    expect(auth.setCustomUserClaims).not.toHaveBeenCalled();
  });
});
