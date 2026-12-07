CREATE TABLE IF NOT EXISTS public.wellbnb_member_content (
  id text PRIMARY KEY,
  content jsonb NOT NULL
);

ALTER TABLE public.wellbnb_member_content ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.wellbnb_member_content FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.wellbnb_member_content TO service_role;
