/**
 * Mirrors `andes_now_user/lib/services/service_details.dart` (Build 201–203):
 * "What to expect" and "What's not included" per service kind, overridable
 * live from `store_settings/config.service_details`.
 */

export const DEFAULT_SERVICE_DETAILS = {
  ironing: {
    expect: [
      'Steam ironing suited to each fabric.',
      'Clothes come back folded or on hangers, ready to wear.',
      'Delivered within 24 hours of pickup.',
    ],
    notIncluded: [
      'Washing or stain removal (book Wash & Iron for that).',
      'Starch or fragrance.',
      'Stained or torn items, unless you tick "Proceed with ironing anyway" at checkout.',
      'Queries are accepted up to 3 days after delivery.',
    ],
  },
  wash_iron: {
    expect: [
      'Machine wash with quality detergent, sorted by colour.',
      'Steam ironed and neatly packed.',
      'Priced by weight, so you pay for the kg, not each piece.',
      'Delivered within 24 hours of pickup.',
    ],
    notIncluded: [
      'Delicates, silks and heavy woollens (book Dry Cleaning).',
      'Guaranteed removal of old or set-in stains.',
      'Repairs, stitching or alterations.',
      'Starch or fragrance.',
    ],
  },
  wash_fold: {
    expect: [
      'Machine wash and dry with quality detergent.',
      'Neatly folded and packed, ready for the cupboard.',
      'Priced by weight.',
      'Delivered within 24 hours of pickup.',
    ],
    notIncluded: [
      'Ironing (book Wash & Iron for pressed clothes).',
      'Delicates that need hand washing or dry cleaning.',
      'Guaranteed removal of old or set-in stains.',
    ],
  },
  dry_cleaning: {
    expect: [
      'Solvent cleaning that is gentle on delicate and formal fabrics.',
      'Pressed and returned on a hanger.',
      'Spot treatment of visible stains, on a best-effort basis.',
    ],
    notIncluded: [
      'Guaranteed removal of old, heat-set or chemical stains.',
      'Repairs, stitching or alterations.',
      'Colour restoration of faded garments.',
      'Queries are accepted up to 3 days after delivery.',
    ],
  },
  household: {
    expect: [
      'Deep wash for bedsheets, blankets, curtains and other home linen.',
      'Dried thoroughly and folded.',
    ],
    notIncluded: [
      'Mattresses, carpets and sofa covers that cannot be removed.',
      'Guaranteed removal of old stains.',
      'Repairs to tears or loose stitching.',
    ],
  },
  footwear: {
    expect: [
      'Exterior and sole cleaning suited to the material: leather, suede, canvas or sneakers.',
      'Deodorised and finished with a gentle polish where suitable.',
      'Delivered within 48 hours (24 hours with express shoes add-on).',
    ],
    notIncluded: [
      'Sole or heel repair, stitching or gluing.',
      'Recolouring or waterproofing.',
      'Guaranteed removal of ink, paint, nail polish or other deep stains.',
      'Queries are accepted up to 3 days after delivery.',
    ],
  },
  bags: {
    expect: [
      'Surface cleaning and conditioning suited to the material.',
      'Gentle finishing where possible.',
    ],
    notIncluded: [
      'Repairs to zips, handles, straps or lining.',
      'Repainting or colour restoration.',
      'Cracks or severe stains cannot be reversed.',
    ],
  },
};

function norm(s) {
  return String(s || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

export function inferServiceDetailsKind(serviceName, category = '') {
  const n = norm(serviceName);
  const cat = norm(category);
  const has = (w) => n.includes(w);

  if (
    cat.includes('dry') ||
    has('dry clean') ||
    has('blazer') ||
    has('suit') ||
    has('coat') ||
    has('lehenga') ||
    has('sherwani') ||
    has('jacket')
  ) {
    return 'dry_cleaning';
  }
  if (
    cat.includes('foot') ||
    cat.includes('shoe') ||
    has('shoe') ||
    has('sneaker') ||
    has('crocs') ||
    has('sandal') ||
    has('loafer') ||
    has('birkenstock') ||
    has('footwear')
  ) {
    return 'footwear';
  }
  if (has('bag')) return 'bags';
  if (
    cat.includes('household') ||
    has('bedsheet') ||
    has('blanket') ||
    has('curtain') ||
    has('quilt') ||
    has('comforter') ||
    has('pillow')
  ) {
    return 'household';
  }
  if (has('wash') && has('iron')) return 'wash_iron';
  if (has('wash') && (has('fold') || has('dry'))) return 'wash_fold';
  if (has('iron') || has('press') || has('saree')) return 'ironing';
  return 'wash_fold';
}

export function resolveServiceDetails(service, configServiceDetails = {}) {
  const nameKey = norm(service?.displayName || service?.name);
  const kind = inferServiceDetailsKind(
    service?.displayName || service?.name,
    service?.mainCategory || service?.category
  );

  if (nameKey && configServiceDetails?.[nameKey]) {
    return configServiceDetails[nameKey];
  }
  if (kind && configServiceDetails?.[kind]) {
    return configServiceDetails[kind];
  }
  return DEFAULT_SERVICE_DETAILS[kind] || DEFAULT_SERVICE_DETAILS.wash_fold;
}

export function isIroningOnlyItem(item) {
  const n = norm(item?.displayName || item?.name);
  return (n.includes('iron') || n.includes('press')) && !n.includes('wash');
}
