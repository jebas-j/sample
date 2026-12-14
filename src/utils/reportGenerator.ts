import fs from 'fs';
import path from 'path';

export interface TestCaseReportItem {
  id: string;
  testTitle: string;
  suiteName: string;
  moduleName: string;
  testScenario: string;
  applicationUrl: string;
  executionTime: string;
  durationMs: number;
  status: 'PASSED' | 'FAILED' | 'SKIPPED';
  errorDetails: string;
  executionTimestamp: string;
}

export interface ReportSummaryData {
  title: string;
  environment: string;
  baseUrl: string;
  startTime: string;
  endTime: string;
  totalDuration: string;
  totalTests: number;
  passedCount: number;
  failedCount: number;
  skippedCount: number;
  overallStatus: 'PASSED' | 'FAILED';
  testItems: TestCaseReportItem[];
}

export interface ReportGeneratedPaths {
  htmlPath: string;
  csvPath: string;
  excelPath: string;
}

/**
 * Escapes characters for HTML safe rendering
 */
function escapeHtml(str: string | undefined | null): string {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Escapes characters for CSV values
 */
function escapeCsv(val: string | number | undefined | null): string {
  if (val === undefined || val === null) return '""';
  const str = String(val).replace(/"/g, '""').replace(/\r?\n/g, ' ');
  return `"${str}"`;
}

/**
 * Generates an executive, modern, standalone HTML report for Web Application Testing.
 */
export function generateHtmlReport(data: ReportSummaryData): string {
  const passRate = data.totalTests > 0 
    ? Math.round((data.passedCount / data.totalTests) * 100) 
    : 0;

  const isSuccess = data.overallStatus === 'PASSED';
  const overallBadgeClass = isSuccess ? 'status-pass' : 'status-fail';

  const rowsHtml = data.testItems.map((item, index) => {
    const statusClass = item.status === 'PASSED' 
      ? 'status-pass' 
      : item.status === 'FAILED' 
        ? 'status-fail' 
        : 'status-skip';

    const hasError = item.status === 'FAILED' && item.errorDetails && item.errorDetails !== 'None';
    const appUrlLink = item.applicationUrl && item.applicationUrl !== 'N/A'
      ? `<a href="${escapeHtml(item.applicationUrl)}" target="_blank" rel="noopener noreferrer" class="link-btn" title="Open Application URL">${escapeHtml(item.applicationUrl)}</a>`
      : '<span class="text-muted">N/A</span>';

    return `
      <tr class="table-row ${statusClass}-row" data-status="${escapeHtml(item.status)}">
        <td class="col-num">${index + 1}</td>
        <td class="col-id">
          <span class="test-id-badge">${escapeHtml(item.id)}</span>
        </td>
        <td class="col-module">
          <span class="module-badge">${escapeHtml(item.moduleName)}</span>
          <div class="test-suite-sub">${escapeHtml(item.suiteName)}</div>
        </td>
        <td class="col-scenario">
          <div class="scenario-text">${escapeHtml(item.testScenario)}</div>
        </td>
        <td class="col-url">
          ${appUrlLink}
        </td>
        <td class="col-time">
          <span class="time-badge">${escapeHtml(item.executionTime)}</span>
        </td>
        <td class="col-status">
          <span class="badge ${statusClass}">${escapeHtml(item.status)}</span>
        </td>
        <td class="col-error">
          ${hasError ? `
            <details class="error-details">
              <summary class="error-summary">View Error</summary>
              <pre class="error-pre">${escapeHtml(item.errorDetails)}</pre>
            </details>
          ` : '<span class="text-muted-ok">None</span>'}
        </td>
      </tr>
    `;
  }).join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(data.title)} - Web Application Test Report</title>
  <style>
    :root {
      --bg-primary: #0b0f19;
      --bg-secondary: #131b2e;
      --bg-card: rgba(26, 36, 61, 0.7);
      --bg-card-hover: rgba(33, 46, 77, 0.85);
      --border-color: rgba(255, 255, 255, 0.08);
      --border-accent: rgba(99, 102, 241, 0.25);
      --text-main: #f1f5f9;
      --text-muted: #94a3b8;
      --text-dim: #64748b;
      --color-pass: #10b981;
      --color-pass-bg: rgba(16, 185, 129, 0.15);
      --color-pass-border: rgba(16, 185, 129, 0.35);
      --color-fail: #ef4444;
      --color-fail-bg: rgba(239, 68, 68, 0.15);
      --color-fail-border: rgba(239, 68, 68, 0.35);
      --color-skip: #f59e0b;
      --color-skip-bg: rgba(245, 158, 11, 0.15);
      --color-skip-border: rgba(245, 158, 11, 0.35);
      --color-primary: #6366f1;
      --color-primary-hover: #4f46e5;
      --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    }

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      background: radial-gradient(circle at top center, #172554 0%, #0b0f19 70%);
      color: var(--text-main);
      font-family: var(--font-family);
      line-height: 1.5;
      padding: 32px 24px;
      min-height: 100vh;
    }

    .report-container {
      max-width: 1550px;
      margin: 0 auto;
    }

    /* Header Section */
    .header-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      backdrop-filter: blur(16px);
      border-radius: 16px;
      padding: 28px 32px;
      margin-bottom: 24px;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 20px;
    }

    .header-left h1 {
      font-size: 26px;
      font-weight: 700;
      background: linear-gradient(135deg, #ffffff 0%, #94a3b8 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 6px;
      letter-spacing: -0.5px;
    }

    .header-left .meta-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      font-size: 13px;
      color: var(--text-muted);
    }

    .meta-item {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .meta-tag {
      background: rgba(255, 255, 255, 0.06);
      padding: 2px 8px;
      border-radius: 6px;
      font-weight: 500;
      color: #cbd5e1;
    }

    .header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .btn {
      background: rgba(255, 255, 255, 0.06);
      color: var(--text-main);
      border: 1px solid var(--border-color);
      padding: 9px 18px;
      border-radius: 10px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s ease;
      text-decoration: none;
    }

    .btn:hover {
      background: rgba(255, 255, 255, 0.12);
      border-color: rgba(255, 255, 255, 0.2);
      transform: translateY(-1px);
    }

    .btn-primary {
      background: linear-gradient(135deg, #6366f1 0%, #4f46e5 100%);
      border: 1px solid rgba(255, 255, 255, 0.2);
      color: #fff;
    }

    .btn-primary:hover {
      background: linear-gradient(135deg, #4f46e5 0%, #4338ca 100%);
    }

    /* KPI Cards Grid */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    .kpi-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      backdrop-filter: blur(12px);
      border-radius: 14px;
      padding: 20px 22px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);
      position: relative;
      overflow: hidden;
      transition: transform 0.2s ease;
    }

    .kpi-card:hover {
      transform: translateY(-2px);
    }

    .kpi-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
    }

    .kpi-card.total::before { background: #64748b; }
    .kpi-card.passed::before { background: var(--color-pass); }
    .kpi-card.failed::before { background: var(--color-fail); }
    .kpi-card.rate::before { background: var(--color-primary); }
    .kpi-card.status::before { background: ${isSuccess ? 'var(--color-pass)' : 'var(--color-fail)'}; }

    .kpi-title {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: var(--text-muted);
      font-weight: 600;
      margin-bottom: 8px;
    }

    .kpi-value {
      font-size: 32px;
      font-weight: 800;
      line-height: 1.1;
      margin-bottom: 4px;
    }

    .kpi-card.passed .kpi-value { color: var(--color-pass); }
    .kpi-card.failed .kpi-value { color: var(--color-fail); }
    .kpi-card.rate .kpi-value { color: #818cf8; }

    .kpi-sub {
      font-size: 12px;
      color: var(--text-dim);
    }

    /* Controls Bar */
    .controls-card {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 14px;
      padding: 16px 20px;
      margin-bottom: 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
    }

    .filter-tabs {
      display: flex;
      gap: 8px;
    }

    .tab-btn {
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-muted);
      padding: 7px 16px;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .tab-btn:hover {
      color: var(--text-main);
      background: rgba(255, 255, 255, 0.05);
    }

    .tab-btn.active {
      background: rgba(99, 102, 241, 0.15);
      border-color: rgba(99, 102, 241, 0.35);
      color: #c7d2fe;
    }

    .search-box {
      position: relative;
      min-width: 320px;
    }

    .search-input {
      width: 100%;
      background: rgba(15, 23, 42, 0.7);
      border: 1px solid var(--border-color);
      border-radius: 8px;
      padding: 8px 14px 8px 36px;
      font-size: 13px;
      color: var(--text-main);
      outline: none;
      transition: border-color 0.2s ease;
    }

    .search-input:focus {
      border-color: var(--color-primary);
    }

    .search-icon {
      position: absolute;
      left: 12px;
      top: 50%;
      transform: translateY(-50%);
      color: var(--text-dim);
      font-size: 14px;
    }

    /* Data Table Section */
    .table-container {
      background: var(--bg-card);
      border: 1px solid var(--border-color);
      border-radius: 14px;
      overflow: hidden;
      box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
    }

    .report-table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
      font-size: 13px;
    }

    .report-table th {
      background: rgba(15, 23, 42, 0.85);
      padding: 14px 16px;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: var(--text-muted);
      font-weight: 700;
      border-bottom: 1px solid var(--border-color);
      white-space: nowrap;
    }

    .report-table td {
      padding: 16px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.04);
      vertical-align: top;
    }

    .table-row:hover {
      background: var(--bg-card-hover);
    }

    .col-num {
      width: 40px;
      color: var(--text-dim);
      font-weight: 600;
      text-align: center;
    }

    .col-id {
      width: 140px;
    }

    .test-id-badge {
      font-family: monospace;
      font-weight: 700;
      color: #93c5fd;
      background: rgba(59, 130, 246, 0.12);
      padding: 4px 9px;
      border-radius: 6px;
      display: inline-block;
      font-size: 12px;
      border: 1px solid rgba(59, 130, 246, 0.25);
    }

    .col-module {
      width: 200px;
    }

    .module-badge {
      font-weight: 600;
      color: #e2e8f0;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 3px 9px;
      border-radius: 6px;
      font-size: 12px;
      display: inline-block;
      margin-bottom: 4px;
    }

    .test-suite-sub {
      font-size: 11px;
      color: var(--text-dim);
    }

    .col-scenario {
      min-width: 280px;
    }

    .scenario-text {
      color: #e2e8f0;
      font-weight: 500;
      font-size: 13px;
      line-height: 1.45;
    }

    .col-url {
      min-width: 200px;
      max-width: 260px;
    }

    .link-btn {
      color: #38bdf8;
      text-decoration: none;
      background: rgba(56, 189, 248, 0.1);
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      display: inline-block;
      max-width: 240px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      border: 1px solid rgba(56, 189, 248, 0.2);
      transition: all 0.2s ease;
    }

    .link-btn:hover {
      background: rgba(56, 189, 248, 0.2);
      border-color: rgba(56, 189, 248, 0.4);
    }

    .col-time {
      width: 110px;
    }

    .time-badge {
      font-family: monospace;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.1);
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 11px;
      color: #cbd5e1;
      white-space: nowrap;
    }

    .col-status {
      width: 100px;
    }

    .badge {
      display: inline-block;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.5px;
      text-transform: uppercase;
      white-space: nowrap;
    }

    .badge.status-pass {
      background: var(--color-pass-bg);
      color: var(--color-pass);
      border: 1px solid var(--color-pass-border);
    }

    .badge.status-fail {
      background: var(--color-fail-bg);
      color: var(--color-fail);
      border: 1px solid var(--color-fail-border);
    }

    .badge.status-skip {
      background: var(--color-skip-bg);
      color: var(--color-skip);
      border: 1px solid var(--color-skip-border);
    }

    .col-error {
      width: 180px;
    }

    .error-details {
      max-width: 260px;
    }

    .error-summary {
      cursor: pointer;
      color: #f87171;
      font-weight: 600;
      font-size: 11px;
      outline: none;
    }

    .error-pre {
      background: rgba(15, 23, 42, 0.9);
      border: 1px solid rgba(239, 68, 68, 0.3);
      color: #fca5a5;
      padding: 8px;
      border-radius: 6px;
      font-size: 11px;
      font-family: monospace;
      margin-top: 6px;
      max-height: 160px;
      overflow: auto;
      white-space: pre-wrap;
      word-break: break-all;
    }

    .text-muted {
      color: var(--text-dim);
      font-style: italic;
    }

    .text-muted-ok {
      color: var(--text-dim);
    }

    /* Footer */
    .report-footer {
      text-align: center;
      margin-top: 32px;
      font-size: 12px;
      color: var(--text-dim);
    }

    @media print {
      body {
        background: #ffffff;
        color: #000000;
        padding: 0;
      }
      .header-actions, .filter-tabs, .search-box {
        display: none !important;
      }
      .kpi-card, .header-card, .table-container {
        box-shadow: none;
        border: 1px solid #ccc;
        background: #fff;
        color: #000;
      }
      .report-table th {
        background: #f1f5f9;
        color: #000;
      }
    }
  </style>
