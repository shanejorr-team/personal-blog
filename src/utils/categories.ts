// Shared category configuration

export const CATEGORY_INFO: Record<string, { title: string; description: string }> = {
  nature: {
    title: 'Nature',
    description: 'Landscapes, wildlife, and natural wonders',
  },
  street: {
    title: 'Street Photography',
    description: 'Candid moments and urban life',
  },
  concert: {
    title: 'Concert Photography',
    description: 'Live music and performance',
  },
};

export const CATEGORY_NAV_INFO: Record<string, { name: string; url: string }> = {
  nature: { name: 'Nature', url: '/portfolio/nature' },
  street: { name: 'Cities & Streets', url: '/portfolio/street' },
  concert: { name: 'Music', url: '/portfolio/concert' },
};

export function getCategoryTitle(category: string): string {
  return CATEGORY_INFO[category]?.title || category;
}

const spanishInfo: typeof CATEGORY_INFO = {
  nature: { title: 'Naturaleza', description: 'Paisajes, fauna y maravillas naturales' },
  street: { title: 'Fotografía callejera', description: 'Momentos espontáneos y vida urbana' },
  concert: { title: 'Fotografía de conciertos', description: 'Música y espectáculos en vivo' },
};

const spanishNav: typeof CATEGORY_NAV_INFO = {
  nature: { ...CATEGORY_NAV_INFO.nature, name: 'Naturaleza' },
  street: { ...CATEGORY_NAV_INFO.street, name: 'Ciudades y calles' },
  concert: { ...CATEGORY_NAV_INFO.concert, name: 'Música' },
};

export const categoryInfo = (es: boolean) => es ? spanishInfo : CATEGORY_INFO;
export const categoryNav = (es: boolean) => es ? spanishNav : CATEGORY_NAV_INFO;
