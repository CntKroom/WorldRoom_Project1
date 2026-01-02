-- Drop the overly permissive policy
DROP POLICY IF EXISTS "Donation events are viewable by everyone" ON public.donation_events;

-- Create policy for donors to view their own donations
CREATE POLICY "Donors can view their own donations"
ON public.donation_events
FOR SELECT
TO authenticated
USING (auth.uid() = donor_id);

-- Create policy for creators to view donations they received
CREATE POLICY "Creators can view donations they received"
ON public.donation_events
FOR SELECT
TO authenticated
USING (auth.uid() = creator_id);