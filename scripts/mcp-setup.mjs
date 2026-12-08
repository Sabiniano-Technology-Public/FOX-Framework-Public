import fs from 'node:fs';
import path from 'node:path';
import { p, writeJSON } from './lib/paths.mjs';

const SERVER_PATH = p('mcp/fox-mcp.mjs');

function claudeConfig() {
  return { mcpServers: { fox: { command: 'node', args: [SERVER_PATH] } } };
}

function cursorConfig() {
  return claudeConfig();
}

function rooConfig() {
  return claudeConfig();
}

function continueConfig() {
  return [
    'mcpServers:',
    '  - name: fox',
    '    command: node',
    `    args: ["${SERVER_PATH}"]`,
    '',
  ].join('\n');
}

function codexConfig() {
  return [
    '[mcp_servers.fox]',
    'command = "node"',
    `args = ["${SERVER_PATH}"]`,
    '',
  ].join('\n');
}

function geminiConfig() {
  return claudeConfig();
}

function opencodeConfig() {
  return claudeConfig();
}

const dir = p('mcp/configs');
fs.mkdirSync(dir, { recursive: true });
writeJSON(path.join(dir, 'claude.json'), claudeConfig());
writeJSON(path.join(dir, 'cursor.json'), cursorConfig());
writeJSON(path.join(dir, 'roo-cline.json'), rooConfig());
writeJSON(path.join(dir, 'gemini.json'), geminiConfig());
writeJSON(path.join(dir, 'opencode.json'), opencodeConfig());
fs.writeFileSync(path.join(dir, 'continue.yaml'), continueConfig());
fs.writeFileSync(path.join(dir, 'codex.toml'), codexConfig());

console.log(`FOX MCP client configs written to ${dir}`);
console.log('Copy the relevant file into your AI tool\'s MCP config location, or point it at mcp/fox-mcp.mjs directly.');
