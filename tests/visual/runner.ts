/**
 * BYNOCS Clone - Visual Regression Tests
 * Screenshot comparison using pixelmatch
 */

import * as puppeteer from 'puppeteer';
import * as fs from 'fs/promises';
import * as path from 'path';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

interface VisualTestCase {
    name: string;
    url: string;
    viewport: { width: number; height: number };
    waitForSelector?: string;
    actions?: VisualAction[];
}

interface VisualAction {
    type: 'click' | 'type' | 'wait';
    selector?: string;
    value?: string;
    duration?: number;
}

interface VisualTestResult {
    name: string;
    passed: boolean;
    diffPercent: number;
    baselinePath: string;
    actualPath: string;
    diffPath?: string;
}

const VISUAL_THRESHOLD = 0.001; // 0.1% pixel difference threshold

const TEST_CASES: VisualTestCase[] = [
    {
        name: 'portal-login',
        url: 'http://localhost:4200/#/login',
        viewport: { width: 1280, height: 720 },
        waitForSelector: '.login-form',
    },
    {
        name: 'portal-patient-list',
        url: 'http://localhost:4200/#/portal/patients',
        viewport: { width: 1280, height: 720 },
        waitForSelector: '.patient-list',
    },
    {
        name: 'portal-calibration',
        url: 'http://localhost:4200/#/portal/calibration',
        viewport: { width: 1280, height: 720 },
        waitForSelector: '.calibration-container',
    },
    {
        name: 'activity-settings',
        url: 'http://localhost:4300?activityId=heterophoria',
        viewport: { width: 1920, height: 1080 },
        waitForSelector: '.settings-screen',
    },
];

export class VisualRegressionRunner {
    private baselinePath: string;
    private outputPath: string;
    private browser: puppeteer.Browser | null = null;

    constructor(baselinePath: string, outputPath: string) {
        this.baselinePath = baselinePath;
        this.outputPath = outputPath;
    }

    async runAll(): Promise<VisualTestResult[]> {
        this.browser = await puppeteer.launch({ headless: true });
        const results: VisualTestResult[] = [];

        try {
            for (const testCase of TEST_CASES) {
                const result = await this.runTest(testCase);
                results.push(result);
            }
        } finally {
            await this.browser.close();
        }

        await this.saveReport(results);
        return results;
    }

    async runTest(testCase: VisualTestCase): Promise<VisualTestResult> {
        const page = await this.browser!.newPage();
        await page.setViewport(testCase.viewport);

        try {
            await page.goto(testCase.url, { waitUntil: 'networkidle0' });

            if (testCase.waitForSelector) {
                await page.waitForSelector(testCase.waitForSelector, { timeout: 10000 });
            }

            // Execute any actions
            if (testCase.actions) {
                for (const action of testCase.actions) {
                    await this.executeAction(page, action);
                }
            }

            // Capture screenshot
            const actualPath = path.join(this.outputPath, `${testCase.name}_actual.png`);
            await page.screenshot({ path: actualPath, fullPage: false });

            // Compare with baseline
            const baselinePath = path.join(this.baselinePath, `${testCase.name}.png`);
            const diffPercent = await this.compareScreenshots(baselinePath, actualPath, testCase.name);

            return {
                name: testCase.name,
                passed: diffPercent <= VISUAL_THRESHOLD * 100,
                diffPercent,
                baselinePath,
                actualPath,
                diffPath: diffPercent > 0 ? path.join(this.outputPath, `${testCase.name}_diff.png`) : undefined,
            };
        } catch (error) {
            return {
                name: testCase.name,
                passed: false,
                diffPercent: 100,
                baselinePath: '',
                actualPath: '',
            };
        } finally {
            await page.close();
        }
    }

    private async executeAction(page: puppeteer.Page, action: VisualAction): Promise<void> {
        switch (action.type) {
            case 'click':
                if (action.selector) await page.click(action.selector);
                break;
            case 'type':
                if (action.selector && action.value) {
                    await page.type(action.selector, action.value);
                }
                break;
            case 'wait':
                await page.waitForTimeout(action.duration || 1000);
                break;
        }
    }

