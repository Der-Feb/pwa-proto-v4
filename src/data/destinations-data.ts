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
    previewVideoUrl: 'https://res.cloudinary.com/drvnskf6q/video/upload/v1797172460/jocqcgrbdi5krzlqlokf.mp4',
    coverUrl: 'https://res.cloudinary.com/drvnskf6q/image/upload/v1797172262/d9bd8upumjxwlw21vbq6.webp',
  },
  {
    id: '6af1f7d9-4c43-4b19-9e0a-7f6509f0ef22',
    slug: 'nyungwe',
    name: 'Nyungwe',
    teaser: 'Step into a world of rich rainforest scenery.',
    availability: 'Video preview',
    previewVideoUrl: 'https://res.cloudinary.com/drvnskf6q/video/upload/v1797172527/pk75ahtxyqtw6ejnumpc.mp4',
    coverUrl: 'https://res.cloudinary.com/drvnskf6q/image/upload/v1797172501/aqgs5umlyiohllbvrx3m.webp',
  },
  {
    id: '6af1f7d9-4c43-4b19-9e0a-7f6509f0ef23',
    slug: 'akagera',
    name: 'Akagera',
    teaser: 'Explore the open savannah and remarkable wildlife.',
    availability: 'Video preview',
    previewVideoUrl: 'https://res.cloudinary.com/drvnskf6q/video/upload/v1797172583/wy3mxvdkvueevsbsq8qq.mp4',
    coverUrl: 'https://res.cloudinary.com/drvnskf6q/image/upload/v1797172554/x08t8b9iepwuodsxvj7p.webp',
  },
]
