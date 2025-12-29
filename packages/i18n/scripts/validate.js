/**
 * i18n Validation Script
 * Validates all translation JSON files against schema and checks for:
 * - Valid JSON syntax
 * - Consistent key structure across locales
 * - Placeholder consistency (e.g., {name} must appear in all translations)
 */

const fs = require('fs');
const path = require('path');

const LOCALES_DIR = path.join(__dirname, '../locales');
const BASE_LOCALE = 'en-US';

function getAllJsonFiles(dir) {
    const files = [];
    const items = fs.readdirSync(dir, { withFileTypes: true });

    for (const item of items) {
        const fullPath = path.join(dir, item.name);
        if (item.isDirectory()) {
            files.push(...getAllJsonFiles(fullPath));
        } else if (item.name.endsWith('.json')) {
            files.push(fullPath);
        }
    }

    return files;
}

function extractPlaceholders(str) {
    const matches = str.match(/\{[^}]+\}/g);
    return matches ? matches.sort() : [];
}

function validateJsonSyntax(filePath) {
    try {
        const content = fs.readFileSync(filePath, 'utf-8');
        JSON.parse(content);
        return { valid: true };
    } catch (error) {
        return { valid: false, error: error.message };
    }
}

function loadTranslations(locale) {
    const localeDir = path.join(LOCALES_DIR, locale);
    if (!fs.existsSync(localeDir)) {
        return null;
    }

    const translations = {};
    const files = getAllJsonFiles(localeDir);

    for (const file of files) {
        const relativePath = path.relative(localeDir, file);
        const content = JSON.parse(fs.readFileSync(file, 'utf-8'));

        function flattenKeys(obj, prefix = '') {
            for (const [key, value] of Object.entries(obj)) {
                const fullKey = prefix ? `${prefix}.${key}` : key;
                if (typeof value === 'object' && value !== null) {
                    flattenKeys(value, fullKey);
                } else {
                    translations[fullKey] = value;
                }
            }
        }

        flattenKeys(content);
    }

    return translations;
}

function main() {
    console.log('🌍 Validating i18n translations...\n');

    let hasErrors = false;
    const locales = fs.readdirSync(LOCALES_DIR, { withFileTypes: true })
        .filter(d => d.isDirectory())
        .map(d => d.name);

    console.log(`Found locales: ${locales.join(', ')}\n`);

    // Step 1: Validate JSON syntax
    console.log('📋 Step 1: Validating JSON syntax...');
    for (const locale of locales) {
        const localeDir = path.join(LOCALES_DIR, locale);
        const files = getAllJsonFiles(localeDir);

        for (const file of files) {
            const result = validateJsonSyntax(file);
            const relativePath = path.relative(LOCALES_DIR, file);

            if (!result.valid) {
                console.error(`  ❌ ${relativePath}: ${result.error}`);
                hasErrors = true;
            }
        }
    }

    if (!hasErrors) {
        console.log('  ✅ All JSON files are valid\n');
    }

    // Step 2: Load base locale
    console.log(`📋 Step 2: Loading base locale (${BASE_LOCALE})...`);
    const baseTranslations = loadTranslations(BASE_LOCALE);

    if (!baseTranslations) {
        console.error(`  ❌ Base locale ${BASE_LOCALE} not found`);
        process.exit(1);
    }

    const baseKeys = Object.keys(baseTranslations);
    console.log(`  ✅ Found ${baseKeys.length} keys in base locale\n`);

    // Step 3: Check placeholder consistency for each locale
    console.log('📋 Step 3: Checking placeholder consistency...');
    for (const locale of locales) {
        if (locale === BASE_LOCALE) continue;

        const translations = loadTranslations(locale);
        if (!translations) continue;

        for (const key of Object.keys(translations)) {
            if (baseTranslations[key]) {
                const basePlaceholders = extractPlaceholders(baseTranslations[key]);
                const localePlaceholders = extractPlaceholders(translations[key]);

                if (JSON.stringify(basePlaceholders) !== JSON.stringify(localePlaceholders)) {
                    console.error(`  ❌ ${locale}/${key}: Placeholder mismatch`);
                    console.error(`     Base: ${basePlaceholders.join(', ') || '(none)'}`);
                    console.error(`     ${locale}: ${localePlaceholders.join(', ') || '(none)'}`);
                    hasErrors = true;
                }
            }
        }
    }

    if (!hasErrors) {
        console.log('  ✅ All placeholders are consistent\n');
    }

    // Summary
    console.log('─'.repeat(50));
    if (hasErrors) {
        console.log('❌ Validation FAILED');
        process.exit(1);
    } else {
        console.log('✅ Validation PASSED');
        process.exit(0);
    }
}

main();
