// ---------------------------------------------------------------------------
// Site-wide shipping and return policy facts.
//
// User-facing wording lives in `src/i18n/translations.ts` (`policy.*` keys);
// this module holds the structured values used for display and JSON-LD so
// they can never drift apart.
// ---------------------------------------------------------------------------

export interface ShippingPolicy {
  /** ISO 3166-1 alpha-2 country code the policy applies to. */
  countryCode: string;
  /** Currency code for shipping charges. */
  currency: string;
  /** Total delivery estimate in days, including delivery. */
  deliveryTimeDays: { min: number; max: number };
  /** Whether every product is made to order. */
  madeToOrder: boolean;
  /** Fixed shipping cost and the country it applies to. */
  shippingCost: { amount: number; currency: string; countryCode: string };
}

export interface ReturnPolicy {
  /** ISO 3166-1 alpha-2 country code the policy applies to. */
  countryCode: string;
  /** Days after delivery within which eligible returns/issues must be reported. */
  reportWindowDays: number;
  /** Default policy: customized items are not returnable. */
  returnsAllowed: boolean;
  /** Return cost is decided case by case. */
  returnCost: 'case-by-case';
}

export const shippingPolicy: ShippingPolicy = {
  countryCode: 'LB',
  currency: 'USD',
  deliveryTimeDays: { min: 10, max: 14 },
  madeToOrder: true,
  shippingCost: { amount: 5, currency: 'USD', countryCode: 'LB' },
};

export const returnPolicy: ReturnPolicy = {
  countryCode: 'LB',
  reportWindowDays: 3,
  returnsAllowed: false,
  returnCost: 'case-by-case',
};
