// Converte documentos de imóvel (lean) no formato exposto pela API pública.
// Remove dados internos (auditoria, seed, chaves de armazenamento) e oculta
// rua/número quando o administrador não autorizou o endereço exato.

function publicImages(images = []) {
  return [...images]
    .sort((a, b) => a.order - b.order)
    .map(({ _id, url, thumbUrl, width, height, isCover }) => ({ _id, url, thumbUrl, width, height, isCover }));
}

function publicAddress(address = {}) {
  const { zipCode, street, number, complement, neighborhood, city, state, showExactAddress } = address;
  if (showExactAddress) {
    return { zipCode, street, number, complement, neighborhood, city, state, fullAddress: address.fullAddress };
  }
  return { neighborhood, city, state, fullAddress: [neighborhood, `${city} - ${state}`].join(", ") };
}

function publicCategory(category) {
  if (!category || typeof category !== "object") return category;
  const { _id, name, slug, fieldProfile } = category;
  return { _id, name, slug, fieldProfile };
}

export function coverOf(images = []) {
  const sorted = [...images].sort((a, b) => a.order - b.order);
  const cover = sorted.find((img) => img.isCover) || sorted[0];
  return cover ? { url: cover.url, thumbUrl: cover.thumbUrl } : null;
}

// Versão resumida para cards e listagens.
export function toPublicCard(p) {
  return {
    _id: p._id,
    code: p.code,
    slug: p.slug,
    title: p.title,
    category: publicCategory(p.category),
    purpose: p.purpose,
    price: p.price,
    status: p.status,
    featured: p.featured,
    address: { neighborhood: p.address?.neighborhood, city: p.address?.city, state: p.address?.state },
    features: p.features || {},
    mainArea: p.mainArea,
    condoFee: p.details?.condoFee,
    cover: coverOf(p.images),
    imageCount: p.images?.length || 0,
    createdAt: p.createdAt,
  };
}

// Versão completa para a página de detalhes.
export function toPublicDetail(p) {
  return {
    ...toPublicCard(p),
    description: p.description,
    address: publicAddress(p.address),
    details: p.details || {},
    amenities: p.amenities || [],
    additionalInfo: p.additionalInfo,
    images: publicImages(p.images),
    updatedAt: p.updatedAt,
  };
}
