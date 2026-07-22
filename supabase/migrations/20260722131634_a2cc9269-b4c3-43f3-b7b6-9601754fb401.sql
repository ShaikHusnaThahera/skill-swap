
-- 1. Restrict email column visibility on profiles via column-level grants
REVOKE SELECT ON public.profiles FROM authenticated, anon;
GRANT SELECT (
  id, full_name, avatar_url, bio, branch, college, experience_level,
  interests, location, github_url, linkedin_url, portfolio_url,
  availability, streak_days, xp_points, year, created_at, updated_at
) ON public.profiles TO authenticated;

-- Owner can read their own email through a security definer function
CREATE OR REPLACE FUNCTION public.get_my_email()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT email FROM public.profiles WHERE id = auth.uid();
$$;

REVOKE ALL ON FUNCTION public.get_my_email() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_my_email() TO authenticated;

-- 2. Reviews: require completed session between reviewer and reviewee
DROP POLICY IF EXISTS "Users create own reviews" ON public.reviews;
CREATE POLICY "Users create own reviews"
ON public.reviews
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = reviewer_id
  AND reviewer_id <> reviewee_id
  AND EXISTS (
    SELECT 1 FROM public.sessions s
    WHERE s.id = reviews.session_id
      AND s.status = 'completed'
      AND (
        (s.mentor_id = reviews.reviewer_id AND s.learner_id = reviews.reviewee_id)
        OR
        (s.learner_id = reviews.reviewer_id AND s.mentor_id = reviews.reviewee_id)
      )
  )
);
