#!/usr/bin/env node
/**
 * Pre-commit & CI guard enforcing:
 * 1. Global theme rules in src/styles/index.css do not apply high-specificity !important borders
 *    to wrapped / bare text fields (must use :where(...) and exclude .rf-bare-input).
 * 2. Newly added <input> or <textarea> fields inside custom wrappers use .rf-bare-input
 *    (or standard .rf-input / .rf-textarea) so no ugly inner outline appears.
 * 3. Zero sparkle/spark violations in src/.
 */
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const errors = [];

// 1. Validate global index.css input fallback safety
const indexCssPath = path.join(rootDir, 'src/styles/index.css');
if (fs.existsSync(indexCssPath)) {
  const indexCss = fs.readFileSync(indexCssPath, 'utf8');
  if (!indexCss.includes('.rf-bare-input')) {
    errors.push('src/styles/index.css: Missing .rf-bare-input helper rule for borderless wrapped inputs.');
  }
  const lines = indexCss.split('\n');
  lines.forEach((line, idx) => {
    const trimmed = line.trim();
    if (
      (/^\[data-theme="light"\]\s+(input|textarea)\b/.test(trimmed) ||
        /^\[data-theme="light"\]\s+:where\(/.test(trimmed) ||
        /^:root:not\(\[data-theme="dark"\]\)\s+:where\(/.test(trimmed) ||
        /^:root:not\(\[data-theme="dark"\]\)\s+\.rf-(card|modal-content).*?(input|textarea)\b/.test(trimmed)) &&
      !trimmed.startsWith(':where(')
    ) {
      errors.push(
        `src/styles/index.css:${idx + 1}: Global light-theme input/textarea selector must wrap the ENTIRE selector in :where(...) (0 specificity) and exclude .rf-bare-input.`
      );
    }
  });
}

// 2. Inspect staged diff (or unstaged diff if nothing staged) for newly added text fields & sparkles
const getDiff = () => {
  try {
    const staged = execSync('git diff --cached -U5 -- src/', { encoding: 'utf8' });
    if (staged.trim()) return staged;
    return execSync('git diff -U5 -- src/', { encoding: 'utf8' });
  } catch {
    return '';
  }
};

const diff = getDiff();
if (diff) {
  let currentFile = '';
  const fileAddedBlocks = new Map();
  let buf = [];

  for (const line of diff.split('\n')) {
    if (line.startsWith('+++ b/')) {
      currentFile = line.slice(6).trim();
      buf = [];
      fileAddedBlocks.set(currentFile, buf);
      continue;
    }
    if (!currentFile) continue;
    buf.push(line);
  }

  for (const [file, lines] of fileAddedBlocks.entries()) {
    const isTsx = /\.(tsx|jsx)$/.test(file);
    const addedLines = lines.filter(l => l.startsWith('+') && !l.startsWith('+++'));

    // Sparkle rule guard
    for (const l of addedLines) {
      if (/\bSparkles?\b|✨/i.test(l) && !/Zero Sparkles/i.test(l)) {
        errors.push(`${file}: Newly added line violates Zero Sparkles rule -> ${l.slice(1).trim()}`);
      }
    }

    // Text field outline guard on newly added <input or <textarea elements
    if (isTsx) {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        if (!line.startsWith('+') || !/<(input|textarea)\b/.test(line)) continue;

        // Collect opening tag snippet up to closing >
        const tagParts = [];
        for (let j = i; j < Math.min(lines.length, i + 16); j++) {
          const clean = lines[j].replace(/^[ +-]/, '');
          tagParts.push(clean);
          if (/>/.test(clean)) break;
        }
        const tagText = tagParts.join(' ');
        if (/type=["'](checkbox|radio|file|hidden)["']/.test(tagText) || /\bhidden\b/.test(tagText)) {
          continue;
        }

        // Check preceding 3 lines for wrapper containers
        const prevContext = lines
          .slice(Math.max(0, i - 4), i)
          .map(l => l.replace(/^[ +-]/, ''))
          .join(' ');
        const insideCustomWrapper = /className=.*?(wrap|box|head|pill|slot|field|search|composer)/i.test(
          prevContext
        );

        const hasSafeClass = /\b(rf-bare-input|rf-input|rf-textarea|rf-select|rf-auth-input)\b/.test(
          tagText
        );
        const hasInlineBorderless =
          /outline\s*:\s*['"]none['"]/.test(tagText) &&
          /border\s*:\s*(['"]none['"]|['"]0['"]|0\b)/.test(tagText);

        if ((insideCustomWrapper || !/className=/.test(tagText)) && !hasSafeClass && !hasInlineBorderless) {
          errors.push(
            `${file}: Newly added text field inside wrapper/without standard class must include "rf-bare-input" (or .rf-input/.rf-textarea) to prevent ugly inner borders/outlines:\n   ${tagText.slice(0, 140)}...`
          );
        }
      }
    }
  }
}

if (errors.length > 0) {
  console.error('\n[check:inputs] FAILED:\n' + errors.map(e => ` - ${e}`).join('\n') + '\n');
  process.exit(1);
}

console.log('[check:inputs] OK: All global input selectors and newly added text fields pass.');
