/*
  # Fix Users Table RLS Policies

  1. Changes
    - Removes circular dependency in users table RLS policies
    - Simplifies policy to allow users to view their own profile
    - Allows users to view other users in their organization without circular reference
  
  2. Security
    - Users can always read their own profile
    - Users can view other users through a non-circular check
*/

-- Drop existing problematic policies
DROP POLICY IF EXISTS "Users can view users in own organization" ON users;
DROP POLICY IF EXISTS "Users can view own profile" ON users;

-- Create a simple policy that allows users to read their own record
CREATE POLICY "Users can read own profile"
  ON users FOR SELECT
  TO authenticated
  USING (id = auth.uid());

-- Create a policy that allows viewing users in the same organization
-- This uses EXISTS to avoid the circular dependency
CREATE POLICY "Users can read users in same organization"
  ON users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users u1, users u2
      WHERE u1.id = auth.uid()
      AND u2.id = users.id
      AND u1.organization_id = u2.organization_id
    )
  );