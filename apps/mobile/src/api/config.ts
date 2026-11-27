export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:7071/api';
export const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK !== 'false';
export const MOCK_SCENARIO = process.env.EXPO_PUBLIC_MOCK_SCENARIO ?? 'default';
export const MOCK_LATENCY_MS = Number(process.env.EXPO_PUBLIC_MOCK_LATENCY_MS ?? 600);
