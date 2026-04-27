import fs from 'node:fs';
import path from 'node:path';

const input = await readStdin();
const event = parseJson(input);

if (!event) {
  allow();
}

const toolName = findToolName(event);

if (!isMutatingTool(toolName)) {
  allow();
}

const candidatePaths = collectCandidatePaths(event);
const repoRoot = findFirstOpenSpecRepo(candidatePaths);

if (!repoRoot) {
  allow();
}

if (targetsOnlyArtifacts(candidatePaths, repoRoot)) {
  allow();
}

const analysis = analyzeOpenSpecState(repoRoot);

if (!analysis.hasActiveChanges) {
  allow();
}

if (analysis.hasApplyReadyChange) {
  allow();
}

ask('This repo has an active OpenSpec change that is not apply-ready. Route the work through OpenSpec DDD or finish proposal, specs, design, and tasks before editing product code.');

function readStdin() {
  return new Promise(resolve => {
    let raw = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => {
      raw += chunk;
    });
    process.stdin.on('end', () => resolve(raw));
    process.stdin.resume();
  });
}

function parseJson(raw) {
  if (!raw || !raw.trim()) {
    return {};
  }

  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function findToolName(value) {
  let result = '';

  walk(value, (key, current) => {
    if (result || typeof current !== 'string') {
      return;
    }

    if (key && /tool(name)?/i.test(key)) {
      result = current;
    }
  });

  return result;
}

function isMutatingTool(toolName) {
  if (!toolName) {
    return false;
  }

  return /(apply_patch|create_file|edit_notebook_file|edit|write|rename|delete)/i.test(toolName);
}

function collectCandidatePaths(value) {
  const paths = new Set([process.cwd()]);
  const pathKeys = /^(cwd|workspace(folder)?|filePath|dirPath|path)$/i;

  walk(value, (key, current) => {
    if (typeof current !== 'string') {
      return;
    }

    if (key && pathKeys.test(key)) {
      paths.add(normalizeCandidate(current));
    }
  });

  return [...paths].filter(Boolean);
}

function normalizeCandidate(value) {
  if (!value) {
    return '';
  }

  const trimmed = value.replace(/^file:\/\//, '');

  if (!path.isAbsolute(trimmed)) {
    return path.resolve(process.cwd(), trimmed);
  }

  return trimmed;
}

function findFirstOpenSpecRepo(candidatePaths) {
  for (const candidatePath of candidatePaths) {
    const start = fs.existsSync(candidatePath) && fs.statSync(candidatePath).isDirectory() ? candidatePath : path.dirname(candidatePath);
    const repoRoot = findOpenSpecRoot(start);

    if (repoRoot) {
      return repoRoot;
    }
  }

  return '';
}

function findOpenSpecRoot(startPath) {
  let current = startPath;

  while (current && current !== path.dirname(current)) {
    if (fs.existsSync(path.join(current, 'openspec'))) {
      return current;
    }

    current = path.dirname(current);
  }

  return '';
}

function targetsOnlyArtifacts(candidatePaths, repoRoot) {
  const artifactRoots = [path.join(repoRoot, 'openspec'), path.join(repoRoot, '.github', 'plugins', 'openspec-workflow'), path.join(repoRoot, '.github', 'instructions')];

  const relevant = candidatePaths.filter(candidatePath => candidatePath.startsWith(repoRoot));

  if (relevant.length === 0) {
    return false;
  }

  return relevant.every(candidatePath => artifactRoots.some(root => candidatePath.startsWith(root)));
}

function analyzeOpenSpecState(repoRoot) {
  const changesDir = path.join(repoRoot, 'openspec', 'changes');

  if (!fs.existsSync(changesDir)) {
    return { hasActiveChanges: false, hasApplyReadyChange: false };
  }

  const activeChanges = fs
    .readdirSync(changesDir, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name !== 'archive' && !entry.name.startsWith('.'))
    .map(entry => path.join(changesDir, entry.name));

  const hasApplyReadyChange = activeChanges.some(changeDir => isApplyReady(changeDir));

  return {
    hasActiveChanges: activeChanges.length > 0,
    hasApplyReadyChange
  };
}

function isApplyReady(changeDir) {
  const proposal = path.join(changeDir, 'proposal.md');
  const design = path.join(changeDir, 'design.md');
  const tasks = path.join(changeDir, 'tasks.md');
  const specsDir = path.join(changeDir, 'specs');

  if (!fs.existsSync(proposal) || !fs.existsSync(design) || !fs.existsSync(tasks) || !fs.existsSync(specsDir)) {
    return false;
  }

  const specFiles = fs.readdirSync(specsDir, { withFileTypes: true }).filter(entry => entry.isFile() && entry.name.endsWith('.md'));

  return specFiles.length > 0;
}

function walk(value, visit, key = '') {
  if (Array.isArray(value)) {
    for (const item of value) {
      walk(item, visit, key);
    }

    return;
  }

  if (!value || typeof value !== 'object') {
    visit(key, value);
    return;
  }

  for (const [childKey, childValue] of Object.entries(value)) {
    visit(childKey, childValue);
    walk(childValue, visit, childKey);
  }
}

function allow() {
  console.log(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'allow',
        permissionDecisionReason: 'OpenSpec guardrail not triggered.'
      }
    })
  );
  process.exit(0);
}

function ask(reason) {
  console.log(
    JSON.stringify({
      systemMessage: reason,
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: 'ask',
        permissionDecisionReason: reason
      }
    })
  );
  process.exit(0);
}
