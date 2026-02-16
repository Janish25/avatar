import { AvatarSelection } from './assets';

export function encodeSelection(selection: AvatarSelection): string {
  const json = JSON.stringify(selection);
  return btoa(json);
}

export function decodeSelection(encoded: string): AvatarSelection | null {
  try {
    const json = atob(encoded);
    return JSON.parse(json) as AvatarSelection;
  } catch (error) {
    console.error('Failed to decode selection:', error);
    return null;
  }
}

export function buildShareUrl(selection: AvatarSelection): string {
  const encoded = encodeSelection(selection);
  const url = new URL(window.location.href);
  url.searchParams.set('s', encoded);
  return url.toString();
}

export function getSelectionFromUrl(): AvatarSelection | null {
  const params = new URLSearchParams(window.location.search);
  const encoded = params.get('s');

  if (!encoded) return null;

  return decodeSelection(encoded);
}
