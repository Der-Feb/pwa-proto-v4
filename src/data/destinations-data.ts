export interface DestinationSummary {
  slug: string
  name: string
  teaser: string
  availability: string
  previewVideoUrl: string
  coverUrl: string
}

export const destinationBySlug = (slug: string | undefined) =>
  destinations.find((destination) => destination.slug === slug)

export const destinations: DestinationSummary[] = [
  {
    slug: 'volcanoes',
    name: 'Volcanoes',
    teaser: 'Mountain landscapes and unforgettable nature.',
    availability: 'Video preview',
    previewVideoUrl: '/content/volcanoes/preview-flat.mp4',
    coverUrl: '/content/volcanoes/cover.webp',
  },
  {
    slug: 'nyungwe',
    name: 'Nyungwe',
    teaser: 'Step into a world of rich rainforest scenery.',
    availability: 'Video preview',
    previewVideoUrl: '/content/nyungwe/preview-flat.mp4',
    coverUrl: '/content/nyungwe/cover.webp',
  },
  {
    slug: 'akagera',
    name: 'Akagera',
    teaser: 'Explore the open savannah and remarkable wildlife.',
    availability: 'Video preview',
    previewVideoUrl: '/content/akagera/preview-flat.mp4',
    coverUrl: '/content/akagera/cover.webp',
  },
]
