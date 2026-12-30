import type { ChartReferenceLineProps, LineChartSeries } from '@mantine/charts';

import { LineChart } from '@mantine/charts';
import { Anchor, Badge, Box, Group, SegmentedControl, Select, SimpleGrid, Stack, Text } from '@mantine/core';
import { useQuery, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';
import { compact, keyBy, minBy } from 'es-toolkit';
import { z } from 'zod';

import type { DriverRace } from '#/lib/api/drivers';
import type { DriverLaps, Session } from '#/lib/api/races';

import { GridHeader, MiniStat, SectionCard } from '#/components/f1-ui';
import { driverRaceQuery, raceDetailQuery, raceLapsQuery } from '#/data/queries';
import { SessionSchema } from '#/lib/api/races';
import { formatGrid, formatLapTime, formatPosition, MS_PER_SECOND } from '#/lib/format';
import { lapLabel, paceChart, positionChart } from '#/lib/race-charts';
import { parseRound } from '#/lib/route-params';

const LAP_COLUMNS = '70px 1fr 60px';
const RIVAL_LAP_COLUMNS = `${LAP_COLUMNS} 90px`;
const PIT_COLUMNS = '60px 60px 1fr';
const POSITION_LAP_STEP = 1;
const RIVAL_DASH = '6 4';
const SESSION_OPTIONS = [
    { label: 'Grand Prix', value: 'race' },
    { label: 'Sprint', value: 'sprint' },
];

const SearchSchema = z.object({
    session: SessionSchema.optional().catch(undefined),
    vs: z.string().optional().catch(undefined),
});

function dashRival(series: LineChartSeries[], isDashed: boolean): LineChartSeries[] {
    const [driver, rival] = series;

    if (!isDashed || !driver || !rival) {
        return series;
    }

    return [driver, { ...rival, strokeDasharray: RIVAL_DASH }];
}

function deltaColor(ms: number): string {
    if (ms < 0) {
        return 'var(--green-500)';
    }

    if (ms > 0) {
        return 'var(--mantine-primary-color-filled)';
    }

    return 'var(--neutral-400)';
}

function formatDelta(ms: number): string {
    const seconds = (ms / MS_PER_SECOND).toFixed(3);

    if (ms > 0) {
        return `+${seconds}`;
    }

    return seconds;
}

function lapTimeColor(
    timeMs: number,
    personalBestMs: number | undefined,
    raceFastestMs: number | undefined,
): string | undefined {
    if (timeMs !== personalBestMs) {
        return undefined;
    }

    if (timeMs === raceFastestMs) {
        return 'var(--purple-500)';
    }

    return 'var(--green-500)';
}

function pitLines(race: DriverRace, color: string, isDashed: boolean): ChartReferenceLineProps[] {
    return race.pitStops.map(stop => ({
        color,
        label: 'PIT',
        strokeDasharray: isDashed ? RIVAL_DASH : undefined,
        x: lapLabel(stop.lap),
    }));
}

const Hero = ({ race, round, year }: { race: DriverRace; round: number; year: number }) => {
    const carNumber = race.carNumber === null ? '' : ` · #${race.carNumber}`;
    const details = [race.raceName];
    if (race.qualifyingPositionLabel) {
        details.push(`Qualified ${formatPosition(race.qualifyingPositionLabel)}`);
    }
    if (race.bestQualifyingTime) {
        details.push(race.bestQualifyingTime);
    }
    if (race.timePenalty) {
        details.push(`${race.timePenalty} penalty`);
    }

    const badges: string[] = [];
    if (race.isWin) {
        badges.push('WIN');
    }
    if (race.isPole) {
        badges.push('POLE');
    }
    if (race.isFastestLap) {
        badges.push('FASTEST LAP');
    }
    if (race.isDriverOfTheDay) {
        badges.push('DRIVER OF THE DAY');
    }
    if (race.isGrandSlam) {
        badges.push('GRAND SLAM');
    }

    return (
        <Group
            className="f1-team-hero"
            justify="space-between"
            px={28}
            py={24}
            style={{ '--hero-color': race.constructor.color }}
            wrap="nowrap"
        >
            <Box>
                <Box fw={700} fz={12} lts="1px" opacity={0.85}>
                    {`${race.constructor.name}${carNumber}`}
                </Box>
                <Box className="f1-display" fw={700} fz={30}>
                    {race.name}
                </Box>
                <Box fz={13} opacity={0.9}>
                    {details.join(' · ')}
                </Box>
                {badges.length > 0 && (
                    <Group gap={6} mt={10}>
                        {badges.map(badge => (
                            <Badge color="rgba(255,255,255,.2)" key={badge} variant="filled">{badge}</Badge>
                        ))}
                    </Group>
                )}
            </Box>
            <Anchor
                c="#fff"
                fw={700}
                inherit
                renderRoot={props => <Link params={{ round, year }} to="/seasons/$year/races/$round" {...props} />}
                textWrap="nowrap"
                underline="always"
            >
                Full race →
            </Anchor>
        </Group>
    );
};

const LapTable = ({ driver, raceFastestMs, rival, stopLaps }: {
    driver: DriverLaps;
    raceFastestMs: number | undefined;
    rival: DriverLaps | undefined;
    stopLaps: Set<number>;
}) => {
    const personalBestMs = minBy(driver.laps, lap => lap.timeMs)?.timeMs;
    const rivalLapsByNumber = keyBy(rival?.laps ?? [], lap => lap.lap);
    const columns = rival ? RIVAL_LAP_COLUMNS : LAP_COLUMNS;

    return (
        <SectionCard isPadded={false} title="Lap Times">
            <GridHeader columns={columns}>
                <span>LAP</span>
                <span>TIME</span>
                <span style={{ textAlign: 'center' }}>POS</span>
                {rival && <span style={{ textAlign: 'right' }}>{`VS ${rival.driver.code}`}</span>}
            </GridHeader>
            <Box className="f1-scroll" mah={480} style={{ overflowY: 'auto' }}>
                {driver.laps.map((lap) => {
                    const rivalMs = rivalLapsByNumber[lap.lap]?.timeMs;

                    return (
                        <Box
                            className="f1-grid-row"
                            key={lap.lap}
                            py={7}
                            style={{ '--cols': columns }}
                        >
                            <Group gap={6} wrap="nowrap">
                                <Text c="dimmed" className="f1-num" fw={700} inherit span>{lap.lap}</Text>
                                {stopLaps.has(lap.lap) && <Badge size="xs" variant="light">PIT</Badge>}
                            </Group>
                            <Text c={lapTimeColor(lap.timeMs, personalBestMs, raceFastestMs)} className="f1-num" fw={600} inherit span>
                                {formatLapTime(lap.timeMs)}
                            </Text>
                            <Text c="dimmed" className="f1-num" inherit span ta="center">{lap.position ?? '–'}</Text>
                            {rival && (
                                <Text c={rivalMs === undefined ? undefined : deltaColor(lap.timeMs - rivalMs)} className="f1-num" fw={600} inherit span ta="right">
                                    {rivalMs === undefined ? '' : formatDelta(lap.timeMs - rivalMs)}
                                </Text>
                            )}
                        </Box>
                    );
                })}
            </Box>
        </SectionCard>
    );
};

const PitStops = ({ race }: { race: DriverRace }) => {
    if (race.pitStopCount === null) {
        return (
            <SectionCard title="Pit Stops">
                <Text c="dimmed" fz={13}>Pit stop data isn&apos;t available for this race.</Text>
            </SectionCard>
        );
    }

    if (race.pitStops.length === 0) {
        return (
            <SectionCard title="Pit Stops">
                <Text c="dimmed" fz={13}>No pit stops.</Text>
            </SectionCard>
        );
    }

    return (
        <SectionCard isPadded={false} title="Pit Stops">
            <GridHeader columns={PIT_COLUMNS}>
                <span>STOP</span>
                <span>LAP</span>
                <span style={{ textAlign: 'right' }}>DURATION</span>
            </GridHeader>
            {race.pitStops.map(stop => (
                <Box
                    className="f1-grid-row"
                    key={stop.stop}
                    py={8}
                    style={{ '--cols': PIT_COLUMNS }}
                >
                    <Text className="f1-num" fw={700} inherit span>{stop.stop}</Text>
                    <Text className="f1-num" inherit span>{stop.lap}</Text>
                    <Text className="f1-num" inherit span ta="right">{stop.duration || '–'}</Text>
                </Box>
            ))}
        </SectionCard>
    );
};

const DriverRacePage = () => {
    const { driverId, round, year } = Route.useParams();
    const { session = 'race', vs } = Route.useSearch();
    const isSprint = session === 'sprint';
    const navigate = Route.useNavigate();

    const { data: race } = useSuspenseQuery(driverRaceQuery({
        driverId,
        round: round,
        session,
        year: year,
    }));
    const { data: raceDetail } = useSuspenseQuery(raceDetailQuery(year, round));
    const { data: raceLaps } = useSuspenseQuery(raceLapsQuery(year, round, session));
    const { data: rivalRace } = useQuery({
        ...driverRaceQuery({
            driverId: vs ?? '',
            round: round,
            session,
            year: year,
        }),
        enabled: vs !== undefined,
    });

    const ownResult = raceDetail.results.find(result => result.driver.id === driverId);
    const rivalOptions = [];
    for (const result of raceDetail.results) {
        if (result.driver.id === driverId) {
            continue;
        }

        const isTeammate = result.constructor.id === ownResult?.constructor.id;
        rivalOptions.push({
            label: isTeammate ? `${result.driver.name} (teammate)` : result.driver.name,
            value: result.driver.id,
        });
    }

    const driverLaps = raceLaps.drivers.find(laps => laps.driver.id === driverId);
    const rivalLaps = raceLaps.drivers.find(laps => laps.driver.id === vs);
    const chartDrivers = compact([driverLaps, rivalLaps]);
    const hasLapData = driverLaps !== undefined && driverLaps.laps.length > 0;
    const isRivalDashed = rivalLaps !== undefined && rivalLaps.color === driverLaps?.color;

    const referenceLines = pitLines(race, race.constructor.color, false);
    if (rivalRace && rivalLaps) {
        referenceLines.push(...pitLines(rivalRace, rivalLaps.color, true));
    }

    const position = positionChart(chartDrivers, POSITION_LAP_STEP);
    const pace = paceChart(chartDrivers);
    const raceFastestMs = minBy(
        raceLaps.drivers.flatMap(driver => driver.laps),
        lap => lap.timeMs,
    )?.timeMs;
    const stopLaps = new Set(race.pitStops.map(stop => stop.lap));

    return (
        <Stack gap={16}>
            <Hero race={race} round={round} year={year} />

            {race.hasSprint && (
                <SegmentedControl
                    data={SESSION_OPTIONS}
                    onChange={value => void navigate({ search: previous => ({ ...previous, session: value === 'sprint' ? 'sprint' : undefined }) })}
                    style={{ alignSelf: 'flex-start' }}
                    value={session}
                />
            )}

            <SimpleGrid cols={isSprint ? 4 : 6} spacing={8}>
                <MiniStat label="RESULT" value={formatPosition(race.positionLabel)} />
                <MiniStat label="GRID → RESULT" value={<span style={{ whiteSpace: 'nowrap' }}>{`${formatGrid(race.grid)} → ${formatPosition(race.positionLabel)}`}</span>} />
                <MiniStat label="GAP" value={race.gap || '—'} />
                <MiniStat label="POINTS" value={race.points} />
                {!isSprint && <MiniStat label="PIT STOPS" value={race.pitStopCount ?? '–'} />}
                {!isSprint && <MiniStat label="FASTEST LAP" value={race.fastestLapRank === null ? '–' : `P${race.fastestLapRank}`} />}
            </SimpleGrid>

            {hasLapData
                ? (
                        <>
                            <Select
                                clearable
                                data={rivalOptions}
                                onChange={value => void navigate({
                                    search: previous => ({
                                        ...previous,
                                        vs: value ?? undefined,
                                    }),
                                })}
                                placeholder="Compare with…"
                                searchable
                                value={vs ?? null}
                                w={280}
                            />

                            <SimpleGrid cols={2} spacing={16}>
                                <SectionCard title="Race Pace">
                                    <LineChart
                                        data={pace.data}
                                        dataKey="lap"
                                        h={240}
                                        referenceLines={referenceLines}
                                        series={dashRival(pace.series, isRivalDashed)}
                                        valueFormatter={value => value.toFixed(3)}
                                        xAxisProps={{ interval: 'preserveStartEnd' }}
                                        yAxisProps={{
                                            allowDataOverflow: true,
                                            domain: ['auto', (dataMax: number) => Math.min(dataMax, pace.ceiling)],
                                            tickCount: 5,
                                        }}
                                    />
                                </SectionCard>
                                <SectionCard title="Position">
                                    <LineChart
                                        data={position.data}
                                        dataKey="lap"
                                        h={240}
                                        referenceLines={referenceLines}
                                        series={dashRival(position.series, isRivalDashed)}
                                        xAxisProps={{ interval: 'preserveStartEnd' }}
                                        yAxisProps={{
                                            allowDecimals: false,
                                            domain: [1, 'dataMax'],
                                            reversed: true,
                                        }}
                                    />
                                </SectionCard>
                            </SimpleGrid>

                            <div style={{
                                display: 'grid',
                                gap: 16,
                                gridTemplateColumns: isSprint ? '1fr' : '7fr 5fr',
                            }}
                            >
                                <LapTable
                                    driver={driverLaps}
                                    raceFastestMs={raceFastestMs}
                                    rival={rivalLaps}
                                    stopLaps={stopLaps}
                                />
                                {!isSprint && <PitStops race={race} />}
                            </div>
                        </>
                    )
                : (
                        <>
                            <SectionCard title="Lap Times">
                                <Text c="dimmed" fz={13}>Lap data isn&apos;t available for this race.</Text>
                            </SectionCard>
                            {!isSprint && <PitStops race={race} />}
                        </>
                    )}
        </Stack>
    );
};

export const Route = createFileRoute('/seasons/$year/drivers/$driverId/races/$round')({
    component: DriverRacePage,
    params: {
        parse: ({ driverId, round }) => ({ driverId, round: parseRound(round) }),
        stringify: ({ driverId, round }) => ({ driverId, round: String(round) }),
    },
    validateSearch: SearchSchema,
    // eslint-disable-next-line perfectionist/sort-objects -- TanStack Router requires this order.
    loaderDeps: ({ search }): { session: Session } => ({ session: search.session ?? 'race' }),
    // eslint-disable-next-line perfectionist/sort-objects -- TanStack Router requires this order.
    loader: async ({ context, deps, params }) => {
        const { round, year } = params;

        void context.queryClient.prefetchQuery(raceLapsQuery(year, round, deps.session));
        void context.queryClient.prefetchQuery(raceDetailQuery(year, round));

        const race = await context.queryClient.ensureQueryData(driverRaceQuery({
            driverId: params.driverId,
            round,
            session: deps.session,
            year,
        }));
        const sessionLabel = deps.session === 'sprint' ? `${race.raceName} Sprint` : race.raceName;

        return {
            crumbs: [
                { label: String(year), params: { year }, to: '/seasons/$year' },
                { label: race.name, params: { driverId: params.driverId, year }, to: '/seasons/$year/drivers/$driverId' },
                { label: sessionLabel },
            ],
        };
    },
});
