export interface DestinationSummary {
  slug: string
  name: string
  teaser: string
  availability: string
}

export const destinationBySlug = (slug: string | undefined) =>
  destinations.find((destination) => destination.slug === slug)

export const destinations: DestinationSummary[] = [
  {
    slug: 'volcanoes',
    name: 'Volcanoes',
    teaser: 'Mountain landscapes and unforgettable nature.',
    availability: 'Media coming soon',
  },
  {
    slug: 'nyungwe',
    name: 'Nyungwe',
    teaser: 'Step into a world of rich rainforest scenery.',
    availability: 'Media coming soon',
  },
  {
    slug: 'akagera',
    name: 'Akagera',
    teaser: 'Explore the open savannah and remarkable wildlife.',
    availability: 'Media coming soon',
  },
]
