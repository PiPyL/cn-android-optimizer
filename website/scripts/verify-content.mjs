import fs from 'node:fs';
import path from 'node:path';

const LOCALES_DIR = path.resolve(process.cwd(), 'src/i18n/locales');
const LOCALES = ['en', 'vi', 'zh', 'es', 'pt', 'ru', 'id', 'ar'];
const BANNED_WORDS = [
  /\belevate\b/i,
  /\bseamless(ly)?\b/i,
  /\bunleash\b/i,
  /\bempower\b/i,
  /\bsupercharge\b/i,
  /\bnext-gen\b/i,
  /\bgame-changer\b/i,
];

let errors = 0;

for (const loc of LOCALES) {
  const filePath = path.join(LOCALES_DIR, `${loc}.ts`);
  if (!fs.existsSync(filePath)) {
    console.error(`[ERROR] Missing locale file: ${filePath}`);
    errors++;
    continue;
  }
  const content = fs.readFileSync(filePath, 'utf8');

  if (content.includes('\u2014')) {
    console.error(`[ERROR] Em-dash found in ${loc}.ts`);
    errors++;
  }

  for (const pattern of BANNED_WORDS) {
    if (pattern.test(content)) {
      console.error(`[ERROR] Banned copy pattern ${pattern} found in ${loc}.ts`);
      errors++;
    }
  }
}

// Verify all 5 OEM slugs exist in src/data/oems.ts
const oemsContent = fs.readFileSync(
  path.resolve(process.cwd(), 'src/data/oems.ts'),
  'utf8'
);
for (const slug of [
  'vivo-originos',
  'oppo-coloros',
  'xiaomi-hyperos',
  'honor-magicos',
  'generic-aosp',
  'huawei-harmonyos-next',
]) {
  if (!oemsContent.includes(`'${slug}'`)) {
    console.error(`[ERROR] Missing OEM spec '${slug}' in src/data/oems.ts`);
    errors++;
  }
}

if (errors > 0) {
  console.error(`\nverify-content failed with ${errors} error(s).`);
  process.exit(1);
}

console.log(
  `[OK] Verified ${LOCALES.length} locales (zero em-dashes, zero banned clichés) and all 6 OEM specs.`
);
