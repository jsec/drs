import { Card, SegmentedControl, TextInput } from '@mantine/core';
import { MagnifyingGlassIcon } from '@phosphor-icons/react';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import type { DriverShortSummary } from '#/lib/api/drivers';

import { DataTable, SortSearchSchema, useDataTable, useUrlSorting } from '#/components/data-table';
import { DriverShortSummaryListSchema } from '#/lib/api/drivers';
import { api } from '#/lib/query/api';

import { columns, matchesSearch } from './-components/drivers-table/columns';

const CategorySchema = z.enum(['active', 'all', 'champions']);

type Category = z.infer<typeof CategorySchema>;

const CATEGORIES: { label: string; value: Category }[] = [
    { label: 'All drivers', value: 'all' },
    { label: 'World Champions', value: 'champions' },
    { label: 'Active', value: 'active' },
];

const listDriversQuery = queryOptions({
    queryFn: () => api.get('drivers').json(DriverShortSummaryListSchema),
    queryKey: ['drivers'],
});

const CATEGORY_FILTERS = {
    active: (driver: DriverShortSummary) => driver.isActive,
    all: () => true,
    champions: (driver: DriverShortSummary) => driver.championships > 0,
} satisfies Record<Category, (driver: DriverShortSummary) => boolean>;

const DriversIndex = () => {
    const { data: drivers } = useSuspenseQuery(listDriversQuery);
    const { category = 'all' } = Route.useSearch();
    const navigate = Route.useNavigate();
    const { onSortingChange, sorting } = useUrlSorting();

    const { search, setSearch, table } = useDataTable({
        columns,
        data: drivers.filter(driver => CATEGORY_FILTERS[category](driver)),
        filter: matchesSearch,
        onSortingChange,
        sorting,
    });

    return (
        <div className="f1-page-stack">
            <div>
                <h1 className="f1-page-title">Drivers</h1>
                <div className="f1-page-description">
                    {'All-time index · career statistics across every season · '}
                    <strong>{table.getRowModel().rows.length}</strong>
                    {` of ${drivers.length} shown`}
                </div>
            </div>

            <div className="f1-toolbar">
                <TextInput
                    leftSection={<MagnifyingGlassIcon size={15} />}
                    onChange={event => setSearch(event.currentTarget.value)}
                    placeholder="Search name or code…"
                    value={search}
                    w={260}
                />

                <SegmentedControl
                    data={CATEGORIES}
                    onChange={value => void navigate({
                        search: previous => ({
                            ...previous,
                            category: value,
                        }),
                    })}
                    value={category}
                />
            </div>

            <Card className="f1-table-card">
                <DataTable table={table} />
            </Card>
        </div>
    );
};

export const Route = createFileRoute('/drivers/')({
    component: DriversIndex,
    validateSearch: SortSearchSchema.extend({
        category: CategorySchema.optional().catch(undefined),
    }),
    // eslint-disable-next-line perfectionist/sort-objects -- TanStack Router requires this order.
    loader: async ({ context }) => {
        await context.queryClient.ensureQueryData(listDriversQuery);

        return { crumbs: [{ label: 'Drivers' }] };
    },
});
