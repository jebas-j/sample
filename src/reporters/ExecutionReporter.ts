import fs from 'fs';
import path from 'path';
import type {
  FullConfig,
  FullResult,
  Reporter,
  Suite,
  TestCase,
  TestResult
} from '@playwright/test/reporter';
import {
  saveAllReports,
  TestCaseReportItem,
  ReportSummaryData
} from '../utils/reportGenerator';

/**
 * Strips ANSI escape codes from error messages for clean reporting
 */
function stripAnsi(str: string): string {
  return str.replace(/[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g, '');
}

/**
 * Custom Playwright Reporter for PowerConnect AI (PCAI) Web Application Test Automation Suite.
 * Automatically generates complete HTML, Excel (.xls), and CSV reports in the reports folder
 * immediately after all test cases complete execution.
 */
export default class ExecutionReporter implements Reporter {
  private startTime: number = 0;
  private baseURL: string = 'https://dev.powerconnect.ai';
  private testItems: TestCaseReportItem[] = [];
  private reportDir: string;
  private rootReportDir: string;

  constructor(options?: { outputDir?: string }) {
    this.reportDir = options?.outputDir 
      ? path.resolve(options.outputDir) 
      : path.resolve(__dirname, '../../reports');
    this.rootReportDir = path.resolve(__dirname, '../../../reports');
  }

  onBegin(config: FullConfig, _suite: Suite): void {
    this.startTime = Date.now();
    this.baseURL = config.projects[0]?.use?.baseURL || process.env.BASE_URL || 'https://dev.powerconnect.ai';
    this.testItems = [];
  }

  onTestEnd(test: TestCase, result: TestResult): void {
    const title = test.title;
    const titlePath = test.titlePath();
    const suiteName = titlePath.length > 2 ? titlePath[2] : titlePath[1] || 'Default Suite';
    const filePath = test.location.file;

    // 1. Extract Test Case ID (e.g., TC-AI-001, TC-LOGIN-001, TC-USER-001)
    const idMatch = title.match(/TC-[A-Z0-9-]+/i);
    const testId = idMatch ? idMatch[0].toUpperCase() : `TC-${String(this.testItems.length + 1).padStart(3, '0')}`;

    // 2. Clean Test Scenario description (removing ID prefix)
    const testScenario = title.replace(/^TC-[A-Z0-9-]+:\s*/i, '').trim();

    // 3. Determine Application Module & Target URL
    let moduleName = 'PCAI Application';
    let applicationUrl = `${this.baseURL}`;

    if (filePath.includes('login') || suiteName.toLowerCase().includes('login') || testId.includes('LOGIN')) {
      moduleName = 'Login & Authentication';
      applicationUrl = `${this.baseURL}/login`;
    } else if (filePath.includes('user') || suiteName.toLowerCase().includes('user') || testId.includes('USER')) {
      moduleName = 'User Management';
      applicationUrl = `${this.baseURL}/user-management`;
    } else if (filePath.includes('ai') || suiteName.toLowerCase().includes('ai') || testId.includes('AI')) {
      moduleName = 'AI Assistant';
      applicationUrl = `${this.baseURL}/ai-assistant`;
    }

    // 4. Execution Time
    const durationSec = (result.duration / 1000).toFixed(2);
    const executionTime = `${durationSec}s`;

    // 5. Status & Error Details
    let status: 'PASSED' | 'FAILED' | 'SKIPPED' = 'PASSED';
    let errorDetails = 'None';

    if (result.status === 'passed') {
      status = 'PASSED';
    } else if (result.status === 'skipped') {
      status = 'SKIPPED';
    } else {
      status = 'FAILED';
      if (result.error) {
        const rawMsg = result.error.message || String(result.error);
        const stack = result.error.stack ? `\n\nStack Trace:\n${result.error.stack}` : '';
        errorDetails = stripAnsi(`${rawMsg}${stack}`).slice(0, 800);
      } else {
        errorDetails = 'Test failed with unknown error or timeout.';
      }
    }

    this.testItems.push({
      id: testId,
      testTitle: title,
      suiteName,
      moduleName,
      testScenario,
      applicationUrl,
      executionTime,
      durationMs: result.duration,
      status,
      errorDetails,
      executionTimestamp: new Date().toLocaleTimeString(),
    });
  }

  onEnd(result: FullResult): void {
    const endTime = Date.now();
    const durationTotalMs = endTime - this.startTime;
    const durationMinutes = (durationTotalMs / 60000).toFixed(1);

    const totalTests = this.testItems.length;
    const passedCount = this.testItems.filter(i => i.status === 'PASSED').length;
    const failedCount = this.testItems.filter(i => i.status === 'FAILED').length;
    const skippedCount = this.testItems.filter(i => i.status === 'SKIPPED').length;

    const overallStatus: 'PASSED' | 'FAILED' = (result.status === 'passed' && failedCount === 0) ? 'PASSED' : 'FAILED';

    const summaryData: ReportSummaryData = {
      title: 'PowerConnect AI (PCAI) Web Application Test Report',
      environment: process.env.NODE_ENV || 'Development / Testing',
      baseUrl: this.baseURL,
      startTime: new Date(this.startTime).toLocaleString(),
      endTime: new Date(endTime).toLocaleString(),
      totalDuration: `${(durationTotalMs / 1000).toFixed(1)}s (${durationMinutes}m)`,
      totalTests,
      passedCount,
      failedCount,
      skippedCount,
      overallStatus,
      testItems: this.testItems,
    };

    // Save to project reports directory
    const savedPaths = saveAllReports(summaryData, this.reportDir, 'test-execution-report');

    // Also mirror to root workspace reports directory if it exists or is distinct
    try {
      if (this.rootReportDir !== this.reportDir) {
        saveAllReports(summaryData, this.rootReportDir, 'test-execution-report');
      }
    } catch {
      // Ignore root mirror error
    }

    // Terminal Summary Output
    console.log('\n');
    console.log('╔══════════════════════════════════════════════════════════════════════════════════╗');
    console.log('║               PCAI APPLICATION TEST EXECUTION REPORT GENERATED                   ║');
    console.log('╠══════════════════════════════════════════════════════════════════════════════════╣');
    console.log(`║  Total Test Cases Executed : ${String(totalTests).padEnd(51)}║`);
    console.log(`║  Passed Test Cases         : ${String(passedCount).padEnd(51)}║`);
    console.log(`║  Failed Test Cases         : ${String(failedCount).padEnd(51)}║`);
    console.log(`║  Skipped Test Cases        : ${String(skippedCount).padEnd(51)}║`);
    console.log(`║  Overall Execution Status  : ${String(overallStatus).padEnd(51)}║`);
    console.log(`║  Total Duration            : ${String(summaryData.totalDuration).padEnd(51)}║`);
    console.log('╠══════════════════════════════════════════════════════════════════════════════════╣');
    console.log(`║  HTML Report Saved To      : ${savedPaths.htmlPath.padEnd(51)}║`);
    console.log(`║  Excel (.xls) Report       : ${savedPaths.excelPath.padEnd(51)}║`);
    console.log(`║  CSV Data Report           : ${savedPaths.csvPath.padEnd(51)}║`);
    console.log('╚══════════════════════════════════════════════════════════════════════════════════╝');
    console.log('\n');
  }
}