    private async compareScreenshots(
        baselinePath: string,
        actualPath: string,
        testName: string,
    ): Promise<number> {
        try {
            const [baselineBuffer, actualBuffer] = await Promise.all([
                fs.readFile(baselinePath),
                fs.readFile(actualPath),
            ]);

            const baseline = PNG.sync.read(baselineBuffer);
            const actual = PNG.sync.read(actualBuffer);

            if (baseline.width !== actual.width || baseline.height !== actual.height) {
                console.warn(`Size mismatch for ${testName}: baseline ${baseline.width}x${baseline.height} vs actual ${actual.width}x${actual.height}`);
                return 100;
            }

            const diff = new PNG({ width: baseline.width, height: baseline.height });
            const numDiffPixels = pixelmatch(
                baseline.data,
                actual.data,
                diff.data,
                baseline.width,
                baseline.height,
                { threshold: 0.1 },
            );

            const totalPixels = baseline.width * baseline.height;
            const diffPercent = (numDiffPixels / totalPixels) * 100;

            if (diffPercent > 0) {
                const diffPath = path.join(this.outputPath, `${testName}_diff.png`);
                await fs.writeFile(diffPath, PNG.sync.write(diff));
            }

            return diffPercent;
        } catch (error) {
            // Baseline doesn't exist - create it
            console.log(`Creating baseline for ${testName}`);
            await fs.copyFile(actualPath, baselinePath);
            return 0;
        }
    }

    async updateBaseline(testName: string): Promise<void> {
        const testCase = TEST_CASES.find(t => t.name === testName);
        if (!testCase) throw new Error(`Test case not found: ${testName}`);

        this.browser = await puppeteer.launch({ headless: true });
        const page = await this.browser.newPage();
        await page.setViewport(testCase.viewport);

        try {
            await page.goto(testCase.url, { waitUntil: 'networkidle0' });
            if (testCase.waitForSelector) {
                await page.waitForSelector(testCase.waitForSelector, { timeout: 10000 });
            }

            const baselinePath = path.join(this.baselinePath, `${testCase.name}.png`);
            await page.screenshot({ path: baselinePath, fullPage: false });
            console.log(`Updated baseline: ${baselinePath}`);
        } finally {
            await page.close();
            await this.browser.close();
        }
    }

    private async saveReport(results: VisualTestResult[]): Promise<void> {
        const report = {
            timestamp: new Date().toISOString(),
            threshold: VISUAL_THRESHOLD * 100,
            summary: {
                total: results.length,
                passed: results.filter(r => r.passed).length,
                failed: results.filter(r => !r.passed).length,
            },
            results,
        };

        const reportPath = path.join(this.outputPath, 'visual_report.json');
        await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
    }
}

// CLI
async function main() {
    const args = process.argv.slice(2);
    const command = args[0] || 'run';

    const runner = new VisualRegressionRunner(
        './tests/visual/baselines',
        './tests/visual/output',
    );

    switch (command) {
        case 'run':
            const results = await runner.runAll();
            const failed = results.filter(r => !r.passed);

            console.log(`\nVisual Regression Results:`);
            console.log(`  Total: ${results.length}`);
            console.log(`  Passed: ${results.length - failed.length}`);
            console.log(`  Failed: ${failed.length}`);

            if (failed.length > 0) {
                console.log(`\nFailed tests:`);
                for (const f of failed) {
                    console.log(`  - ${f.name}: ${f.diffPercent.toFixed(3)}% diff`);
                }
                process.exit(1);
            }
            break;

        case 'update':
            const testName = args[1];
            if (!testName) {
                console.error('Usage: visual-regression update <testName>');
                process.exit(1);
            }
            await runner.updateBaseline(testName);
            break;

        default:
            console.log('Usage: visual-regression [run|update <testName>]');
    }
}

main().catch(console.error);
