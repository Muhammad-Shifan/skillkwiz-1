import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      channel?: 'email' | 'phone';
      target?: string;
      otp?: string;
      challengeToken?: string | null;
    };

    const channel = body.channel;
    const target = body.target?.trim() ?? '';
    const otp = body.otp?.trim() ?? '';
    const challengeToken = body.challengeToken ?? null;

    if (channel !== 'email' && channel !== 'phone') {
      return NextResponse.json(
        { ok: false, message: 'Invalid OTP channel.' },
        { status: 400 }
      );
    }

    if (!/^\d{6}$/.test(otp)) {
      return NextResponse.json(
        { ok: false, message: 'Please enter a valid 6-digit numeric OTP.' },
        { status: 400 }
      );
    }

    const backendUrl = process.env.OTP_API_URL;
    if (backendUrl) {
      const upstream = await fetch(`${backendUrl.replace(/\/$/, '')}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, target, otp, challengeToken }),
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok || !data.verified) {
        return NextResponse.json(
          { ok: false, message: data.message || 'Invalid or expired OTP.' },
          { status: upstream.ok ? 400 : upstream.status }
        );
      }
      return NextResponse.json({ ok: true, verified: true });
    }

    if (!challengeToken) {
      return NextResponse.json(
        { ok: false, message: 'Please request a new OTP first.' },
        { status: 400 }
      );
    }

    let decoded: { channel?: string; target?: string; otp?: string } | null = null;
    try {
      decoded = JSON.parse(
        Buffer.from(challengeToken, 'base64url').toString('utf8')
      );
    } catch {
      decoded = null;
    }

    if (
      !decoded ||
      decoded.channel !== channel ||
      decoded.target !== target ||
      decoded.otp !== otp
    ) {
      return NextResponse.json(
        { ok: false, message: 'Incorrect OTP. Please check the code and try again.' },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, verified: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Unable to verify OTP.' },
      { status: 400 }
    );
  }
}
