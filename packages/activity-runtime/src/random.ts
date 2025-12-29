/**
 * BYNOCS Clone - Deterministic RNG
 * Seeded random number generator for reproducible tests
 */

/**
 * Mulberry32 - Fast 32-bit PRNG
 * Produces deterministic sequences from a seed
 */
export function createSeededRandom(seed: number): () => number {
    let state = seed >>> 0;

    return function (): number {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

/**
 * Generate a random integer in range [min, max] inclusive
 */
export function randomInt(random: () => number, min: number, max: number): number {
    return Math.floor(random() * (max - min + 1)) + min;
}

/**
 * Generate a random float in range [min, max)
 */
export function randomFloat(random: () => number, min: number, max: number): number {
    return random() * (max - min) + min;
}

/**
 * Shuffle array in place (Fisher-Yates)
 */
export function shuffleArray<T>(random: () => number, array: T[]): T[] {
    for (let i = array.length - 1; i > 0; i--) {
        const j = randomInt(random, 0, i);
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

/**
 * Pick random element from array
 */
export function randomChoice<T>(random: () => number, array: T[]): T {
    return array[randomInt(random, 0, array.length - 1)];
}

/**
 * Generate random boolean with probability
 */
export function randomBool(random: () => number, probability = 0.5): boolean {
    return random() < probability;
}

export default createSeededRandom;
