const FALLBACK_API_BASE_URL = "https://calculator-api-alisina.onrender.com";

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL || FALLBACK_API_BASE_URL
).replace(/\/+$/, "");

export const PRIVACY_POLICY_URL = `${API_BASE_URL}/privacy`;
