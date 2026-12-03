// Remove SOMENTE os dados de demonstração criados pelo seed (isDemo: true)
// e as fotos deles. Útil antes de publicar o site com dados reais.
//   npm run seed:clean-demo -- --yes
import mongoose from "mongoose";
import { assertEnv } from "../src/config/env.js";
import { connectDatabase } from "../src/config/database.js";
import { Property } from "../src/model/Property.js";
import { Lead } from "../src/model/Lead.js";
import { Testimonial } from "../src/model/Testimonial.js";
import { removeAllPropertyImages } from "../src/services/propertyImageService.js";

async function main() {
  assertEnv();
  await connectDatabase();
  const dbName = mongoose.connection.name;

  const [properties, leads, testimonials] = await Promise.all([
    Property.countDocuments({ isDemo: true }),
    Lead.countDocuments({ isDemo: true }),
    Testimonial.countDocuments({ isDemo: true }),
  ]);
  console.log(`[clean-demo] Banco "${dbName}": ${properties} imóveis, ${leads} contatos e ${testimonials} depoimentos de demonstração.`);

  if (!process.argv.includes("--yes")) {
    console.log("[clean-demo] Nada foi removido. Para confirmar, rode: npm run seed:clean-demo -- --yes");
    return;
  }

  const demoProperties = await Property.find({ isDemo: true }).select("images").lean();
  for (const property of demoProperties) await removeAllPropertyImages(property);
  await Property.deleteMany({ isDemo: true });
  await Lead.deleteMany({ isDemo: true });
  await Testimonial.deleteMany({ isDemo: true });
  console.log("[clean-demo] Dados de demonstração removidos. Dados reais não foram alterados.");
}

main()
  .catch((err) => {
    console.error(`[clean-demo] Abortado: ${err.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
