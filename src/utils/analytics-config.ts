export const GA4_MEASUREMENT_ID = process.env.GA4_MEASUREMENT_ID;

// Optional website analytics remain explicitly suspended until a deliberate,
// separately reviewed reactivation changes this source-level boundary.
export const isOptionalAnalyticsSuspended = true;

export type GTagEvent = {
    action: string;
    category: string;
    label?: string;
    value?: number;
};

// Disable analytics for development
export const isProduction = process.env.NODE_ENV === 'production';
