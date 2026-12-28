import vm from 'node:vm';

export interface TestCase {
  name: string;
  input: unknown[];
  expected: unknown;
}

export interface ExecutionResult {
  success: boolean;
  stdout: string;
  stderr: string;
  durationMs: number;
  passedTests: number;
  totalTests: number;
  testResults: Array<{
    name: string;
    passed: boolean;
    actual?: string;
    expected?: string;
    error?: string;
  }>;
  runner: 'node-vm' | 'piston';
}

export function executeJavaScriptWithTests(params: {
  code: string;
  functionName?: string;
  testCases?: TestCase[];
}): ExecutionResult {
  const start = Date.now();
  const logs: string[] = [];
  const errors: string[] = [];

  const sandboxConsole = {
    log: (...args: unknown[]) => {
      logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' '));
    },
    error: (...args: unknown[]) => {
      errors.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' '));
    },
    warn: (...args: unknown[]) => {
      logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' '));
    },
  };

  const context = vm.createContext({
    console: sandboxConsole,
    Math,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Map,
    Set,
  });

  try {
    const script = new vm.Script(params.code, { filename: 'student_solution.js' });
    script.runInContext(context, { timeout: 1500 });

    const testCases = params.testCases ?? [];
    const testResults: ExecutionResult['testResults'] = [];
    let passedTests = 0;

    if (params.functionName && testCases.length > 0) {
      const fn = (context as Record<string, unknown>)[params.functionName];
      if (typeof fn !== 'function') {
        return {
          success: false,
          stdout: logs.join('\n'),
          stderr: `Function "${params.functionName}" was not defined in your code.`,
          durationMs: Date.now() - start,
          passedTests: 0,
          totalTests: testCases.length,
          testResults: testCases.map((tc) => ({
            name: tc.name,
            passed: false,
            expected: JSON.stringify(tc.expected),
            error: `Missing function ${params.functionName}`,
          })),
          runner: 'node-vm',
        };
      }

      for (const tc of testCases) {
        try {
          const actual = (fn as (...args: unknown[]) => unknown)(...structuredClone(tc.input));
          const passed = JSON.stringify(actual) === JSON.stringify(tc.expected);
          if (passed) passedTests++;
          testResults.push({
            name: tc.name,
            passed,
            actual: JSON.stringify(actual),
            expected: JSON.stringify(tc.expected),
          });
        } catch (err) {
          testResults.push({
            name: tc.name,
            passed: false,
            expected: JSON.stringify(tc.expected),
            error: err instanceof Error ? err.message : String(err),
          });
        }
      }
    }

    return {
      success: errors.length === 0,
      stdout: logs.join('\n'),
      stderr: errors.join('\n'),
      durationMs: Date.now() - start,
      passedTests,
      totalTests: testCases.length,
      testResults,
      runner: 'node-vm',
    };
  } catch (err) {
    return {
      success: false,
      stdout: logs.join('\n'),
      stderr: err instanceof Error ? err.message : String(err),
      durationMs: Date.now() - start,
      passedTests: 0,
      totalTests: params.testCases?.length ?? 0,
      testResults: [],
      runner: 'node-vm',
    };
  }
}

export async function executeWithPiston(params: {
  language: string;
  code: string;
}): Promise<ExecutionResult> {
  const start = Date.now();
  const pistonUrl = process.env.PISTON_API_URL || 'https://emkc.org/api/v2/piston/execute';
  const runtimeMap: Record<string, { language: string; version: string }> = {
    python: { language: 'python', version: '3.10.0' },
    cpp: { language: 'c++', version: '10.2.0' },
    java: { language: 'java', version: '15.0.2' },
    typescript: { language: 'typescript', version: '5.0.3' },
  };
  const runtime = runtimeMap[params.language];
  if (!runtime) {
    return {
      success: false,
      stdout: '',
      stderr: `Unsupported external runtime: ${params.language}`,
      durationMs: Date.now() - start,
      passedTests: 0,
      totalTests: 0,
      testResults: [],
      runner: 'piston',
    };
  }

  try {
    const response = await fetch(pistonUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        language: runtime.language,
        version: runtime.version,
        files: [{ content: params.code }],
      }),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      throw new Error(`Code runner returned ${response.status}`);
    }

    const payload = (await response.json()) as {
      run?: { stdout?: string; stderr?: string; code?: number };
    };
    const stdout = payload.run?.stdout ?? '';
    const stderr = payload.run?.stderr ?? '';
    return {
      success: (payload.run?.code ?? 1) === 0 && !stderr,
      stdout,
      stderr,
      durationMs: Date.now() - start,
      passedTests: 0,
      totalTests: 0,
      testResults: [],
      runner: 'piston',
    };
  } catch (err) {
    return {
      success: false,
      stdout: '',
      stderr:
        err instanceof Error
          ? `Remote compiler unavailable (${err.message}). Switch to JavaScript for built-in instant sandbox execution.`
          : 'Remote compiler unavailable.',
      durationMs: Date.now() - start,
      passedTests: 0,
      totalTests: 0,
      testResults: [],
      runner: 'piston',
    };
  }
}
