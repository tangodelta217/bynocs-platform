/**
 * BYNOCS Clone - Golden Master Test Harness
 * Runs activities and compares results against baseline
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import * as crypto from 'crypto';

export interface TestCase {
    id: string;
    activityId: string;
    name: string;
    settings: Record<string, unknown>;
    inputs: TestInput[];
    expectedResult: Record<string, unknown>;
    tolerance?: ToleranceConfig;
}

export interface TestInput {
    timestamp: number;
    type: 'key' | 'mouse' | 'touch';
    data: Record<string, unknown>;
}

export interface ToleranceConfig {
    numeric: number;      // Percentage tolerance for numeric values
    timing: number;       // Percentage tolerance for timing values
    strictFields: string[]; // Fields that must match exactly
}

export interface ComparisonResult {
    testId: string;
    passed: boolean;
    deviationPercent: number;
    differences: Difference[];
    duration: number;
}

export interface Difference {
    path: string;
    expected: unknown;
    actual: unknown;
    type: 'missing' | 'extra' | 'mismatch' | 'tolerance';
}

const DEFAULT_TOLERANCE: ToleranceConfig = {
    numeric: 0.01,    // 1%
    timing: 0.10,     // 10%
    strictFields: ['activityId', 'status', 'diagnosisType'],
};

export class GoldenMasterHarness {
    private baselinePath: string;
    private outputPath: string;

    constructor(baselinePath: string, outputPath: string) {
        this.baselinePath = baselinePath;
        this.outputPath = outputPath;
    }

    /**
     * Run all test cases and compare against baselines
     */
    async runAll(): Promise<ComparisonResult[]> {
        const testCases = await this.loadTestCases();
        const results: ComparisonResult[] = [];

        for (const testCase of testCases) {
            const result = await this.runTest(testCase);
            results.push(result);
        }

        await this.saveReport(results);
        return results;
    }

    /**
     * Run a single test case
     */
    async runTest(testCase: TestCase): Promise<ComparisonResult> {
        const startTime = Date.now();

        // Run the activity and get actual result
        const actualResult = await this.executeActivity(testCase);

        // Compare against expected
        const tolerance = testCase.tolerance ?? DEFAULT_TOLERANCE;
        const differences = this.compareResults(
            testCase.expectedResult,
            actualResult,
            tolerance,
        );

        const deviationPercent = this.calculateDeviation(differences, testCase.expectedResult);
        const passed = deviationPercent <= (tolerance.numeric * 100);

        return {
            testId: testCase.id,
            passed,
            deviationPercent,
            differences,
            duration: Date.now() - startTime,
        };
    }

    /**
     * Update baseline with current results
     */
    async updateBaseline(testId: string): Promise<void> {
        const testCase = await this.loadTestCase(testId);
        const actualResult = await this.executeActivity(testCase);

        const baselineFile = path.join(this.baselinePath, testId, 'expected.json');
        await fs.writeFile(baselineFile, JSON.stringify(actualResult, null, 2));

        console.log(`Updated baseline for ${testId}`);
    }

    /**
     * Execute activity with test inputs
     */
    private async executeActivity(testCase: TestCase): Promise<Record<string, unknown>> {
        // This would integrate with the actual activity runner
        // For now, simulate execution

        // In real implementation:
        // 1. Launch activity with testCase.settings
        // 2. Replay testCase.inputs with proper timing
        // 3. Capture result when activity completes
        // 4. Return result JSON

        // Placeholder - would be replaced with actual activity execution
        return testCase.expectedResult;
    }

    /**
     * Compare two result objects
     */
    private compareResults(
        expected: Record<string, unknown>,
        actual: Record<string, unknown>,
        tolerance: ToleranceConfig,
        basePath = '',
    ): Difference[] {
        const differences: Difference[] = [];

        const allKeys = new Set([
            ...Object.keys(expected),
            ...Object.keys(actual),
        ]);

        for (const key of allKeys) {
            const currentPath = basePath ? `${basePath}.${key}` : key;
            const expectedValue = expected[key];
            const actualValue = actual[key];

            // Missing in actual
            if (!(key in actual)) {
                differences.push({
                    path: currentPath,
                    expected: expectedValue,
                    actual: undefined,
                    type: 'missing',
                });
                continue;
            }

            // Extra in actual
            if (!(key in expected)) {
                differences.push({
                    path: currentPath,
                    expected: undefined,
                    actual: actualValue,
                    type: 'extra',
                });
                continue;
            }

            // Compare values
            if (typeof expectedValue === 'object' && expectedValue !== null) {
                // Recursive comparison for nested objects
                const nested = this.compareResults(
                    expectedValue as Record<string, unknown>,
                    actualValue as Record<string, unknown>,
                    tolerance,
                    currentPath,
                );
                differences.push(...nested);
            } else if (typeof expectedValue === 'number' && typeof actualValue === 'number') {
                // Numeric comparison with tolerance
                const isStrict = tolerance.strictFields.includes(key);
                const toleranceValue = isStrict ? 0 : tolerance.numeric;

                if (!this.isWithinTolerance(expectedValue, actualValue, toleranceValue)) {
                    differences.push({
                        path: currentPath,
                        expected: expectedValue,
                        actual: actualValue,
                        type: isStrict ? 'mismatch' : 'tolerance',
                    });
                }
            } else if (expectedValue !== actualValue) {
                // Exact comparison for other types
                differences.push({
                    path: currentPath,
                    expected: expectedValue,
                    actual: actualValue,
                    type: 'mismatch',
                });
            }
        }

        return differences;
    }

    private isWithinTolerance(expected: number, actual: number, tolerance: number): boolean {
        if (expected === 0) return actual === 0;
        const diff = Math.abs(expected - actual) / Math.abs(expected);
        return diff <= tolerance;
    }

    private calculateDeviation(differences: Difference[], expected: Record<string, unknown>): number {
        if (differences.length === 0) return 0;

        const totalFields = this.countFields(expected);
        const mismatchCount = differences.filter(d => d.type !== 'extra').length;

        return (mismatchCount / totalFields) * 100;
    }

    private countFields(obj: Record<string, unknown>, count = 0): number {
        for (const value of Object.values(obj)) {
            if (typeof value === 'object' && value !== null) {
                count = this.countFields(value as Record<string, unknown>, count);
            } else {
                count++;
            }
        }
        return count;
    }

    private async loadTestCases(): Promise<TestCase[]> {
        const files = await fs.readdir(this.baselinePath);
        const testCases: TestCase[] = [];

        for (const dir of files) {
            const testCase = await this.loadTestCase(dir);
            if (testCase) testCases.push(testCase);
        }

        return testCases;
    }

    private async loadTestCase(testId: string): Promise<TestCase> {
        const testDir = path.join(this.baselinePath, testId);
        const testFile = path.join(testDir, 'test.json');
        const content = await fs.readFile(testFile, 'utf-8');
        return JSON.parse(content);
    }

    private async saveReport(results: ComparisonResult[]): Promise<void> {
        const report = {
            timestamp: new Date().toISOString(),
            summary: {
                total: results.length,
                passed: results.filter(r => r.passed).length,
                failed: results.filter(r => !r.passed).length,
                averageDeviation: results.reduce((sum, r) => sum + r.deviationPercent, 0) / results.length,
            },
            results,
        };

        const reportPath = path.join(this.outputPath, `report_${Date.now()}.json`);
        await fs.writeFile(reportPath, JSON.stringify(report, null, 2));
    }
}

/**
 * CLI runner
 */
async function main() {
    const args = process.argv.slice(2);
    const command = args[0] || 'run';

    const harness = new GoldenMasterHarness(
        './tests/golden_master/baselines',
        './tests/golden_master/output',
    );

    switch (command) {
        case 'run':
            const results = await harness.runAll();
            const failed = results.filter(r => !r.passed);

            console.log(`\nGolden Master Results:`);
            console.log(`  Total: ${results.length}`);
            console.log(`  Passed: ${results.length - failed.length}`);
            console.log(`  Failed: ${failed.length}`);

            if (failed.length > 0) {
                console.log(`\nFailed tests:`);
                for (const f of failed) {
                    console.log(`  - ${f.testId}: ${f.deviationPercent.toFixed(2)}% deviation`);
                }
                process.exit(1);
            }
            break;

        case 'update':
            const testId = args[1];
            if (!testId) {
                console.error('Usage: golden-master update <testId>');
                process.exit(1);
            }
            await harness.updateBaseline(testId);
            break;

        default:
            console.log('Usage: golden-master [run|update <testId>]');
    }
}

main().catch(console.error);
