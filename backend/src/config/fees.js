// Server-side fee rules. The client never sends an amount.
// Rates follow the real SUST eService portal, except CERTIFICATE (PLACEHOLDER).
//   REGULAR is shown as "Normal" and URGENT as "Express" (label map lives in the frontend).

export const FEE_RATES = {
    TRANSCRIPT: { REGULAR: 250, URGENT: 450 },
    GRADE_SHEET: { REGULAR: 30, URGENT: 230 },
    CERTIFICATE: { REGULAR: 1000, URGENT: 2000 },   // PLACEHOLDER, real rate not known
};

// What the rate is multiplied by.
export const FEE_UNIT = {
    TRANSCRIPT: 'COPIES',
    GRADE_SHEET: 'SEMESTERS',
    CERTIFICATE: 'COPIES',
};

// Calendar days from submission to the tentative delivery date. Certificate has none yet.
export const DELIVERY_DAYS = {
    GRADE_SHEET: { REGULAR: 39, URGENT: 7 },
    TRANSCRIPT: { REGULAR: 40, URGENT: 11 },
};

// Sanity cap so a huge copies value can't overflow payments.amount DECIMAL(10,2).
export const MAX_COPIES = 10;   // PLACEHOLDER, real limit not known

// Callers validate input first (400 on bad input). A throw here means a programmer
// error, so it surfaces as a 500 and is never silently turned into NaN.
export function calculateFee({ documentType, serviceTier, copies, semesterCount }) {
    const rate = FEE_RATES[documentType]?.[serviceTier];
    if (rate === undefined) {
        throw new Error(`No fee configured for ${documentType}/${serviceTier}`);
    }
    const units = FEE_UNIT[documentType] === 'SEMESTERS' ? semesterCount : copies;
    if (!Number.isInteger(units) || units < 1) {
        throw new Error(`Invalid quantity for ${documentType}: ${units}`);
    }
    return { rate, units, amount: rate * units };
}