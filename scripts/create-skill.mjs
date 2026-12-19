import fs from 'node:fs';
import path from 'node:path';
import { p } from './lib/paths.mjs';

export function createSkill(name) {
  const dir = p('.agents/skills', `fox-${name}`);
  fs.mkdirSync(dir, { recursive: true });
  const skillFile = path.join(dir, 'SKILL.md');
  if (!fs.existsSync(skillFile)) {
    fs.writeFileSync(
      skillFile,
      `---\nname: fox-${name}\ndescription: Use when <describe the trigger for this skill>.\n---\n\n# fox-${name}\n\n## When to use\n\n_Describe the situation that should trigger this skill._\n\n## Steps\n\n1. \n2. \n3. \n`
    );
  }
  // Symlink into Claude Code's skills dir so it's picked up immediately.
  const claudeLink = p('.claude/skills', `fox-${name}`);
  fs.mkdirSync(p('.claude/skills'), { recursive: true });
  try {
    if (!fs.existsSync(claudeLink)) fs.symlinkSync(dir, claudeLink, 'dir');
  } catch {
    if (!fs.existsSync(claudeLink)) fs.cpSync(dir, claudeLink, { recursive: true });
  }
  return skillFile;
}

export async function installSkill(ownerRepoSkill) {
  const [owner, repo, skillName] = ownerRepoSkill.split('/');
  if (!owner || !repo || !skillName) {
    throw new Error('Usage: fox skill install <owner>/<repo>/<skill-name>');
  }
  const url = `https://raw.githubusercontent.com/${owner}/${repo}/main/${skillName}/SKILL.md`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not fetch ${url} (${res.status})`);
  const text = await res.text();
  const dir = p('.agents/skills', skillName);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'SKILL.md'), text);
  return dir;
}
