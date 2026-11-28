import { LineChart } from '@mantine/charts';
import { Box, Group, SimpleGrid, Stack, Text } from '@mantine/core';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';

import type { DriverSeasonRace } from '#/lib/api/drivers';

import { GridHeader, MiniStat, SectionCard } from '#/components/f1-ui';
import { driverSeasonQuery } from '#/data/queries';
import { formatPosition, isNumericPosition } from '#/lib/format';
import { parseYear } from '#/lib/route-params';

const COLUMNS = '44px 1fr 70px 70px 70px 60px';
const SPRINT_COLUMNS = `${COLUMNS} 80px`;

function raceStatus(race: DriverSeasonRace): [label: string, color: string] {
    if (race.statusCategory !== 'finished' || race.position === null) {
        const label = isNumericPosition(race.positionLabel) ? 'DNF' : race.positionLabel;

        return [label, 'var(--mantine-primary-color-filled)'];
    }

    if (race.position === 1) {
        return ['WIN', 'var(--gold-500)'];
    }

    if (race.position <= 3) {
        return ['PODIUM', 'var(--silver-500)'];
    }

    if (race.points > 0) {
        return ['POINTS', 'var(--green-500)'];
    }

    return ['—', 'var(--neutral-400)'];
}

const DriverSeason = () => {
    const { driverId, year } = Route.useParams();
    const { data: driver } = useSuspenseQuery(driverSeasonQuery(Number(year), driverId));
    const color = driver.constructor.color;
    const hasSprints = driver.races.some(race => race.sprint !== null);
    const columns = hasSprints ? SPRINT_COLUMNS : COLUMNS;
    const carNumber = driver.carNumber === null ? '–' : `#${driver.carNumber}`;
    const lowestPosition = Math.max(...driver.races.flatMap(race => [race.position ?? 1, race.grid ?? 1]));
    const positionTicks = [1];

    for (let tick = 5; tick <= lowestPosition; tick += 5) {
        positionTicks.push(tick);
    }

    return (
        <Stack gap={16}>
            <Group
                className="f1-team-hero"
                gap={24}
                pos="relative"
                px={28}
                py={24}
                style={{ '--hero-color': color, 'overflow': 'hidden' }}
                wrap="nowrap"
            >
                <Box
                    ff="var(--mantine-font-family-headings)"
                    fw={700}
                    fz={140}
                    opacity={0.18}
                    pos="absolute"
                    right={24}
                    style={{ lineHeight: 0.8, transform: 'translateY(-50%)' }}
                    top="50%"
                >
                    {driver.carNumber}
                </Box>
                <Group
                    fw={700}
                    fz={24}
                    h={78}
                    justify="center"
                    style={{
                        background: 'rgba(255,255,255,.18)',
                        border: '2px solid rgba(255,255,255,.5)',
                        borderRadius: '50%',
                        flexShrink: 0,
                    }}
                    w={78}
                    wrap="nowrap"
                >
                    {driver.code}
                </Group>
                <Box pr={130} style={{ zIndex: 1 }}>
                    <Box fw={700} fz={12} lts="1px" opacity={0.85}>
                        {`${driver.constructor.name} · ${carNumber}`}
                    </Box>
                    <Box
                        className="f1-display"
                        fw={700}
                        fz={30}
                        style={{ whiteSpace: 'nowrap' }}
                    >
                        {driver.name}
                    </Box>
                    <Box fz={13} opacity={0.9}>
                        {`${driver.country} · Championship ${formatPosition(driver.position)}`}
                    </Box>
                </Box>
            </Group>

            <SimpleGrid cols={6} spacing={8}>
                <MiniStat label="POINTS" value={driver.points} />
                <MiniStat label="WINS" value={driver.wins} />
                <MiniStat label="PODIUMS" value={driver.podiums} />
                <MiniStat label="POLES" value={driver.poles} />
                <MiniStat label="STANDING" value={formatPosition(driver.position)} />
                <MiniStat label="CAR NO." value={carNumber} />
            </SimpleGrid>

            <SectionCard title="Grid vs Finish">
                <LineChart
                    connectNulls={false}
                    data={driver.races.map(race => ({
                        Finish: race.position,
                        Grid: race.grid,
                        round: `R${race.round}`,
                    }))}
                    dataKey="round"
                    h={240}
                    series={[
                        { color, name: 'Finish' },
                        { color: 'var(--neutral-400)', name: 'Grid', strokeDasharray: '4 4' },
                    ]}
                    valueFormatter={value => `P${value}`}
                    withLegend
                    xAxisProps={{ interval: 0 }}
                    yAxisProps={{
                        domain: [1, lowestPosition],
                        reversed: true,
                        ticks: positionTicks,
                    }}
                />
            </SectionCard>

            <SectionCard isPadded={false} title="Race-by-Race Results">
                <GridHeader columns={columns}>
                    <span>RND</span>
                    <span>GRAND PRIX</span>
                    <span style={{ textAlign: 'center' }}>GRID</span>
                    <span style={{ textAlign: 'center' }}>FINISH</span>
                    <span style={{ textAlign: 'center' }}>STATUS</span>
                    <span style={{ textAlign: 'right' }}>PTS</span>
                    {hasSprints && <span style={{ textAlign: 'right' }}>SPR</span>}
                </GridHeader>
                {driver.races.map((race) => {
                    const [status, statusColor] = raceStatus(race);

                    return (
                        <Link
                            className="f1-row f1-grid-row"
                            key={race.round}
                            params={{
                                driverId,
                                round: String(race.round),
                                year,
                            }}
                            style={{ '--cols': columns }}
                            to="/seasons/$year/drivers/$driverId/races/$round"
                        >
                            <Text c="dimmed" className="f1-num" fw={700} inherit span>{race.round}</Text>
                            <Text fw={600} fz={13} inherit span>{race.name}</Text>
                            <Text c="dimmed" className="f1-num" inherit span ta="center">{race.grid ?? '–'}</Text>
                            <Text className="f1-num f1-display" fw={700} inherit span ta="center">{race.positionLabel}</Text>
                            <Text c={statusColor} fw={700} fz={11} inherit span ta="center">{status}</Text>
                            <Text className="f1-num" fw={700} inherit span ta="right">{race.points > 0 ? race.points : '–'}</Text>
                            {hasSprints && (
                                <Text c="dimmed" className="f1-num" inherit span ta="right">
                                    {race.sprint ? `${formatPosition(race.sprint.positionLabel)} · ${race.sprint.points}` : '–'}
                                </Text>
                            )}
                        </Link>
                    );
                })}
            </SectionCard>
        </Stack>
    );
};

export const Route = createFileRoute('/seasons/$year/drivers/$driverId/')({
    component: DriverSeason,
    loader: async ({ context, params }) => {
        const year = parseYear(params.year);
        const driver = await context.queryClient.ensureQueryData(driverSeasonQuery(year, params.driverId));

        return {
            crumbs: [
                { label: params.year, params: { year: params.year }, to: '/seasons/$year' },
                { label: driver.name },
            ],
        };
    },
});
