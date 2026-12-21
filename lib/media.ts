import manifest from '@/content/media.json';

export type MediaName = keyof typeof manifest;

const base = process.env.NEXT_PUBLIC_MEDIA_BASE || '/media';

/** Looks up an image or video by name. The files themselves are not in the repo. */
export function media(name: MediaName) {
  return { src: `${base}/${name}`, ...manifest[name] };
}
