import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const { email, password, name, organizationName } = await request.json();

    if (!email || !password || !name || !organizationName) {
      return NextResponse.json(
        { success: false, error: 'Tüm alanlar zorunludur' },
        { status: 400 }
      );
    }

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

    const { data: orgData, error: orgError } = await supabase
      .from('organizations')
      .insert({
        name: organizationName,
        domain: email.split('@')[1] || '',
        plan: 'free',
        linkedin_credits: 100,
        mail_credits: 500,
      })
      .select()
      .single();

    if (orgError || !orgData) {
      console.error('Organization creation error:', orgError);
      return NextResponse.json(
        { success: false, error: 'Organizasyon oluşturulamadı' },
        { status: 500 }
      );
    }

    const { error: userError } = await supabase
      .from('users')
      .insert({
        id: userId,
        email,
        name,
        organization_id: orgData.id,
        role: 'admin',
      });

    if (userError) {
      console.error('User creation error:', userError);
      return NextResponse.json(
        { success: false, error: 'Kullanıcı oluşturulamadı' },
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
