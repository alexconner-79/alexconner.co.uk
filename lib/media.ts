import manifest from '@/content/media.json';

export type MediaName = keyof typeof manifest;

const base = process.env.NEXT_PUBLIC_MEDIA_BASE || '/media';

/** The address of any file in storage. */
export const mediaUrl = (name: string) => `${base}/${name}`;

/** Looks up an image or video by name. The files themselves are not in the repo. */
export function media(name: MediaName) {
  return { src: mediaUrl(name), ...manifest[name] };
}
