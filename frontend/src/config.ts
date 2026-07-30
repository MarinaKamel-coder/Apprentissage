export const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

// Une ImageUrl peut être une URL absolue (ex: image de seed sur picsum.photos)
// ou un chemin relatif renvoyé par l'upload (/uploads/xxx.jpg).
export function resolveImageUrl(imageUrl?: string | null, fallback = '/assets/default-course.svg'): string {
  if (!imageUrl) return fallback;
  return imageUrl.startsWith('http') ? imageUrl : `${API_BASE_URL}${imageUrl}`;
}