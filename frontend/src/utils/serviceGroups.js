/**
 * Groups flat catalog services (e.g. "Bed Sheet Single (Wash)", "Bed Sheet Double (Dry Clean)",
 * "Door Curtain (Heavy With Installation)") into clean, configurable product cards
 * so users pick Size/Weight + Care option right on one card instead of scrolling
 * through dozens of repetitive cards with identical images.
 *
 * Every variant keeps the exact original `service` object (id, name, price, unit)
 * so cart keys and server-side pricing (`fetchPricesByName`) remain 100% unchanged.
 */

const FAMILY_RULES = [
  {
    key: 'bed_sheet',
    title: 'Bed Sheet',
    subtitle: 'Choose size & care type',
    dimLabel: 'Size',
    match: (base) => /^bed\s*sheet\s+(single|double)$/i.test(base),
    extractDim: (base) => (/double/i.test(base) ? 'Double' : 'Single'),
    dimOrder: ['Single', 'Double'],
  },
  {
    key: 'bed_cover',
    title: 'Bed Cover',
    subtitle: 'Choose size & care type',
    dimLabel: 'Size',
    match: (base) => /^bed\s*cover\s+(single|double)$/i.test(base),
    extractDim: (base) => (/double/i.test(base) ? 'Double' : 'Single'),
    dimOrder: ['Single', 'Double'],
  },
  {
    key: 'blanket_quilt',
    title: 'Blanket / Quilt',
    subtitle: 'Choose size & care type',
    dimLabel: 'Size',
    match: (base) =>
      /^(single\s+)?blanket(\s+single)?(\s*\/\s*quilt)?$/i.test(base) ||
      /^double\s+blanket(\s*\/\s*quilt)?$/i.test(base) ||
      /^blanket\s+double$/i.test(base),
    extractDim: (base) => (/double/i.test(base) ? 'Double' : 'Single'),
    dimOrder: ['Single', 'Double'],
  },
  {
    key: 'door_curtain',
    title: 'Door Curtain',
    subtitle: 'Choose fabric weight & installation',
    dimLabel: 'Fabric',
    match: (base) => /^door\s+curtain$/i.test(base),
    extractDimFromOption: (opt) => (/heavy/i.test(opt) ? 'Heavy' : 'Light'),
    cleanOption: (opt) =>
      opt
        .replace(/^(heavy|light)\s+/i, '')
        .replace(/^with\s+installation$/i, 'With install')
        .replace(/^without\s+installation$/i, 'Without install')
        .trim() || opt,
    dimOrder: ['Light', 'Heavy'],
  },
  {
    key: 'window_curtain',
    title: 'Window Curtain',
    subtitle: 'Choose fabric weight & installation',
    dimLabel: 'Fabric',
    match: (base) => /^window\s+curtain$/i.test(base),
    extractDimFromOption: (opt) => (/heavy/i.test(opt) ? 'Heavy' : 'Light'),
    cleanOption: (opt) =>
      opt
        .replace(/^(heavy|light)\s+/i, '')
        .replace(/^with\s+installation$/i, 'With install')
        .replace(/^without\s+installation$/i, 'Without install')
        .trim() || opt,
    dimOrder: ['Light', 'Heavy'],
  },
];

function splitServiceName(displayName = '') {
  const raw = String(displayName || '').trim();
  const match = raw.match(/^(.+?)\s*\(([^)]+)\)\s*$/);
  if (!match) {
    return { base: raw, option: null };
  }
  return { base: match[1].trim(), option: match[2].trim() };
}

/**
 * Returns an array of display items:
 * - `{ type: 'single', key, service }` for standalone services
 * - `{ type: 'group', key, title, subtitle, dimLabel, dimensions, variants, minPrice, unit, image }`
 *   for configurable multi-variant cards
 */
export function groupServicesForDisplay(services = []) {
  const familyBuckets = new Map();
  const baseBuckets = new Map();
  const orderedEntries = [];

  for (const service of services) {
    const { base, option } = splitServiceName(service.displayName || service.name);
    const family = FAMILY_RULES.find((r) => r.match(base));

    if (family) {
      const bucketKey = `${service.mainCategory}::family::${family.key}`;
      if (!familyBuckets.has(bucketKey)) {
        const entry = { kind: 'family', bucketKey, family, items: [] };
        familyBuckets.set(bucketKey, entry);
        orderedEntries.push(entry);
      }
      familyBuckets.get(bucketKey).items.push({ service, base, option });
      continue;
    }

    const baseKey = `${service.mainCategory}::base::${base.toLowerCase()}`;
    if (!baseBuckets.has(baseKey)) {
      const entry = { kind: 'base', bucketKey: baseKey, base, items: [] };
      baseBuckets.set(baseKey, entry);
      orderedEntries.push(entry);
    }
    baseBuckets.get(baseKey).items.push({ service, base, option });
  }

  const result = [];

  for (const entry of orderedEntries) {
    if (entry.kind === 'family') {
      const { family, items } = entry;
      // Drop redundant parent-level fallback rows when explicit sub-service variants exist for the same base
      const basesWithSubs = new Set(items.filter((x) => x.option).map((x) => x.base.toLowerCase()));
      const variants = items
        .filter((x) => x.option || !basesWithSubs.has(x.base.toLowerCase()))
        .map(({ service, base, option }) => {
          const rawOpt = option || 'Standard';
          const dim = family.extractDim
            ? family.extractDim(base)
            : family.extractDimFromOption
            ? family.extractDimFromOption(rawOpt)
            : null;
          const optionLabel = family.cleanOption ? family.cleanOption(rawOpt) : rawOpt;
          return {
            service,
            dim,
            optionLabel,
            price: service.price,
          };
        })
        .sort((a, b) => a.price - b.price);

      if (variants.length <= 1 && items[0]) {
        result.push({ type: 'single', key: items[0].service.id, service: items[0].service });
        continue;
      }

      const rawDims = [...new Set(variants.map((v) => v.dim).filter(Boolean))];
      const dimensions = family.dimOrder
        ? family.dimOrder.filter((d) => rawDims.includes(d)).concat(rawDims.filter((d) => !family.dimOrder.includes(d)))
        : rawDims;

      result.push({
        type: 'group',
        key: entry.bucketKey,
        title: family.title,
        subtitle: family.subtitle,
        dimLabel: family.dimLabel || null,
        dimensions,
        variants,
        minPrice: Math.min(...variants.map((v) => v.price)),
        unit: variants[0]?.service?.unit || 'piece',
        image: variants[0]?.service?.image || null,
      });
      continue;
    }

    // Generic base bucket: only group when multiple variants share the exact same base name (e.g. Iron + Saree Ironing)
    if (entry.items.length === 1) {
      const svc = entry.items[0].service;
      result.push({ type: 'single', key: svc.id, service: svc });
      continue;
    }

    const variants = entry.items
      .map(({ service, option }) => ({
        service,
        dim: null,
        optionLabel: option || 'Standard',
        price: service.price,
      }))
      .sort((a, b) => a.price - b.price);

    result.push({
      type: 'group',
      key: entry.bucketKey,
      title: entry.base,
      subtitle: 'Choose care option',
      dimLabel: null,
      dimensions: [],
      variants,
      minPrice: Math.min(...variants.map((v) => v.price)),
      unit: variants[0]?.service?.unit || 'piece',
      image: variants[0]?.service?.image || null,
    });
  }

  return result;
}
