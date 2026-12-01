import { createFileRoute } from '@tanstack/react-router';

import { parseYear } from '#/lib/route-params';

export const Route = createFileRoute('/seasons/$year')({
    params: {
        parse: ({ year }) => ({ year: parseYear(year) }),
        stringify: ({ year }) => ({ year: String(year) }),
    },
});
