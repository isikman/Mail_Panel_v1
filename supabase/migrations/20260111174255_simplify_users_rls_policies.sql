/*
  # Simplify Users Table RLS Policies

  1. Changes
    - Removes all circular dependency policies
    - Keeps only the simple direct auth check
    - Users can read their own profile directly
  
  2. Security
    - Users can always read their own profile
    - No circular dependencies
*/

-- Drop all existing policies on users table
DROP POLICY IF EXISTS "Users can read own profile" ON users;
DROP POLICY IF EXISTS "Users can read users in same organization" ON users;
DROP POLICY IF EXISTS "Users can view users in own organization" ON users;
DROP POLICY IF EXISTS "Users can view own profile" ON users;
DROP POLICY IF EXISTS "Users can update own profile" ON users;

-- Create simple, non-circular policies
CREATE POLICY "Users can read own profile"
  ON users FOR SELECT
  TO authenticated
  USING (id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());