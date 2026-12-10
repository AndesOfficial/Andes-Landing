import { PUNE_AREA_COORDS, isServiceablePunePincode } from './puneServiceability';

let registered = false;

/**
 * Registers read-only WebMCP tools with navigator.modelContext on page load
 * so in-browser AI agents can query Pune serviceability, pricing, and hours.
 */
export function registerAndesWebMcpTools() {
  if (registered) return;
  if (typeof navigator === 'undefined' || !navigator.modelContext) return;
  if (typeof navigator.modelContext.registerTool !== 'function') return;

  registered = true;

  const tools = [
    {
      name: 'check_pune_serviceability',
      description: 'Check if a Pune locality or 6-digit pincode is serviceable by Andes doorstep laundry.',
      inputSchema: {
        type: 'object',
        properties: {
          query: {
            type: 'string',
            description: 'Pune area name (e.g. Kothrud, Deccan) or 6-digit pincode (e.g. 411038)',
          },
        },
        required: ['query'],
      },
      execute: async ({ query = '' }) => {
        const trimmed = String(query).trim();
        const lower = trimmed.toLowerCase();
        const matchedAreas = Object.entries(PUNE_AREA_COORDS)
          .filter(([name, info]) => name.toLowerCase().includes(lower) || info.pincode === trimmed)
          .map(([name, info]) => ({ area: name, pincode: info.pincode }));

        const pincodeMatch = /^\d{6}$/.test(trimmed) ? isServiceablePunePincode(trimmed) : false;

        return {
          serviceable: matchedAreas.length > 0 || pincodeMatch,
          matchedAreas,
          allServiceableAreas: Object.keys(PUNE_AREA_COORDS),
          minimumOrderForFreeDeliveryInr: 149,
        };
      },
    },
    {
      name: 'get_andes_pricing',
      description: 'Get live Andes Pune laundry, dry cleaning, shoe care, and Monthly Pass prices in INR.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => ({
        currency: 'INR',
        minimumOrderForFreeDelivery: 149,
        services: {
          washAndFoldPerKg: 59,
          washAndIronPerKg: 89,
          steamIronPerPiece: 10,
          sareeIronPerPiece: 80,
          dryCleaningStartingAt: 49,
          blazerDryClean: 249,
          sareeDryClean: 149,
          shoeCareStartingAt: 199,
          bedSheetSingle: 35,
          curtainsStartingAt: 149,
        },
        monthlyPasses: [
          { name: 'Starter Pass', price: 349, validityDays: 30, dryCleaningPieces: 2, bonusIronPieces: 15 },
          { name: 'Plus Pass', price: 499, validityDays: 30, dryCleaningPieces: 5, bonusIronPieces: 30 },
          { name: 'Premium Pass', price: 999, validityDays: 30, dryCleaningPieces: 10, bonusIronPieces: 50 },
        ],
        catalogUrl: 'https://www.andes.co.in/services',
      }),
    },
    {
      name: 'get_andes_contact_and_hours',
      description: 'Get Andes Laundry contact details, 24/7 Shreya AI line, and Pune operations hours.',
      inputSchema: {
        type: 'object',
        properties: {},
      },
      execute: async () => ({
        brand: 'Andes Laundry',
        legalName: 'ANDES Services Private Limited',
        phone: '+91 86260 76578',
        email: 'care@andes.co.in',
        shreyaAiHours: '24/7 (voice and web chat)',
        puneOpsHours: '08:00 - 22:00 IST daily',
        website: 'https://www.andes.co.in/',
        contactPage: 'https://www.andes.co.in/contact',
      }),
    },
  ];

  for (const tool of tools) {
    try {
      navigator.modelContext.registerTool(tool);
    } catch {
      // Ignore if browser's WebMCP implementation rejects duplicate or unsupported registration
    }
  }
}
