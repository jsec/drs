import { Anchor, Breadcrumbs as MantineBreadcrumbs } from '@mantine/core';
import { CaretRightIcon } from '@phosphor-icons/react';
import { Link, useMatches } from '@tanstack/react-router';

export const Breadcrumbs = () => {
    type Crumb = {
        label: string;
        params?: Record<string, string | undefined>;
        to?: string;
    };

    const matches = useMatches();

    const crumbs: Crumb[] = matches.findLast(match => match.loaderData && 'crumbs' in match.loaderData)?.loaderData?.crumbs ?? [];

    return (
        <MantineBreadcrumbs
            fz={13.5}
            miw={0}
            separator={<CaretRightIcon color="var(--neutral-400)" size={11} />}
            style={{ flexWrap: 'nowrap' }}
        >
            {crumbs.map((crumb, index) => {
                const isLast = index === crumbs.length - 1;

                if (!isLast && crumb.to) {
                    return (
                        <Anchor
                            fw={600}
                            inherit
                            key={crumb.to}
                            renderRoot={props => (
                                <Link
                                    params={crumb.params}
                                    to={crumb.to}
                                    {...props}
                                />
                            )}
                            underline="never"
                        >
                            {crumb.label}
                        </Anchor>
                    );
                }

                return (
                    <span key={crumb.to ?? crumb.label} style={{ fontWeight: isLast ? 700 : 600 }}>
                        {crumb.label}
                    </span>
                );
            })}
        </MantineBreadcrumbs>
    );
};
