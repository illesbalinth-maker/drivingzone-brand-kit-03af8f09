CREATE TABLE public.review_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT '',
  age text NOT NULL DEFAULT '',
  text text NOT NULL DEFAULT '',
  rating integer NOT NULL DEFAULT 5,
  status text NOT NULL DEFAULT 'pending',
  show_on_home boolean NOT NULL DEFAULT false,
  locale text NOT NULL DEFAULT 'hu',
  submitter_hash text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.review_submissions TO service_role;

ALTER TABLE public.review_submissions ENABLE ROW LEVEL SECURITY;

-- No policies for anon/authenticated: all access goes through the server
-- using the service role key, matching the site_content model.

CREATE TRIGGER set_updated_at_review_submissions
BEFORE UPDATE ON public.review_submissions
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX review_submissions_status_created_idx
  ON public.review_submissions (status, created_at DESC);