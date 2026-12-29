import { groupBy, sumBy } from 'es-toolkit';

import type { ConstructorSeasonResult } from '#/lib/api/constructors';

type Round = {
    points: number;
    raceName: string;
    results: ConstructorSeasonResult[];
    round: number;
};

export function groupRounds(results: ConstructorSeasonResult[]): Round[] {
    const resultsByRound = groupBy(results, result => result.round);

    const rounds: Round[] = [];

    for (const roundResults of Object.values(resultsByRound)) {
        const [first] = roundResults;

        if (!first) {
            continue;
        }

        rounds.push({
            points: sumBy(roundResults, result => result.points + (result.sprint?.points ?? 0)),
            raceName: first.raceName,
            results: roundResults,
            round: first.round,
        });
    }

    return rounds;
}
