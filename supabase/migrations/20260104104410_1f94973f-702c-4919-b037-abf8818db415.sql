-- Add date_of_birth column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN date_of_birth DATE;

-- Add a check constraint to ensure date_of_birth is in the past
ALTER TABLE public.profiles
ADD CONSTRAINT check_date_of_birth_past CHECK (date_of_birth < CURRENT_DATE);

-- Add a check constraint to ensure user is at least 18 years old
ALTER TABLE public.profiles
ADD CONSTRAINT check_user_is_adult CHECK (
  date_of_birth IS NULL OR 
  date_of_birth <= (CURRENT_DATE - INTERVAL '18 years')::DATE
);

-- Update the handle_new_user function to include date_of_birth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public 
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, date_of_birth)
  VALUES (
    new.id, 
    COALESCE(new.raw_user_meta_data ->> 'username', 'User_' || LEFT(new.id::text, 8)),
    (new.raw_user_meta_data ->> 'date_of_birth')::DATE
  );
  RETURN new;
END;
$$;