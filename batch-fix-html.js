#!/usr/bin/env node

/**
 * Batch Fix HTML Templates
 *
 * Processes all .php files in backend/tool_html/ and applies the following fixes:
 * 1. Ensures DOCTYPE html, <html lang="th">, and <meta charset="utf-8"> + viewport.
 * 2. Adds <label> for every <input>/<select> using existing id.
 * 3. Wraps content in <main id="content" role="main">.
 * 4. Removes references to loading.gif and favicon.ico.
 *
 * Requires: npm install cheerio
 *
 * Usage: node batch-fix-html.js
 */

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const BASE_DIR = __dirname;
const TOOL_HTML_DIR = path.join(BASE_DIR, 'backend', 'tool_html');

// Check if directory exists; if not, treat as no files (fetch pending)
let files = [];
if (fs.existsSync(TOOL_HTML_DIR)) {
  files = fs.readdirSync(TOOL_HTML_DIR)
    .filter(f => f.toLowerCase().endsWith('.php'));
} else {
  console.warn(`⚠️ Directory not found: ${TOOL_HTML_DIR}. Expected after fetch. No files processed.`);
}

// Only process if at least 50 files present (fetch expected ~70)
if (files.length < 50) {
  console.warn(`⚠️ Only ${files.length} PHP files found. Expected >50. Fetch may still be in progress. No files processed.`);
  console.log('Run this script again once the files are fetched.');
} else {
  console.log(`Found ${files.length} PHP files. Starting batch fix...`);
}

const changedFiles = [];
let totalProcessed = 0;
let totalChanged = 0;
let totalErrors = 0;

// Only run processing loop if we have enough files
if (files.length >= 50) {
  files.forEach(file => {
    const filePath = path.join(TOOL_HTML_DIR, file);
    let originalContent;
    try {
      originalContent = fs.readFileSync(filePath, 'utf8');
    } catch (e) {
      console.error(`Error reading ${file}: ${e.message}`);
      totalErrors++;
      return;
    }

    // 1. Preserve PHP code blocks by replacing with placeholders
    const phpBlocks = [];
    let htmlContent = originalContent.replace(/(<\?(?:php|=)?[\s\S]*?\?>)/g, (match, phpCode) => {
      phpBlocks.push(phpCode);
      return `___PHP_PLACEHOLDER_${phpBlocks.length - 1}___`;
    });

    // 2. Parse HTML with Cheerio
    const $ = cheerio.load(htmlContent, {
      decodeEntities: false,
    });

    // 3. Ensure <html lang="th">
    $('html').attr('lang', 'th');

    // 4. Ensure <head> element exists
    let $head = $('head');
    if ($head.length === 0) {
      if ($('body').length > 0) {
        $('body').before('<head></head>');
      } else if ($('html').length > 0) {
        $('html').prepend('<head></head>');
      }
      $head = $('head');
    }

    // 5. Add charset meta if missing
    if (!$head.find('meta[charset="utf-8"], meta[charset="utf8"], meta[charset="UTF-8"]').length) {
      $head.prepend('<meta charset="utf-8">');
    }

    // 6. Add viewport meta if missing
    if (!$head.find('meta[name="viewport"]').length) {
      $head.append('<meta name="viewport" content="width=device-width, initial-scale=1">');
    }

    // 7. Add <label> for inputs/selects with an id
    $('input[id], select[id]').each((i, el) => {
      const $el = $(el);
      const id = $el.attr('id');
      if (!id) return;

      // Skip if a label for this id already exists
      if ($(`label[for="${id}"]`).length > 0) return;

      // Determine label text
      let labelText = '';
      const placeholder = $el.attr('placeholder');
      const name = $el.attr('name');
      if (placeholder) {
        labelText = placeholder;
      } else if (name) {
        labelText = name.replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      } else {
        labelText = id.replace(/[-_]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      }

      const $label = $('<label>', { for: id, text: labelText });
      $el.before($label);
    });

    // 8. Wrap content in <main id="content" role="main">
    let $main = $('main');
    if ($main.length === 0) {
      // No existing main: wrap all body children in a new main
      const $newMain = $('<main>', { id: 'content', role: 'main' });
      $('body').children().each((i, child) => {
        $newMain.append($(child));
      });
      $('body').empty().append($newMain);
      $main = $newMain;
    } else {
      // Ensure first main has required attributes
      $main.first().attr({ id: 'content', role: 'main' });
    }

    // 9. Remove 404 references
    $('img[src*="loading.gif"]').remove();
    $('link[href*="favicon.ico"]').remove();

    // 10. Serialize back to string
    let newHtml = $.html();

    // 11. Restore PHP blocks
    phpBlocks.forEach((php, index) => {
      const placeholder = `___PHP_PLACEHOLDER_${index}___`;
      newHtml = newHtml.split(placeholder).join(php);
    });

    // 12. Ensure DOCTYPE is present and exactly <!DOCTYPE html>
    newHtml = newHtml.replace(/^<!DOCTYPE[^>]*>\s*/i, '');
    newHtml = '<!DOCTYPE html>\n' + newHtml;

    // 13. Ensure <html> has lang attribute (set to th)
    newHtml = newHtml.replace(/<html(\s[^>]*)?>/i, (match, attrs) => {
      if (/lang\s*=\s*(['"])/.test(attrs)) {
        return match.replace(/lang\s*=\s*(['"])[^'"]*\1/i, 'lang="th"');
      } else {
        const extra = attrs ? attrs.trim() : '';
        return '<html lang="th"' + (extra ? ' ' + extra : '') + '>';
      }
    });

    // 14. Write file if changed
    if (newHtml !== originalContent) {
      try {
        fs.writeFileSync(filePath, newHtml, 'utf8');
        changedFiles.push(file);
        totalChanged++;
        console.log(`✅ Modified: ${file}`);
      } catch (e) {
        console.error(`Error writing ${file}: ${e.message}`);
        totalErrors++;
      }
    }

    totalProcessed++;
  });
}

// Summary
console.log(`\n=== Summary ===`);
console.log(`Total files processed: ${totalProcessed}`);
console.log(`Files modified: ${totalChanged}`);
console.log(`Errors: ${totalErrors}`);

if (changedFiles.length > 0) {
  console.log(`\nModified files:`);
  changedFiles.forEach(f => console.log(` - ${f}`));
} else if (files.length >= 50) {
  console.log('\nNo files were modified (already compliant).');
} else {
  console.log('\nNo files processed due to insufficient count.');
}

// Write summary to file
const summaryPath = path.join(BASE_DIR, 'batch-fix-summary.txt');
fs.writeFileSync(summaryPath, `Processed: ${totalProcessed}\nModified: ${totalChanged}\nErrors: ${totalErrors}\n\nModified files:\n${changedFiles.join('\n') || 'None'}\n`);
console.log(`\nSummary written to ${summaryPath}`);
