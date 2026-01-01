-- Create a public donation events table for realtime popups (no balances, safe to expose)
CREATE TABLE IF NOT EXISTS public.donation_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transaction_id uuid NOT NULL UNIQUE,
  creator_id uuid NOT NULL,
  donor_id uuid NOT NULL,
  amount integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.donation_events ENABLE ROW LEVEL SECURITY;

-- Anyone can read donation events (needed so viewers receive realtime)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'donation_events'
      AND policyname = 'Donation events are viewable by everyone'
  ) THEN
    CREATE POLICY "Donation events are viewable by everyone"
    ON public.donation_events
    FOR SELECT
    USING (true);
  END IF;
END $$;

-- Lock down write access from clients (only triggers/server-side)
REVOKE ALL ON TABLE public.donation_events FROM anon, authenticated;
GRANT SELECT ON TABLE public.donation_events TO anon, authenticated;

-- Function to create a donation event when a tip is sent
CREATE OR REPLACE FUNCTION public.create_donation_event_from_tip_sent()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_creator_id uuid;
BEGIN
  IF NEW.type = 'tip_sent' THEN
    v_creator_id := (NEW.metadata->>'creator_id')::uuid;

    IF v_creator_id IS NOT NULL THEN
      INSERT INTO public.donation_events (transaction_id, creator_id, donor_id, amount, created_at)
      VALUES (NEW.id, v_creator_id, NEW.user_id, abs(NEW.amount), NEW.created_at)
      ON CONFLICT (transaction_id) DO NOTHING;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

-- Trigger on koi_transactions
DROP TRIGGER IF EXISTS trg_create_donation_event_from_tip_sent ON public.koi_transactions;
CREATE TRIGGER trg_create_donation_event_from_tip_sent
AFTER INSERT ON public.koi_transactions
FOR EACH ROW
EXECUTE FUNCTION public.create_donation_event_from_tip_sent();

-- Enable realtime for donation_events
ALTER TABLE public.donation_events REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.donation_events;
