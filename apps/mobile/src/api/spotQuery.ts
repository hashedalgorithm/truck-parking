export type SpotQuery = {
  from?: string;
  until?: string;
  zone?: string;
};

export function toQueryString({ from, until, zone }: SpotQuery): string {
  const params = Object.entries({ from, until, zone }).flatMap(([key, value]) =>
    value ? [`${key}=${encodeURIComponent(value)}`] : [],
  );
  return params.length ? `?${params.join('&')}` : '';
}
