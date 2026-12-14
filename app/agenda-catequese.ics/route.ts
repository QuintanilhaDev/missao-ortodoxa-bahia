import { ics } from '@/lib/agenda';

export const dynamic = 'force-static';

export function GET() {
  return new Response(ics('todas'), { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
}
