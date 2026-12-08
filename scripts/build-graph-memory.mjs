import { p, writeJSONIfChanged } from './lib/paths.mjs';
import fs from 'node:fs';

export function buildGraphMemory() {
  const burrowsDir = p('burrows');
  const repos = fs.existsSync(burrowsDir)
    ? fs.readdirSync(burrowsDir).filter((f) => f.endsWith('.md')).map((f) => f.replace(/\.md$/, ''))
    : [];
  const graph = {
    generated: new Date().toISOString(),
    nodes: repos.map((r) => ({ id: r, type: 'repo' })),
    edges: [],
  };
  writeJSONIfChanged(p('memory/graph.json'), graph);
  return graph;
}
