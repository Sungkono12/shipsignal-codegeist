import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Heading, Inline, Lozenge, SectionMessage, Spinner, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const App = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    invoke('getProjectSignal').then(setData).catch((e) => setError(String(e)));
  }, []);
  if (error) return <SectionMessage appearance="error"><Text>{error}</Text></SectionMessage>;
  if (!data) return <Spinner />;
  return (
    <Stack space="space.200">
      <Heading size="large">ShipSignal — project readiness {data.averageScore}/100</Heading>
      <Inline space="space.100">
        <Lozenge appearance="success">Ready: {data.bands.ready}</Lozenge>
        <Lozenge appearance="moved">Risky: {data.bands.risky}</Lozenge>
        <Lozenge appearance="removed">Not ready: {data.bands.blocked + data.bands.critical}</Lozenge>
      </Inline>
      {data.headline && <Text>{data.headline}</Text>}
      {data.commonRisks?.length > 0 && (
        <Stack space="space.050">
          <Heading size="medium">Most common risks</Heading>
          {data.commonRisks.map((r, i) => <Text key={i}>{r.count}× {r.label}</Text>)}
        </Stack>
      )}
      <Heading size="medium">Needs attention first</Heading>
      {data.attention.map((s) => (
        <Stack key={s.key} space="space.050">
          <Text>{s.key} — {s.score}/100 — {s.verdict.label}: {s.summary}</Text>
          {s.nextActions[0] && <Text>Next: {s.nextActions[0]}</Text>}
        </Stack>
      ))}
    </Stack>
  );
};

ForgeReconciler.render(<App />);
