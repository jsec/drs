import type { ErrorComponentProps } from '@tanstack/react-router';

import { Anchor, Button, Code, Group, Stack, Text, Title } from '@mantine/core';
import { Link } from '@tanstack/react-router';

export const RouteError = ({ error, reset }: ErrorComponentProps) => {
    return (
        <Stack align="center" gap="sm" px="lg" py={40} ta="center">
            <Title fz={24} lts="var(--tracking-tight)" order={2}>Something went wrong</Title>
            <Text c="dimmed" fz="sm" maw="46ch">
                This view failed to load. Retrying may help; if it does not, the data for
                this route is likely unavailable.
            </Text>
            {error instanceof Error && error.message
                ? (
                        <Code
                            bg="var(--color-accent)"
                            block
                            c="dimmed"
                            fz="xs"
                            maw="100%"
                            p="sm"
                            style={{ whiteSpace: 'pre-wrap' }}
                            ta="left"
                        >
                            {error.message}
                        </Code>
                    )
                : null}
            <Group gap="sm" mt="xs">
                <Button onClick={reset} type="button" variant="default">
                    Try again
                </Button>
                <Anchor component={Link} fw={600} fz="sm" to="/">
                    Back to overview
                </Anchor>
            </Group>
        </Stack>
    );
};
