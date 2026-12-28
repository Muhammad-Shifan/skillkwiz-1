import { NextResponse } from 'next/server';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function maskTarget(channel: 'email' | 'phone', target: string): string {
  const trimmed = target.trim();
  if (channel === 'email') {
    const atIndex = trimmed.indexOf('@');
    if (atIndex <= 1) return trimmed;
    const local = trimmed.slice(0, atIndex);
    const domain = trimmed.slice(atIndex);
    return `${local.slice(0, 2)}${'*'.repeat(Math.max(2, local.length - 2))}${domain}`;
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length <= 4) return digits;
  return `${'*'.repeat(digits.length - 4)}${digits.slice(-4)}`;
}

function generateSixDigitOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      channel?: 'email' | 'phone';
      target?: string;
    };

    const channel = body.channel;
    const target = body.target?.trim() ?? '';

    if (channel !== 'email' && channel !== 'phone') {
      return NextResponse.json(
        { ok: false, message: 'Invalid OTP channel.' },
        { status: 400 }
      );
    }

    if (channel === 'email' && !EMAIL_REGEX.test(target)) {
      return NextResponse.json(
        { ok: false, message: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (channel === 'phone' && target.replace(/\D/g, '').length < 10) {
      return NextResponse.json(
        { ok: false, message: 'Please enter a valid 10-digit phone number.' },
        { status: 400 }
      );
    }

    const backendUrl = process.env.OTP_API_URL;
    if (backendUrl) {
      const upstream = await fetch(`${backendUrl.replace(/\/$/, '')}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ channel, target }),
      });
      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        return NextResponse.json(
          { ok: false, message: data.message || 'Failed to send OTP.' },
          { status: upstream.status }
        );
      }
      return NextResponse.json({
        ok: true,
        mode: 'live',
        challengeToken: data.challengeToken ?? null,
        message: `OTP sent to ${maskTarget(channel, target)}.`,
      });
    }

    const previewOtp = generateSixDigitOtp();
    const challengeToken = Buffer.from(
      JSON.stringify({ channel, target, otp: previewOtp, issuedAt: Date.now() })
    ).toString('base64url');

    return NextResponse.json({
      ok: true,
      mode: 'preview',
      previewOtp,
      challengeToken,
      message: `OTP sent to ${maskTarget(channel, target)}.`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Unable to process OTP request.' },
      { status: 400 }
    );
  }
}
