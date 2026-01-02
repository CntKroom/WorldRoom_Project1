-- Fix security definer view by setting security_invoker = true
-- This makes the view use the permissions of the querying user, not the view creator
ALTER VIEW public.public_profiles SET (security_invoker = true);