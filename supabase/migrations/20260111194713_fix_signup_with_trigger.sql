/*
  # Fix Signup Process with Auth Trigger

  1. Changes
    - Drop the manual signup_user function approach
    - Create a trigger that automatically creates organization and user when auth.users record is created
    - Use user metadata to store name and organization_name during signup
  
  2. Security
    - Trigger runs with SECURITY DEFINER
    - Automatically handles organization and user creation
*/

-- Drop old signup function
DROP FUNCTION IF EXISTS public.signup_user(uuid, text, text, text);

-- Create function to handle user creation on auth signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_org_id uuid;
  v_domain text;
  v_name text;
  v_org_name text;
BEGIN
  -- Get metadata from raw_user_meta_data
  v_name := NEW.raw_user_meta_data->>'name';
  v_org_name := NEW.raw_user_meta_data->>'organization_name';
  
  -- If metadata is missing, use defaults
  IF v_name IS NULL THEN
    v_name := split_part(NEW.email, '@', 1);
  END IF;
  
  IF v_org_name IS NULL THEN
    v_org_name := split_part(NEW.email, '@', 2);
  END IF;
  
  -- Extract domain from email
  v_domain := split_part(NEW.email, '@', 2);
  
  -- Create organization
  INSERT INTO organizations (name, domain, plan, linkedin_credits, mail_credits)
  VALUES (v_org_name, v_domain, 'free', 100, 500)
  RETURNING id INTO v_org_id;
  
  -- Create user record
  INSERT INTO users (id, email, name, organization_id, role)
  VALUES (NEW.id, NEW.email, v_name, v_org_id, 'admin');
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE WARNING 'Error creating user/org: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- Drop existing trigger if exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger to run after user signup
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
