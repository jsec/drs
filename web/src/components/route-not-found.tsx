import { Anchor, Stack, Text, Title } from '@mantine/core';
import { Link } from '@tanstack/react-router';

export const RouteNotFound = () => {
    return (
        <Stack align="center" gap="sm" px="lg" py={40} ta="center">
            <Title fz={24} lts="var(--tracking-tight)" order={2}>Not found</Title>
            <Text c="dimmed" fz="sm" maw="46ch">
                That page does not exist. The link may be out of date, or the season, race
                or driver may not be in the dataset.
            </Text>
            <Anchor component={Link} fw={600} fz="sm" mt="xs" to="/">
                Back to overview
            </Anchor>
        </Stack>
    );
};
