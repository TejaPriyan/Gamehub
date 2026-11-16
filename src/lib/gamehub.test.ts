import { describe, it, expect, beforeEach } from 'vitest';
import { gameImage, resolveBaseUrl, seedMiniGames } from './seed-data';
import { buildPlayerShareUrl } from '../components/PlayerCardGenerator';
import { getSharedAudioContext, playUiSound, resetSharedAudioContextForTests } from './audio';

describe('Gamehub subpath and helper integrity', () => {
  beforeEach(() => {
    resetSharedAudioContextForTests();
  });

  it('normalizes trailing slashes in resolveBaseUrl', () => {
    expect(resolveBaseUrl('/')).toBe('/');
    expect(resolveBaseUrl('/Gamehub')).toBe('/Gamehub/');
    expect(resolveBaseUrl('/Gamehub/')).toBe('/Gamehub/');
    expect(resolveBaseUrl('')).toBe('/');
  });

  it('builds subpath-safe thumbnail image paths via gameImage', () => {
    expect(gameImage('neon-dash.jpg', '/')).toBe('/images/games/neon-dash.jpg');
    expect(gameImage('/neon-dash.jpg', '/Gamehub')).toBe('/Gamehub/images/games/neon-dash.jpg');
    expect(gameImage('circuit-match.jpg', '/Gamehub/')).toBe('/Gamehub/images/games/circuit-match.jpg');
  });

  it('ships 8 distinct seeded mini-games with matching playLinks', () => {
    expect(seedMiniGames).toHaveLength(8);
    const ids = new Set(seedMiniGames.map((g) => g._id));
    expect(ids.size).toBe(8);
    for (const game of seedMiniGames) {
      expect(game.playLink).toBe(`/game/${game._id}`);
    }
  });

  it('constructs shareable player card hash URLs cleanly', () => {
    expect(buildPlayerShareUrl('TP_APEX_PRIME', 'https://tejapriyan.github.io/Gamehub/#old')).toBe(
      'https://tejapriyan.github.io/Gamehub/#player=TP_APEX_PRIME'
    );
    expect(buildPlayerShareUrl('A B', 'https://tejapriyanhub.vercel.app/')).toBe(
      'https://tejapriyanhub.vercel.app/#player=A%20B'
    );
  });

  it('handles absent window AudioContext safely in SSR/node environments', () => {
    expect(getSharedAudioContext()).toBeNull();
    expect(() => playUiSound('click')).not.toThrow();
    expect(() => playUiSound('hover')).not.toThrow();
  });
});
