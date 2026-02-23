import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  const error = request.nextUrl.searchParams.get('error');

  if (error) {
    return NextResponse.redirect(new URL('/?spotify_error=' + error, request.url));
  }

  return NextResponse.redirect(new URL('/?spotify_code=' + code, request.url));
}
