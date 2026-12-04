export interface DestinationSummary {
  id: string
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
    id: '6af1f7d9-4c43-4b19-9e0a-7f6509f0ef21',
    slug: 'volcanoes',
    name: 'Volcanoes',
    teaser: 'Mountain landscapes and unforgettable nature.',
    availability: 'Video preview',
    previewVideoUrl: '/content/volcanoes/preview-flat.mp4',
    coverUrl: '/content/volcanoes/cover.webp',
  },
  {
    id: '6af1f7d9-4c43-4b19-9e0a-7f6509f0ef22',
    slug: 'nyungwe',
    name: 'Nyungwe',
    teaser: 'Step into a world of rich rainforest scenery.',
    availability: 'Video preview',
    previewVideoUrl: '/content/nyungwe/preview-flat.mp4',
    coverUrl: '/content/nyungwe/cover.webp',
  },
  {
    id: '6af1f7d9-4c43-4b19-9e0a-7f6509f0ef23',
    slug: 'akagera',
    name: 'Akagera',
    teaser: 'Explore the open savannah and remarkable wildlife.',
    availability: 'Video preview',
    previewVideoUrl: '/content/akagera/preview-flat.mp4',
    coverUrl: '/content/akagera/cover.webp',
  },
]
