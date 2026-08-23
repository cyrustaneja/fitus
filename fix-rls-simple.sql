DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON public.profiles; -- wait, previous script had "Users can view own profile"

CREATE POLICY "Anyone can view profiles" ON public.profiles FOR SELECT USING (true);
