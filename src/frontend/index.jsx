import React, { useEffect, useState } from 'react';
import ForgeReconciler, { Heading, Inline, Lozenge, SectionMessage, Spinner, Stack, Text } from '@forge/react';
import { invoke } from '@forge/bridge';

const BAND_APPEARANCE = { ready: 'success', risky: 'moved', blocked: 'removed', critical: 'removed', done: 'default' };

const App = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  useEffect(() => {
    invoke('getShipSignal').then(setData).catch((e) => setError(String(e)));
  }, []);
  if (error) return <SectionMessage appearance="error"><Text>{error}</Text></SectionMessage>;
  if (!data) return <Spinner />;
  return (
    <Stack space="space.150">
      <Inline space="space.100" alignBlock="center">
        <Heading size="medium">{data.score}/100</Heading>
        <Lozenge appearance={BAND_APPEARANCE[data.verdict.band]}>{data.verdict.label}</Lozenge>
      </Inline>
      <Text>{data.verdict.line}</Text>
      <Text>Confidence: {data.confidence}{data.owner ? ` · Owner: ${data.owner}` : ' · No owner'}{data.dueDate ? ` · Due: ${data.dueDate}` : ''}</Text>
      {data.topRisk && <Text>Top risk: {data.topRisk}</Text>}
      {data.topStrength && <Text>Strongest signal: {data.topStrength}</Text>}
      {data.nextActions.length > 0 && (
        <Stack space="space.050">
          <Heading size="xsmall">Do this next</Heading>
          {data.nextActions.map((a, i) => (
            <Text key={i}>{i + 1}. {a}</Text>
          ))}
        </Stack>
      )}
      <Stack space="space.050">
        <Heading size="xsmall">Why</Heading>
        {data.signals.map((s, i) => (
          <Text key={i}>{s.points > 0 ? '+' : ''}{s.points} — {s.label}</Text>
        ))}
      </Stack>
    </Stack>
  );
};

ForgeReconciler.render(<App />);
