import { notFound } from '@tanstack/react-router';

export const CURRENT_YEAR = new Date().getFullYear();

const FIRST_SEASON = 1950;

export function parseRound(raw: string): number {
    const round = Number(raw);

    if (!Number.isSafeInteger(round) || round < 1) {
        throw notFound();
    }

    return round;
}

export function parseYear(raw: string): number {
    const year = Number(raw);
    const isKnownSeason = Number.isSafeInteger(year)
        && year >= FIRST_SEASON
        && year <= CURRENT_YEAR;

    if (!isKnownSeason) {
        throw notFound();
    }

    return year;
}
