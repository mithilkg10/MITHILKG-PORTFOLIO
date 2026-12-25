import { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Mithil K Gowda | Cyber Security Engineer',
    short_name: 'Mithil K Gowda',
    description: 'Portfolio of Mithil K Gowda, cyber security and secure systems engineer.',
    start_url: '/',
    display: 'standalone',
    background_color: '#000000',
    theme_color: '#000000',
    icons: [
      {
        src: '/favicon.ico',
        sizes: 'any',
        type: 'image/x-icon',
      },
    ],
  };
}
