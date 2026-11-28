import { NextRequest } from 'next/server';
import { GET as handleCallback } from '@/app/api/integrations/[provider]/callback/route';

export async function GET(req: NextRequest) {
  return handleCallback(req, {
    params: Promise.resolve({ provider: 'google-drive' }),
  });
}