</head>
<body>
  <div class="report-container">
    <!-- Header -->
    <header class="header-card">
      <div class="header-left">
        <h1>📊 ${escapeHtml(data.title)}</h1>
        <div class="meta-bar">
          <div class="meta-item"><span>🌐 Environment:</span> <span class="meta-tag">${escapeHtml(data.environment)}</span></div>
          <div class="meta-item"><span>🔗 Application URL:</span> <span class="meta-tag">${escapeHtml(data.baseUrl)}</span></div>
          <div class="meta-item"><span>⏱️ Duration:</span> <span class="meta-tag">${escapeHtml(data.totalDuration)}</span></div>
          <div class="meta-item"><span>📅 Executed:</span> <span class="meta-tag">${escapeHtml(data.endTime)}</span></div>
        </div>
      </div>
      <div class="header-actions">
        <button class="btn btn-primary" onclick="exportToCsv()">📥 Export Excel / CSV</button>
        <button class="btn" onclick="window.print()">🖨️ Print / PDF</button>
      </div>
    </header>

    <!-- KPI Metrics Grid -->
    <section class="kpi-grid">
      <div class="kpi-card total">
        <div class="kpi-title">Total Test Cases</div>
        <div class="kpi-value">${data.totalTests}</div>
        <div class="kpi-sub">Total scenarios executed</div>
      </div>
      <div class="kpi-card passed">
        <div class="kpi-title">Passed Tests</div>
        <div class="kpi-value">${data.passedCount}</div>
        <div class="kpi-sub">Verified successfully</div>
      </div>
      <div class="kpi-card failed">
        <div class="kpi-title">Failed Tests</div>
        <div class="kpi-value">${data.failedCount}</div>
        <div class="kpi-sub">Errors or assertion failures</div>
      </div>
      <div class="kpi-card rate">
        <div class="kpi-title">Pass Rate</div>
        <div class="kpi-value">${passRate}%</div>
        <div class="kpi-sub">${data.passedCount} of ${data.totalTests} passed</div>
      </div>
      <div class="kpi-card status">
        <div class="kpi-title">Execution Status</div>
        <div style="margin-top: 6px;">
          <span class="badge ${overallBadgeClass}" style="font-size: 14px; padding: 6px 14px;">
            ${escapeHtml(data.overallStatus)}
          </span>
        </div>
        <div class="kpi-sub" style="margin-top: 6px;">${isSuccess ? 'All verification passed' : 'Action required on failures'}</div>
      </div>
    </section>

    <!-- Controls -->
    <section class="controls-card">
      <div class="filter-tabs">
        <button class="tab-btn active" onclick="filterStatus('ALL', this)">All Tests (${data.totalTests})</button>
        <button class="tab-btn" onclick="filterStatus('PASSED', this)">Passed (${data.passedCount})</button>
        <button class="tab-btn" onclick="filterStatus('FAILED', this)">Failed (${data.failedCount})</button>
        ${data.skippedCount > 0 ? `<button class="tab-btn" onclick="filterStatus('SKIPPED', this)">Skipped (${data.skippedCount})</button>` : ''}
      </div>
      <div class="search-box">
        <span class="search-icon">🔍</span>
        <input type="text" id="searchInput" class="search-input" placeholder="Search by test ID, scenario, module, URL, or status..." oninput="handleSearch()">
      </div>
    </section>

    <!-- Data Table -->
    <main class="table-container">
      <table class="report-table" id="reportTable">
        <thead>
          <tr>
            <th class="col-num">#</th>
            <th class="col-id">Test Case ID</th>
            <th class="col-module">Module</th>
            <th class="col-scenario">Test Scenario</th>
            <th class="col-url">Application URL</th>
            <th class="col-time">Execution Time</th>
            <th class="col-status">Status</th>
            <th class="col-error">Error Details</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>
    </main>

    <footer class="report-footer">
      <p>PowerConnect AI (PCAI) Automated Test Execution Report &bull; Generated automatically post-test execution</p>
    </footer>
  </div>

  <script>
    let currentFilter = 'ALL';

    function filterStatus(status, btnElement) {
      currentFilter = status;
      document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
      if (btnElement) btnElement.classList.add('active');
      applyFilters();
    }

    function handleSearch() {
      applyFilters();
    }

    function applyFilters() {
      const searchTerm = (document.getElementById('searchInput').value || '').toLowerCase();
      const rows = document.querySelectorAll('.table-row');

      rows.forEach(row => {
        const rowStatus = row.getAttribute('data-status');
        const matchesStatus = (currentFilter === 'ALL') || (rowStatus === currentFilter);
        const rowText = row.innerText.toLowerCase();
        const matchesSearch = !searchTerm || rowText.includes(searchTerm);

        if (matchesStatus && matchesSearch) {
          row.style.display = '';
        } else {
          row.style.display = 'none';
        }
      });
    }

    function exportToCsv() {
      const rows = Array.from(document.querySelectorAll('#reportTable tr'));
      const csvContent = rows.map(row => {
        const cells = Array.from(row.querySelectorAll('th, td'));
        return cells.map(cell => {
          let text = cell.innerText.replace(/\\r?\\n+/g, ' ').trim();
          return '"' + text.replace(/"/g, '""') + '"';
        }).join(',');
      }).join('\\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'test-execution-report.csv');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  </script>
</body>
</html>`;
}

/**
 * Generates Excel spreadsheet XML content.
 */
export function generateExcelSpreadsheetXml(data: ReportSummaryData): string {
  const rowsXml = data.testItems.map((item, idx) => `
    <Row>
      <Cell><Data ss:Type="Number">${idx + 1}</Data></Cell>
      <Cell><Data ss:Type="String">${escapeHtml(item.id)}</Data></Cell>
      <Cell><Data ss:Type="String">${escapeHtml(item.moduleName)}</Data></Cell>
      <Cell><Data ss:Type="String">${escapeHtml(item.testScenario)}</Data></Cell>
      <Cell><Data ss:Type="String">${escapeHtml(item.applicationUrl)}</Data></Cell>
      <Cell><Data ss:Type="String">${escapeHtml(item.executionTime)}</Data></Cell>
      <Cell ss:StyleID="${item.status === 'PASSED' ? 'sPass' : item.status === 'FAILED' ? 'sFail' : 'sSkip'}"><Data ss:Type="String">${escapeHtml(item.status)}</Data></Cell>
      <Cell><Data ss:Type="String">${escapeHtml(item.errorDetails)}</Data></Cell>
      <Cell><Data ss:Type="String">${escapeHtml(item.executionTimestamp)}</Data></Cell>
    </Row>
  `).join('');

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:html="http://www.w3.org/TR/REC-html40">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal">
   <Alignment ss:Vertical="Center"/>
   <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#000000"/>
  </Style>
  <Style ss:ID="sHeader">
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <Borders>
    <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/>
    <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/>
   </Borders>
   <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#FFFFFF" ss:Bold="1"/>
   <Interior ss:Color="#1E293B" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="sPass">
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#065F46" ss:Bold="1"/>
   <Interior ss:Color="#D1FAE5" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="sFail">
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#991B1B" ss:Bold="1"/>
   <Interior ss:Color="#FEE2E2" ss:Pattern="Solid"/>
  </Style>
  <Style ss:ID="sSkip">
   <Alignment ss:Horizontal="Center" ss:Vertical="Center"/>
   <Font ss:FontName="Calibri" ss:Size="11" ss:Color="#92400E" ss:Bold="1"/>
   <Interior ss:Color="#FEF3C7" ss:Pattern="Solid"/>
  </Style>
 </Styles>
 <Worksheet ss:Name="Execution Summary">
  <Table ss:DefaultColumnWidth="120">
   <Column ss:Width="160"/>
   <Column ss:Width="300"/>
   <Row>
    <Cell ss:StyleID="sHeader"><Data ss:Type="String">Metric</Data></Cell>
    <Cell ss:StyleID="sHeader"><Data ss:Type="String">Value</Data></Cell>
   </Row>
   <Row><Cell><Data ss:Type="String">Title</Data></Cell><Cell><Data ss:Type="String">${escapeHtml(data.title)}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Environment</Data></Cell><Cell><Data ss:Type="String">${escapeHtml(data.environment)}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Application Base URL</Data></Cell><Cell><Data ss:Type="String">${escapeHtml(data.baseUrl)}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Total Tests Executed</Data></Cell><Cell><Data ss:Type="Number">${data.totalTests}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Passed Tests</Data></Cell><Cell><Data ss:Type="Number">${data.passedCount}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Failed Tests</Data></Cell><Cell><Data ss:Type="Number">${data.failedCount}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Skipped Tests</Data></Cell><Cell><Data ss:Type="Number">${data.skippedCount}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Overall Status</Data></Cell><Cell ss:StyleID="${data.overallStatus === 'PASSED' ? 'sPass' : 'sFail'}"><Data ss:Type="String">${escapeHtml(data.overallStatus)}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Total Duration</Data></Cell><Cell><Data ss:Type="String">${escapeHtml(data.totalDuration)}</Data></Cell></Row>
   <Row><Cell><Data ss:Type="String">Report Timestamp</Data></Cell><Cell><Data ss:Type="String">${escapeHtml(data.endTime)}</Data></Cell></Row>
  </Table>
 </Worksheet>
 <Worksheet ss:Name="Test Results Details">
  <Table ss:DefaultColumnWidth="120">
   <Column ss:Width="40"/>
   <Column ss:Width="120"/>
   <Column ss:Width="160"/>
   <Column ss:Width="320"/>
   <Column ss:Width="240"/>
   <Column ss:Width="100"/>
   <Column ss:Width="90"/>
   <Column ss:Width="260"/>
   <Column ss:Width="120"/>
   <Row>
    <Cell ss:StyleID="sHeader"><Data ss:Type="String">#</Data></Cell>
    <Cell ss:StyleID="sHeader"><Data ss:Type="String">Test Case ID</Data></Cell>
    <Cell ss:StyleID="sHeader"><Data ss:Type="String">Module</Data></Cell>
    <Cell ss:StyleID="sHeader"><Data ss:Type="String">Test Scenario</Data></Cell>
    <Cell ss:StyleID="sHeader"><Data ss:Type="String">Application URL</Data></Cell>
    <Cell ss:StyleID="sHeader"><Data ss:Type="String">Execution Time</Data></Cell>
    <Cell ss:StyleID="sHeader"><Data ss:Type="String">Status</Data></Cell>
    <Cell ss:StyleID="sHeader"><Data ss:Type="String">Error Details</Data></Cell>
    <Cell ss:StyleID="sHeader"><Data ss:Type="String">Timestamp</Data></Cell>
   </Row>
   ${rowsXml}
  </Table>
 </Worksheet>
</Workbook>`;
}

/**
 * Generates CSV content.
 */
export function generateCsvReport(data: ReportSummaryData): string {
  const headers = [
    '#',
    'Test Case ID',
    'Module',
    'Test Scenario',
    'Application URL',
    'Execution Time',
    'Status',
    'Error Details',
    'Timestamp'
  ];

  const lines = [headers.map(escapeCsv).join(',')];

  data.testItems.forEach((item, index) => {
    lines.push([
      escapeCsv(index + 1),
      escapeCsv(item.id),
      escapeCsv(item.moduleName),
      escapeCsv(item.testScenario),
      escapeCsv(item.applicationUrl),
      escapeCsv(item.executionTime),
      escapeCsv(item.status),
      escapeCsv(item.errorDetails),
      escapeCsv(item.executionTimestamp),
    ].join(','));
  });

  return lines.join('\r\n');
}

/**
 * Saves all reports (HTML, Excel XML, CSV) into the designated reports directory.
 */
export function saveAllReports(
  data: ReportSummaryData,
  outputDir: string,
  baseFilename: string = 'test-execution-report'
): ReportGeneratedPaths {
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const htmlContent = generateHtmlReport(data);
  const csvContent = generateCsvReport(data);
  const excelXmlContent = generateExcelSpreadsheetXml(data);

  const htmlPath = path.join(outputDir, `${baseFilename}.html`);
  const csvPath = path.join(outputDir, `${baseFilename}.csv`);
  const excelPath = path.join(outputDir, `${baseFilename}.xls`);

  fs.writeFileSync(htmlPath, htmlContent, 'utf-8');
  fs.writeFileSync(csvPath, csvContent, 'utf-8');
  fs.writeFileSync(excelPath, excelXmlContent, 'utf-8');

  // Also create a timestamped copy for record keeping
  const timestampStr = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const historyDir = path.join(outputDir, 'history');
  if (!fs.existsSync(historyDir)) {
    fs.mkdirSync(historyDir, { recursive: true });
  }
  fs.writeFileSync(path.join(historyDir, `${baseFilename}-${timestampStr}.html`), htmlContent, 'utf-8');

  return { htmlPath, csvPath, excelPath };
}
