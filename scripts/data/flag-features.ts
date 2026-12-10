/**
 * Banderas que muestran al menos una estrella (incluye estrellas con media luna).
 * Lista curada: el SVG no permite detectar estrellas de forma fiable.
 */
export const FLAGS_WITH_STARS: ReadonlySet<string> = new Set([
  'AO', 'AU', 'AZ', 'BA', 'BF', 'BI', 'BR', 'CD', 'CF', 'CL', 'CM', 'CN', 'CU', 'CV',
  'DJ', 'DM', 'DZ', 'ET', 'FM', 'GH', 'GQ', 'GW', 'HN', 'IL', 'JO', 'KM', 'KN', 'KP',
  'LR', 'LY', 'MA', 'MH', 'MM', 'MR', 'MY', 'MZ', 'NR', 'NZ', 'PA', 'PG', 'PH', 'PK',
  'SB', 'SG', 'SN', 'SO', 'SR', 'SS', 'ST', 'SY', 'TG', 'TJ', 'TL', 'TM', 'TN', 'TR',
  'TV', 'US', 'UZ', 'VE', 'VN', 'WS', 'ZW',
])
