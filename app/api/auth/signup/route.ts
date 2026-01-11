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

    if (authError) {
      console.error('Signup auth error:', authError);
      let errorMessage = authError.message || 'Kayıt başarısız';
      if (authError.message?.includes('already registered')) {
        errorMessage = 'Bu e-posta adresi zaten kullanılıyor';
      }
      return NextResponse.json(
        { success: false, error: errorMessage },
        { status: 400 }
      );
    }

    if (!authData.user) {
      console.error('No user returned from signup');
      return NextResponse.json(
        { success: false, error: 'Kullanıcı oluşturulamadı' },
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
      let errorMessage = functionError.message || 'Database hatası';
      if (functionError.message?.includes('duplicate')) {
        errorMessage = 'Bu kullanıcı zaten kayıtlı. Lütfen giriş yapın.';
      }
      return NextResponse.json(
        { success: false, error: errorMessage },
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
