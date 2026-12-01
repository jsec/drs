import type { ReactNode } from 'react';

import { Avatar, Box, Card, Group, Text } from '@mantine/core';
import { TrophyIcon } from '@phosphor-icons/react';

import './f1-ui.css';

const AVATAR_SIZE = { lg: 44, md: 30 } as const;
const AVATAR_FONT_RATIO = 0.36;
const BAR_SIZE = {
    lg: { height: 26, width: 4 },
    md: { height: 24, width: 4 },
    sm: { height: 20, width: 4 },
    square: { height: 14, width: 14 },
    wide: { height: 30, width: 10 },
} as const;

export const DriverAvatar = ({
    code,
    color,
    size = 'md',
}: {
    code: string;
    color: string;
    size?: keyof typeof AVATAR_SIZE;
}) => {
    const diameter = AVATAR_SIZE[size];

    return (
        <Avatar
            color={color}
            size={diameter}
            styles={{ placeholder: { fontSize: diameter * AVATAR_FONT_RATIO } }}
            variant="filled"
        >
            {code}
        </Avatar>
    );
};

export const GridHeader = ({
    children,
    columns,
    px = 18,
}: {
    children: ReactNode;
    columns: string;
    px?: number;
}) => {
    return (
        <Box
            className="f1-column-header"
            display="grid"
            pb={8}
            px={px}
            style={{ gridTemplateColumns: columns }}
        >
            {children}
        </Box>
    );
};

export const MiniStat = ({ label, value }: { label: string; value: ReactNode }) => {
    return (
        <Card className="f1-mini-stat">
            <div className="f1-num f1-display f1-mini-stat-value">
                {value}
            </div>
            <div className="f1-mini-stat-label">
                {label}
            </div>
        </Card>
    );
};

export const SectionCard = ({
    action,
    children,
    isPadded = true,
    subtitle,
    title,
}: {
    action?: ReactNode;
    children: ReactNode;
    isPadded?: boolean;
    subtitle?: string;
    title: string;
}) => {
    return (
        <Card>
            <Group align="flex-start" gap="md" justify="space-between" px={18} py={15} wrap="nowrap">
                <div>
                    <Text fw={700} fz={15}>{title}</Text>
                    {subtitle && <Text c="dimmed" fz={12}>{subtitle}</Text>}
                </div>
                {action}
            </Group>
            <div className="f1-section-card-body" data-flush={!isPadded}>
                {children}
            </div>
        </Card>
    );
};

export const StatCard = ({
    accent,
    icon,
    label,
    sub,
    value,
}: {
    accent: string;
    icon: ReactNode;
    label: string;
    sub: string;
    value: ReactNode;
}) => {
    return (
        <Card className="f1-stat-card">
            <div className="f1-stat-card-label-row">
                <span className="f1-stat-card-icon" style={{ color: accent }}>{icon}</span>
                <span className="f1-stat-card-label">
                    {label}
                </span>
            </div>
            <div className="f1-num f1-display f1-stat-card-value">
                {value}
            </div>
            <div className="f1-stat-card-sub">
                {sub}
            </div>
        </Card>
    );
};

export const TeamBar = ({
    color,
    size = 'lg',
}: {
    color: string;
    size?: keyof typeof BAR_SIZE;
}) => {
    return (
        <div
            style={{
                background: color,
                borderRadius: 3,
                flexShrink: 0,
                height: BAR_SIZE[size].height,
                width: BAR_SIZE[size].width,
            }}
        />
    );
};

export const TrophyCount = ({ count }: { count: number }) => {
    if (count <= 0) {
        return null;
    }

    return (
        <span className="f1-trophy-count" style={{ fontSize: 13 }}>
            <TrophyIcon size={12} weight="fill" />
            {count}
        </span>
    );
};
