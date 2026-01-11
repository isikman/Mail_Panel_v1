-- Database Cleanup Script
-- Bu SQL komutlarını Supabase SQL Editor'da çalıştırın

-- 1. Users tablosunu temizle
DELETE FROM public.users;

-- 2. Organizations tablosunu temizle
DELETE FROM public.organizations;

-- 3. Diğer tablolardaki test verilerini temizle (varsa)
DELETE FROM public.contacts;
DELETE FROM public.campaigns;
DELETE FROM public.email_history;
DELETE FROM public.leads;

-- Not: Bu komutları çalıştırdıktan sonra,
-- Authentication > Users bölümünden de kullanıcıları manuel olarak silmeyi unutmayın!
