import type { ReactNode } from 'react';

import { Box, Card, Group, Progress, SimpleGrid, Text } from '@mantine/core';
import { CrownIcon, FlagCheckeredIcon, TimerIcon, TrophyIcon, WrenchIcon } from '@phosphor-icons/react';
import { useSuspenseQuery } from '@tanstack/react-query';

import { CountryFlag } from '#/components/country-flag';
import { GridHeader, SectionCard, TeamBar } from '#/components/f1-ui';
import { seasonCalendarQuery, seasonOverviewQuery } from '#/data/queries';
import { CURRENT_YEAR } from '#/lib/route-params';

import './overview.css';

type RecordStat = { icon: ReactNode; label: string; subtitle: string; value: number };
type StandingsRow = {
    code?: string;
    color: string;
    countryCode: string;
    key: string;
    name: string;
    points: number;
    positionLabel: string;
};
type Total = { label: string; meta: string; value: number };

const STANDINGS_LIMIT = 10;
const STANDINGS_COLUMNS = '35px 19px 35px 1fr 74px 55px';

const TOTALS: Total[] = [
    {
        label: 'Seasons',
        meta: `1950 → ${CURRENT_YEAR}`,
        value: 77,
    },
    {
        label: 'Drivers',
        meta: '34 champions',
        value: 774,
    },
    {
        label: 'Constructors',
        meta: '10 on the grid',
        value: 171,
    },
    {
        label: 'Circuits',
        meta: '34 countries',
        value: 77,
    },
];

const RECORDS: RecordStat[] = [
    {
        icon: <CrownIcon color="var(--gold-500)" size={15} weight="fill" />,
        label: 'WDC',
        subtitle: '🇬🇧 Hamilton · 🇩🇪 Schumacher',
        value: 7,
    },
    {
        icon: <WrenchIcon color="#DC0000" size={15} weight="fill" />,
        label: 'WCC',
        subtitle: '🇮🇹 Scuderia Ferrari',
        value: 16,
    },
    {
        icon: <TrophyIcon color="var(--mantine-primary-color-filled)" size={15} weight="fill" />,
        label: 'Most wins',
        subtitle: '🇬🇧 Lewis Hamilton',
        value: 105,
    },
    {
        icon: <TimerIcon color="var(--teal-500)" size={15} weight="fill" />,
        label: 'Most poles',
        subtitle: '🇬🇧 Lewis Hamilton',
        value: 104,
    },
    {
        icon: <FlagCheckeredIcon color="var(--blue-500)" size={15} weight="fill" />,
        label: 'Most starts',
        subtitle: '🇪🇸 Fernando Alonso',
        value: 416,
    },
];

export const Overview = () => {
    const { data: overview } = useSuspenseQuery(seasonOverviewQuery(CURRENT_YEAR));
    const { data: calendar } = useSuspenseQuery(seasonCalendarQuery(CURRENT_YEAR));

    const drivers = overview.drivers.slice(0, STANDINGS_LIMIT);
    const constructors = overview.constructors.slice(0, STANDINGS_LIMIT);
    const leaderPoints = drivers[0]?.points ?? 0;
    const subtitle = `${CURRENT_YEAR} · after ${calendar.roundsCompleted} of ${calendar.totalRounds} rounds`;

    return (
        <div className="overview-stack">
            <div className="overview-header">
                <div>
                    <div className="overview-eyebrow">FIA Formula 1 World Championship</div>
                    <h1 className="overview-title">Overview</h1>
                    <div className="overview-desc">
                        Every driver, constructor and season since 1950 — plus the story so far in
                        {' '}
                        {CURRENT_YEAR}
                        .
                    </div>
                </div>
                <div className="overview-header-meta">
                    <div className="overview-header-meta-label">Season in progress</div>
                    <div className="overview-header-meta-value">{`${CURRENT_YEAR} · R${calendar.roundsCompleted} / ${calendar.totalRounds}`}</div>
                </div>
            </div>

            <Card className="overview-card">
                <div className="overview-card-head">
                    <div className="overview-card-title">Championship history</div>
                    <div className="overview-card-sub">{`The series at a glance · 1950 → ${CURRENT_YEAR}`}</div>
                </div>
                <div className="overview-totals">
                    {TOTALS.map(total => (
                        <div className="overview-total" key={total.label}>
                            <div className="overview-total-value">{total.value}</div>
                            <div className="overview-total-label">{total.label}</div>
                            <div className="overview-total-meta">{total.meta}</div>
                        </div>
                    ))}
                </div>
                <div className="overview-records-head">All-time records</div>
                <div className="overview-records">
                    {RECORDS.map(record => (
                        <div className="overview-record" key={record.label}>
                            <div className="overview-record-label">
                                {record.icon}
                                {record.label}
                            </div>
                            <div className="overview-record-value">{record.value}</div>
                            <div className="overview-record-sub">{record.subtitle}</div>
                        </div>
                    ))}
                </div>
            </Card>

            <SimpleGrid cols={2} spacing={16}>
                <StandingsCard
                    maxPoints={leaderPoints}
                    rows={drivers.map(driver => ({
                        code: driver.code,
                        color: driver.constructor?.color ?? 'var(--neutral-400)',
                        countryCode: driver.countryCode,
                        key: driver.id,
                        name: driver.name,
                        points: driver.points,
                        positionLabel: driver.positionLabel,
                    }))}
                    subtitle={subtitle}
                    title="Drivers' championship"
                />
                <StandingsCard
                    maxPoints={overview.maxConstructorPoints}
                    rows={constructors.map(team => ({
                        color: team.color,
                        countryCode: team.countryCode,
                        key: `${team.id}-${team.engineId}`,
                        name: team.name,
                        points: team.points,
                        positionLabel: team.positionLabel,
                    }))}
                    subtitle={subtitle}
                    title="Constructors' championship"
                />
            </SimpleGrid>
        </div>
    );
};

type StandingsCardProps = {
    maxPoints: number;
    rows: StandingsRow[];
    subtitle: string;
    title: string;
};

const StandingsCard = ({ maxPoints, rows, subtitle, title }: StandingsCardProps) => (
    <SectionCard isPadded={false} subtitle={subtitle} title={title}>
        <GridHeader columns={STANDINGS_COLUMNS}>
            <span>POS</span>
            <span />
            <span />
            <span />
            <span />
            <span style={{ textAlign: 'right' }}>PTS</span>
        </GridHeader>
        {rows.map((row, index) => (
            <Box className="f1-row f1-grid-row" key={row.key} py={10} style={{ '--cols': STANDINGS_COLUMNS }}>
                <Text c={index === 0 ? 'var(--mantine-primary-color-filled)' : 'dimmed'} ff="monospace" fw={700} fz={13} span>
                    {row.positionLabel}
                </Text>
                <TeamBar color={row.color} size="sm" />
                <CountryFlag
                    aria-hidden
                    code={row.countryCode}
                    height={16}
                    style={{ borderRadius: 2 }}
                    width={24}
                />
                <Group align="baseline" gap={8} miw={0} pr={11} wrap="nowrap">
                    <Text fw={600} fz={13.5} span truncate>{row.name}</Text>
                    {row.code && <Text c="dimmed" ff="monospace" fz={10.5} span>{row.code}</Text>}
                </Group>
                <Progress color={row.color} size={6} value={(row.points / maxPoints) * 100} />
                <Text ff="monospace" fw={700} fz={15} span ta="right">{row.points}</Text>
            </Box>
        ))}
    </SectionCard>
);
