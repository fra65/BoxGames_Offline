import {
  calculatePlayerWeight,
  getPlayersWithWeights,
  pickWeightedPlayer,
  DEFAULT_PICKER_WEIGHTS,
} from '../src/core/weightedPlayerPicker';
import { Player } from '../src/types/player';

describe('WeightedPlayerPicker', () => {
  const dummyPlayers: Player[] = [
    { id: 'p1', name: 'Marco', active: true, createdAt: 1 },
    { id: 'p2', name: 'Giulia', active: true, createdAt: 2 },
    { id: 'p3', name: 'Andrea', active: true, createdAt: 3 },
  ];

  test('calculatePlayerWeight: basic weight formula', () => {
    // 0 selections, not chosen last turn => 1 / (1 + 0)^0.8 = 1.0
    const w0 = calculatePlayerWeight(0, false);
    expect(w0).toBeCloseTo(1.0, 4);

    // 1 selection, not chosen last turn => 1 / 2^0.8 ≈ 0.5743
    const w1 = calculatePlayerWeight(1, false);
    expect(w1).toBeCloseTo(1 / Math.pow(2, 0.8), 4);
    expect(w1).toBeLessThan(w0);

    // Selected last turn gets penalty 0.35x
    const wLast = calculatePlayerWeight(0, true);
    expect(wLast).toBeCloseTo(0.35, 4);
    expect(wLast).toBeLessThan(w0);

    // Frequently selected + chosen last turn
    const wHigh = calculatePlayerWeight(5, true);
    expect(wHigh).toBeLessThan(w1);
    expect(wHigh).toBeGreaterThan(0);
  });

  test('All active players strictly maintain probability > 0', () => {
    const counts = { p1: 10, p2: 0, p3: 2 };
    const items = getPlayersWithWeights(dummyPlayers, counts, 'p1');

    expect(items).toHaveLength(3);
    for (const item of items) {
      expect(item.weight).toBeGreaterThan(0);
      expect(item.probability).toBeGreaterThan(0);
      expect(item.probability).toBeLessThanOrEqual(1);
    }

    // p1 has 10 picks and was last => lowest probability
    const p1 = items.find((i) => i.player.id === 'p1')!;
    const p2 = items.find((i) => i.player.id === 'p2')!;
    expect(p1.probability).toBeLessThan(p2.probability);
  });

  test('pickWeightedPlayer handles edge cases: empty list and single player', () => {
    expect(pickWeightedPlayer([], {}, null)).toBeNull();

    const single = [dummyPlayers[0]];
    const picked = pickWeightedPlayer(single, { p1: 5 }, 'p1');
    expect(picked).toEqual(dummyPlayers[0]);
  });

  test('Deterministic roulette selection selects proportional to weight', () => {
    // Equal players: weights are 1.0, 1.0, 1.0. Total = 3.0
    // randomFn returning 0.1 * 3.0 = 0.3 => falls into first bucket (p1)
    const pickFirst = pickWeightedPlayer(dummyPlayers, {}, null, DEFAULT_PICKER_WEIGHTS, () => 0.1);
    expect(pickFirst?.id).toBe('p1');

    // randomFn returning 0.5 * 3.0 = 1.5 => falls into second bucket (p2, range 1.0 - 2.0)
    const pickSecond = pickWeightedPlayer(dummyPlayers, {}, null, DEFAULT_PICKER_WEIGHTS, () => 0.5);
    expect(pickSecond?.id).toBe('p2');

    // randomFn returning 0.9 * 3.0 = 2.7 => falls into third bucket (p3, range 2.0 - 3.0)
    const pickThird = pickWeightedPlayer(dummyPlayers, {}, null, DEFAULT_PICKER_WEIGHTS, () => 0.9);
    expect(pickThird?.id).toBe('p3');
  });

  test('Simulation: selection counts dampen frequent picks over many rounds', () => {
    const history: Record<string, number> = { p1: 0, p2: 0, p3: 0 };
    let lastId: string | null = null;

    // Simulate 60 rounds
    for (let round = 0; round < 60; round++) {
      const chosen = pickWeightedPlayer(dummyPlayers, history, lastId);
      expect(chosen).not.toBeNull();
      if (chosen) {
        history[chosen.id] = (history[chosen.id] || 0) + 1;
        lastId = chosen.id;
      }
    }

    // All players should have been picked multiple times without rigid turn loops
    expect(history.p1).toBeGreaterThan(5);
    expect(history.p2).toBeGreaterThan(5);
    expect(history.p3).toBeGreaterThan(5);
  });
});

