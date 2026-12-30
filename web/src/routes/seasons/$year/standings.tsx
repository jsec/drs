import { Card, SegmentedControl, Stack } from '@mantine/core';
import { useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';

import { DataTable, useDataTable } from '#/components/data-table';
import { seasonCalendarQuery, seasonOverviewQuery } from '#/data/queries';

import { makeConstructorColumns, makeDriverColumns } from './-components/standings-table/columns';

type Tab = 'constructors' | 'drivers';

const TABS: { label: string; value: Tab }[] = [
    { label: 'Drivers', value: 'drivers' },
    { label: 'Constructors', value: 'constructors' },
];

const Standings = () => {
    const { year } = Route.useParams();
    const { data: overview } = useSuspenseQuery(seasonOverviewQuery(year));
    const { data: calendar } = useSuspenseQuery(seasonCalendarQuery(year));
    const [tab, setTab] = useState<Tab>('drivers');

    const driverColumns = makeDriverColumns(year);
    const constructorColumns = makeConstructorColumns(year, overview.maxConstructorPoints);

    const driverTable = useDataTable({ columns: driverColumns, data: overview.drivers });
    const constructorTable = useDataTable({
        columns: constructorColumns,
        data: overview.constructors,
    });

    return (
        <Stack gap={16}>
            <div>
                <h1 className="f1-page-title">Championship Standings</h1>
                <div className="f1-page-description">
                    {`After Round ${calendar.roundsCompleted} of ${calendar.totalRounds} · ${year} season`}
                </div>
            </div>

            <SegmentedControl
                data={TABS}
                onChange={setTab}
                style={{ alignSelf: 'flex-start' }}
                value={tab}
            />

            <Card className="f1-table-card">
                {tab === 'drivers'
                    ? <DataTable table={driverTable.table} />
                    : <DataTable table={constructorTable.table} />}
            </Card>
        </Stack>
    );
};

export const Route = createFileRoute('/seasons/$year/standings')({
    component: Standings,
    loader: async ({ context, params }) => {
        const { year } = params;
        await Promise.all([
            context.queryClient.ensureQueryData(seasonOverviewQuery(year)),
            context.queryClient.ensureQueryData(seasonCalendarQuery(year)),
        ]);

        return {
            crumbs: [
                { label: String(year), params: { year }, to: '/seasons/$year' },
                { label: 'Standings' },
            ],
        };
    },
});
