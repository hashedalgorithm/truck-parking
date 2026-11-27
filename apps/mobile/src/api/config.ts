const MOCK_SCENARIOS = ['default', 'loading', 'error', 'empty'] as const;
export type MockScenario = (typeof MOCK_SCENARIOS)[number];

const parseScenario = (value: string | undefined): MockScenario =>
  MOCK_SCENARIOS.find((scenario) => scenario === value) ?? 'default';

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:7071/api';
export const REQUEST_TIMEOUT_MS = 10_000;
export const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK !== 'false';
export const MOCK_SCENARIO = parseScenario(process.env.EXPO_PUBLIC_MOCK_SCENARIO);
export const MOCK_LATENCY_MS = Number(process.env.EXPO_PUBLIC_MOCK_LATENCY_MS ?? 600);
