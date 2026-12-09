import { Button, Heading, Text } from '@/components/atoms';

export default function NotFound() {
  return (
    <div className="container section" style={{ display: 'grid', gap: 'var(--space-4)', justifyItems: 'start' }}>
      <Heading level={1} size="3xl">
        Page not found
      </Heading>
      <Text size="lg">This page doesn’t exist or has moved. The heritage sites are still here, though.</Text>
      <Button href="/sites/" iconRight="arrowRight">
        Browse heritage sites
      </Button>
    </div>
  );
}
