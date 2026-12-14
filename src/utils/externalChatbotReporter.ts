import path from 'path';
import {
  saveAllReports,
  TestCaseReportItem,
  ReportSummaryData,
  ReportGeneratedPaths
} from './reportGenerator';

export interface ExternalChatbotExecutionResult {
  date?: string;
  chatbotName: string;
  chatbotUrl?: string;
  question: string;
  answer?: string;
  responseTime?: string | number;
  helpfulLinkName?: string;
  helpfulLinkUrl?: string;
  status?: 'PASS' | 'FAIL' | 'SKIPPED' | string;
  error?: string;
}

export interface ExternalReporterOptions {
  outputDir?: string;
  reportName?: string;
  environment?: string;
  baseUrl?: string;
}

/**
 * Normalizes status to 'PASSED' | 'FAILED' | 'SKIPPED'
 */
function normalizeStatus(status?: string): 'PASSED' | 'FAILED' | 'SKIPPED' {
  const upper = (status || '').toUpperCase().trim();
  if (upper === 'PASS' || upper === 'PASSED') return 'PASSED';
  if (upper === 'FAIL' || upper === 'FAILED') return 'FAILED';
  return 'SKIPPED';
}

/**
 * Standalone reporting function integrated with External Chatbot automation.
 * Accepts external chatbot execution results and outputs complete reports (HTML, Excel XLS, CSV)
 * to the reports folder.
 */
export async function writeExternalChatbotExecutionResults(
  executionResults: ExternalChatbotExecutionResult[],
  options?: ExternalReporterOptions
): Promise<string> {
  const outputDir = options?.outputDir || path.resolve(process.cwd(), 'reports');
  const reportName = options?.reportName || 'test-execution-report';
  const environment = options?.environment || process.env.NODE_ENV || 'Production / Staging';
  const baseUrl = options?.baseUrl || process.env.BASE_URL || 'https://dev.powerconnect.ai';

  const now = new Date();
  const startTimeStr = now.toLocaleTimeString();
  const endTimeStr = now.toLocaleString();

  let passedCount = 0;
  let failedCount = 0;
  let skippedCount = 0;

  const testItems: TestCaseReportItem[] = executionResults.map((res, index) => {
    const status = normalizeStatus(res.status);
    if (status === 'PASSED') passedCount++;
    else if (status === 'FAILED') failedCount++;
    else skippedCount++;

    const responseTimeFormatted = typeof res.responseTime === 'number'
      ? `${(res.responseTime / 1000).toFixed(2)}s`
      : res.responseTime ? String(res.responseTime) : 'N/A';

    return {
      id: `TC-CHATBOT-${String(index + 1).padStart(3, '0')}`,
      testTitle: `${res.chatbotName}: ${res.question.slice(0, 50)}`,
      suiteName: 'External Chatbot Automation',
      chatbotName: res.chatbotName || 'External Chatbot',
      chatbotUrl: res.chatbotUrl || baseUrl,
      question: res.question || 'N/A',
      response: res.answer || 'N/A',
      responseTime: responseTimeFormatted,
      durationMs: typeof res.responseTime === 'number' ? res.responseTime : 0,
      sourceUrl: res.helpfulLinkUrl || res.chatbotUrl || 'N/A',
      status: status,
      errorDetails: res.error || 'None',
      executionTimestamp: res.date || now.toISOString().slice(0, 10),
    };
  });

  const totalTests = executionResults.length;
  const overallStatus: 'PASSED' | 'FAILED' = failedCount === 0 ? 'PASSED' : 'FAILED';

  const summaryData: ReportSummaryData = {
    title: 'Chatbot Automated Test Execution Report',
    environment,
    baseUrl,
    startTime: startTimeStr,
    endTime: endTimeStr,
    totalDuration: 'N/A',
    totalTests,
    passedCount,
    failedCount,
    skippedCount,
    overallStatus,
    testItems,
  };

  const reportPaths: ReportGeneratedPaths = saveAllReports(summaryData, outputDir, reportName);

  console.log('\n======================================================');
  console.log('       AUTOMATED TEST EXECUTION REPORT GENERATED      ');
  console.log('======================================================');
  console.log(`Total Test Cases Executed : ${totalTests}`);
  console.log(`Passed                    : ${passedCount}`);
  console.log(`Failed                    : ${failedCount}`);
  console.log(`Overall Execution Status  : ${overallStatus}`);
  console.log(`HTML Report               : ${reportPaths.htmlPath}`);
  console.log(`Excel Report (.xls)       : ${reportPaths.excelPath}`);
  console.log(`CSV Report                : ${reportPaths.csvPath}`);
  console.log('======================================================\n');

  return reportPaths.htmlPath;
}
