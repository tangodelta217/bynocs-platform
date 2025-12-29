/**
 * Find Missing Translations Script
 * Compares all locales against the base locale and reports missing keys
 */

const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '../locales');
const BASE_LOCALE = 'en-US';

function loadAllKeys(localeDir) {
    const keys = new Set();

    function processDir(dir) {
        const items = fs.readdirSync(dir, { withFileTypes: true });

        for (const item of items) {
            const fullPath = path.join(dir, item.name);
            if (item.isDirectory()) {
                processDir(fullPath);
            } else if (item.name.endsWith('.json')) {
                const content = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));

                function extractKeys(obj, prefix = '') {
                    for (const [key, value] of Object.entries(obj)) {
                        const fullKey = prefix ? `${prefix}.${key}` : key;
                        if (typeof value === 'object' && value !== null) {
                            extractKeys(value, fullKey);
                        } else {
                            keys.add(fullKey);
                        }
                    }
                }

                extractKeys(content);
            }
        }
    }

    processDir(localeDir);
    return keys;
}

function main() {
    console.log('🔍 Finding missing translations...\n');

    const locales = fs.readdirSync(LOCALES_DIR, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name);

    // Load base locale keys
    const baseDir = path.join(LOCALES_DIR, BASE_LOCALE);
    const baseKeys = loadAllKeys(baseDir);

    console.log(`Base locale (${BASE_LOCALE}): ${baseKeys.size} keys\n`);

    let hasMissing = false;

    // Compare each locale
    for (const locale of locales) {
        if (locale === BASE_LOCALE) continue;

        const localeDir = path.join(LOCALES_DIR, locale);
        const localeKeys = loadAllKeys(localeDir);

        const missing = [...baseKeys].filter(k => !localeKeys.has(k));
        const extra = [...localeKeys].filter(k => !baseKeys.has(k));

        console.log(`📍 ${locale}:`);
        console.log(`   Total keys: ${localeKeys.size}`);

        if (missing.length > 0) {
            hasMissing = true;
            console.log(`   ❌ Missing ${missing.length} keys:`);
            missing.slice(0, 10).forEach(k => console.log(`      - ${k}`));
            if (missing.length > 10) {
                console.log(`      ... and ${missing.length - 10} more`);
            }
        } else {
            console.log('   ✅ No missing keys');
        }

        if (extra.length > 0) {
            console.log(`   ⚠️  ${extra.length} extra keys (not in base):`);
            extra.slice(0, 5).forEach(k => console.log(`      - ${k}`));
            if (extra.length > 5) {
                console.log(`      ... and ${extra.length - 5} more`);
            }
        }

        console.log('');
    }

    // Summary
    console.log('─'.repeat(50));
    if (hasMissing) {
        console.log('❌ Some locales have missing translations');
        process.exit(1);
    } else {
        console.log('✅ All locales have complete translations');
        process.exit(0);
    }
}

main();
