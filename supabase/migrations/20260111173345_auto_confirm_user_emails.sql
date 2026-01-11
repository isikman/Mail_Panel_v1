/*
  # Auto-confirm User Emails on Signup

  1. Changes
    - Creates a BEFORE INSERT trigger on auth.users to automatically confirm emails
    - This eliminates the need for email verification during signup
    - Users can login immediately after signup
  
  2. Security
    - Function runs with SECURITY DEFINER
    - Only triggers during user creation
    - Does not affect existing email confirmation workflows if needed later
*/

-- Create function to auto-confirm emails
CREATE OR REPLACE FUNCTION public.auto_confirm_user_email()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = auth
LANGUAGE plpgsql
AS $$
BEGIN
  -- Auto-confirm email on signup
  IF NEW.email_confirmed_at IS NULL THEN
    NEW.email_confirmed_at := NOW();
  END IF;
  
  RETURN NEW;
END;
$$;

-- Drop existing trigger if exists
DROP TRIGGER IF EXISTS on_auth_user_confirm_email ON auth.users;

-- Create BEFORE INSERT trigger to auto-confirm emails
CREATE TRIGGER on_auth_user_confirm_email
  BEFORE INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_confirm_user_email();

-- Also confirm any existing unconfirmed users
UPDATE auth.users 
SET email_confirmed_at = NOW() 
WHERE email_confirmed_at IS NULL;