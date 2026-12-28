import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { executeJavaScriptWithTests, executeWithPiston, type TestCase } from '@/lib/code/executor';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();

  if (claimsError || !claimsData?.claims?.sub) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json()) as {
    language?: string;
    code?: string;
    functionName?: string;
    testCases?: TestCase[];
  };

  const language = body.language ?? 'javascript';
  const code = body.code ?? '';

  if (!code.trim()) {
    return NextResponse.json({ error: 'Code cannot be empty.' }, { status: 400 });
  }

  if (language === 'javascript') {
    const result = executeJavaScriptWithTests({
      code,
      functionName: body.functionName,
      testCases: body.testCases,
    });
    return NextResponse.json(result);
  }

  const result = await executeWithPiston({ language, code });
  return NextResponse.json(result);
}
