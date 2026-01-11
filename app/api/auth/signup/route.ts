import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export async function POST(request: Request) {
  try {
    const { email, password, name, organizationName } = await request.json();

    if (!email || !password || !name || !organizationName) {
      return NextResponse.json(
        { success: false, error: 'Tüm alanlar zorunludur' },
        { status: 400 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (authError || !authData.user) {
      console.error('Signup auth error:', authError);
      return NextResponse.json(
        { success: false, error: authError?.message || 'Kayıt başarısız' },
        { status: 400 }
      );
    }

    const userId = authData.user.id;

    const { data: functionResult, error: functionError } = await supabase.rpc('signup_user', {
      p_user_id: userId,
      p_email: email,
      p_name: name,
      p_organization_name: organizationName,
    });

    if (functionError) {
      console.error('Function error:', functionError);
      return NextResponse.json(
        { success: false, error: 'Kayıt sırasında bir hata oluştu' },
        { status: 500 }
      );
    }

    if (!functionResult?.success) {
      console.error('Function returned error:', functionResult?.error);
      return NextResponse.json(
        { success: false, error: functionResult?.error || 'Kayıt başarısız' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      user: { email, name },
    });
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { success: false, error: 'Kayıt sırasında bir hata oluştu' },
      { status: 500 }
    );
  }
}
