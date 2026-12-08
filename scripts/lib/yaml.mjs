// Minimal, dependency-free YAML reader/writer covering the subset FOX needs:
// nested maps, scalar values, inline [a, b, c] lists, and comments.
// This is NOT a general-purpose YAML parser — it exists so FOX never needs
// `npm install js-yaml`. Keep fox.config.yaml and similar files simple.

function parseScalar(raw) {
  let v = raw.trim();
  if (v === '') return '';
  if (v === 'null' || v === '~') return null;
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+$/.test(v)) return parseInt(v, 10);
  if (/^-?\d+\.\d+$/.test(v)) return parseFloat(v);
  if (
    (v.startsWith('"') && v.endsWith('"')) ||
    (v.startsWith("'") && v.endsWith("'"))
  ) {
    return v.slice(1, -1);
  }
  if (v.startsWith('[') && v.endsWith(']')) {
    const inner = v.slice(1, -1).trim();
    if (inner === '') return [];
    return inner.split(',').map((s) => parseScalar(s.trim()));
  }
  return v;
}

function stripComment(line) {
  // Strip ` # comment` but not `#` inside quotes.
  let inQuote = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuote) {
      if (ch === inQuote) inQuote = null;
    } else if (ch === '"' || ch === "'") {
      inQuote = ch;
    } else if (ch === '#' && (i === 0 || line[i - 1] === ' ')) {
      return line.slice(0, i);
    }
  }
  return line;
}

export function parseYAML(text) {
  const lines = text
    .split('\n')
    .map((l) => stripComment(l).replace(/\s+$/, ''))
    .filter((l) => l.trim() !== '' && l.trim() !== '---');

  const root = {};
  const stack = [{ indent: -1, node: root }];

  for (const rawLine of lines) {
    const indent = rawLine.length - rawLine.trimStart().length;
    const line = rawLine.trim();

    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1].node;

    if (line.startsWith('- ')) {
      const value = parseScalar(line.slice(2));
      const frame = stack[stack.length - 1];
      // Block list under a `key:` line: the `key:` handler pushed an empty
      // object frame for it. Convert that slot into an array the first
      // time we see a `- item` beneath it. (Previously these items were
      // dropped and the key collapsed to '' — caught by test/yaml.test.mjs.)
      if (frame.parentNode && frame.parentKey !== undefined) {
        const slot = frame.parentNode[frame.parentKey];
        if (!Array.isArray(slot)) {
          if (slot && typeof slot === 'object' && Object.keys(slot).length > 0) continue; // mixed map/list: unsupported, ignore
          frame.parentNode[frame.parentKey] = [];
        }
        frame.parentNode[frame.parentKey].push(value);
        continue;
      }
      // Fallback: list item at the same indent as its key (`key:\n- item`).
      const key = frame.lastKey;
      if (key) {
        if (!Array.isArray(parent[key])) parent[key] = [];
        parent[key].push(value);
      }
      continue;
    }

    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    const rest = line.slice(colonIdx + 1).trim();

    if (rest === '' || rest === '|' || rest === '>') {
      const node = {};
      parent[key] = node;
      stack[stack.length - 1].lastKey = key;
      stack.push({ indent, node, parentNode: parent, parentKey: key });
    } else {
      parent[key] = parseScalar(rest);
      stack[stack.length - 1].lastKey = key;
    }
  }

  collapseEmptyObjects(root);
  return root;
}

// A `key:` line with nothing after the colon is ambiguous: it could be the
// start of a nested map, a block list (`- item` lines following), or simply
// an intentionally empty string value. We parse it optimistically as a
// nested object, then collapse any that turned out to have no children back
// into an empty string, since that's what FOX's own config files mean by it.
function collapseEmptyObjects(node) {
  if (!node || typeof node !== 'object' || Array.isArray(node)) return;
  for (const key of Object.keys(node)) {
    const value = node[key];
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      if (Object.keys(value).length === 0) {
        node[key] = '';
      } else {
        collapseEmptyObjects(value);
      }
    }
  }
}

function stringifyValue(v) {
  if (v === null || v === undefined) return 'null';
  if (typeof v === 'boolean' || typeof v === 'number') return String(v);
  if (Array.isArray(v)) {
    if (v.every((x) => typeof x !== 'object')) {
      return `[${v.map((x) => stringifyScalarForList(x)).join(', ')}]`;
    }
  }
  if (typeof v === 'string') {
    if (v === '' || /[:#]/.test(v) === false) return v;
    return `"${v.replace(/"/g, '\\"')}"`;
  }
  return String(v);
}

function stringifyScalarForList(v) {
  if (typeof v === 'string') return v;
  return String(v);
}

export function stringifyYAML(obj, indent = 0) {
  const pad = '  '.repeat(indent);
  let out = '';
  for (const [key, value] of Object.entries(obj)) {
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      out += `${pad}${key}:\n${stringifyYAML(value, indent + 1)}`;
    } else {
      out += `${pad}${key}: ${stringifyValue(value)}\n`;
    }
  }
  return out;
}
