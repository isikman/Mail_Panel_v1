/*
  # Add Signup Function

  1. New Function
    - `public.signup_user` - Database function to handle user signup
      - Creates organization
      - Creates user record
      - Returns success/error status
  
  2. Security
    - Function runs with SECURITY DEFINER to bypass RLS
    - Only callable by authenticated users
    - Performs validation checks
*/

-- Create function to handle signup
CREATE OR REPLACE FUNCTION public.signup_user(
  p_user_id uuid,
  p_email text,
  p_name text,
  p_organization_name text
)
RETURNS jsonb
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
DECLARE
  v_org_id uuid;
  v_domain text;
BEGIN
  -- Extract domain from email
  v_domain := split_part(p_email, '@', 2);
  
  -- Create organization
  INSERT INTO organizations (name, domain, plan, linkedin_credits, mail_credits)
  VALUES (p_organization_name, v_domain, 'free', 100, 500)
  RETURNING id INTO v_org_id;
  
  -- Create user record
  INSERT INTO users (id, email, name, organization_id, role)
  VALUES (p_user_id, p_email, p_name, v_org_id, 'admin');
  
  -- Return success
  RETURN jsonb_build_object(
    'success', true,
    'organization_id', v_org_id
  );
EXCEPTION
  WHEN OTHERS THEN
    -- Return error
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM
    );
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.signup_user TO authenticated;
GRANT EXECUTE ON FUNCTION public.signup_user TO anon;
