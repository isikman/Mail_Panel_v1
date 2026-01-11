/*
  # Create Auth Trigger for Automatic User Profile Creation

  1. Changes
    - Creates a trigger function that runs after a new user signs up in auth.users
    - Automatically creates organization and user profile
    - Reads organization name from user metadata
  
  2. Security
    - Function runs with SECURITY DEFINER to bypass RLS
    - Only triggered by auth system
    - Handles errors gracefully
*/

-- Create trigger function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_org_id uuid;
  v_domain text;
  v_org_name text;
  v_user_name text;
BEGIN
  -- Extract metadata
  v_org_name := COALESCE(NEW.raw_user_meta_data->>'organization_name', 'My Organization');
  v_user_name := COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email, '@', 1));
  v_domain := split_part(NEW.email, '@', 2);
  
  -- Create organization
  INSERT INTO organizations (name, domain, plan, linkedin_credits, mail_credits)
  VALUES (v_org_name, v_domain, 'free', 100, 500)
  RETURNING id INTO v_org_id;
  
  -- Create user record
  INSERT INTO users (id, email, name, organization_id, role)
  VALUES (NEW.id, NEW.email, v_user_name, v_org_id, 'admin');
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail the auth signup
    RAISE WARNING 'Error creating user profile: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- Drop existing trigger if exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger on auth.users table
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
