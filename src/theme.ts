export const colors = {
  bg: '#F4F5F9',
  surface: '#FFFFFF',
  ink: '#101115',
  inkSoft: '#3C3F49',
  muted: '#8F93A3',
  hairline: '#E3E5ED',

  navy: '#1F4E79',
  navyDark: '#16395A',
  sky: '#A8D8F5',

  green: '#16A34A',
  red: '#DC2626',
  redSoft: '#FDE8E8',
} as const;

export const radius = {
  sheet: 30,
  sm: 8,
  pill: 999,
} as const;

export const shadow = {
  floating: {
    shadowColor: '#10163A',
    shadowOpacity: 0.1,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
} as const;
