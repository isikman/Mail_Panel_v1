import { NextResponse } from 'next/server';
import { authService } from '@/lib/data-service';

export async function POST(request: Request) {
  try {
    const { email, password } = await request.json();

    const user = await authService.login(email, password);

    if (user) {
      return NextResponse.json({
        success: true,
        user: { email: user.email, name: user.name }
      });
    }

    return NextResponse.json({ success: false, error: 'Invalid credentials' }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Server error' }, { status: 500 });
  }
}
