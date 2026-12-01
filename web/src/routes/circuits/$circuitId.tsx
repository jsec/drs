import { Anchor, Box, SimpleGrid, Stack, Text } from '@mantine/core';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute, Link } from '@tanstack/react-router';

import { CareerHero } from '#/components/career-hero';
import { GridHeader, MiniStat, SectionCard } from '#/components/f1-ui';
import { CircuitSummarySchema } from '#/lib/api/circuits';
import { api } from '#/lib/query/api';

import { CircuitLayout } from './-components/circuit-layout';

const RACE_COLUMNS = '110px 1fr 200px';
const RACE_ROW_STYLE = {
    '--cols': RACE_COLUMNS,
    'padding': '11px 20px',
};

const circuitSummaryQuery = (circuitId: string) =>
    queryOptions({
        queryFn: () => api.get(`circuits/${circuitId}`).json(CircuitSummarySchema),
        queryKey: ['circuit-summary', circuitId],
    });

const year = (date: null | string) => date?.slice(0, 4) ?? '—';

const CircuitDetail = () => {
    const { circuitId } = Route.useParams();
    const { data: circuit } = useSuspenseQuery(circuitSummaryQuery(circuitId));

    const years = `${year(circuit.firstRace.date)}-${year(circuit.lastRace.date)}`;

    return (
        <Stack gap={16}>
            <CareerHero
                color="var(--mantine-primary-color-filled)"
                countryCode={circuit.countryCode}
                mark={<CircuitLayout layoutId={circuit.layoutId} name={circuit.name} size={46} />}
                subtitle={`${circuit.country} · ${years} · Circuit summary`}
                title={circuit.name}
            />

            <SimpleGrid cols={4} spacing={8}>
                <MiniStat label="GRANDS PRIX" value={circuit.raceCount} />
                <MiniStat label="TURNS" value={circuit.turns} />
                <MiniStat label="FIRST RACE" value={year(circuit.firstRace.date)} />
                <MiniStat label="LAST RACE" value={year(circuit.lastRace.date)} />
            </SimpleGrid>

            <SectionCard
                action={<Text c="dimmed" fz={12}>Every Grand Prix held at this circuit</Text>}
                isPadded={false}
                title="Races"
            >
                <GridHeader columns={RACE_COLUMNS} px={20}>
                    <span>DATE</span>
                    <span>GRAND PRIX</span>
                    <span>WINNER</span>
                </GridHeader>
                {circuit.races.map((race) => {
                    const cells = (
                        <>
                            <Text c="dimmed" className="f1-num" fz={12.5} inherit span>
                                {race.date ?? '—'}
                            </Text>
                            <Text fw={600} fz={13.5} inherit span>{race.name}</Text>
                            <Text c="dimmed" fz={12.5} inherit span>
                                {race.winnerName}
                            </Text>
                        </>
                    );

                    if (!race.completed) {
                        return (
                            <div className="f1-grid-row" key={race.raceId} style={RACE_ROW_STYLE}>
                                {cells}
                            </div>
                        );
                    }

                    return (
                        <Link
                            className="f1-row f1-grid-row"
                            key={race.raceId}
                            params={{
                                round: race.round,
                                year: race.season,
                            }}
                            style={RACE_ROW_STYLE}
                            to="/seasons/$year/races/$round"
                        >
                            {cells}
                        </Link>
                    );
                })}
            </SectionCard>

            <Box c="dimmed" fz={11.5}>
                Circuit layouts from
                {' '}
                <Anchor
                    c="inherit"
                    href="https://github.com/f1db/f1db"
                    inherit
                    rel="noreferrer"
                    target="_blank"
                    underline="always"
                >
                    f1db
                </Anchor>
                , licensed under CC BY 4.0.
            </Box>
        </Stack>
    );
};

export const Route = createFileRoute('/circuits/$circuitId')({
    component: CircuitDetail,
    loader: async ({ context, params }) => {
        const summary = await context.queryClient.ensureQueryData(
            circuitSummaryQuery(params.circuitId),
        );

        return {
            crumbs: [{ label: 'Circuits', to: '/circuits' }, { label: summary.name }],
        };
    },
});
