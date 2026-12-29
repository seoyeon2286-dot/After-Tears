/*
# Tighten posts permissions to what the app actually uses

1. Plain-English explanation
- The security linter flagged that anyone could update or delete ANY post freely.
- The app never deletes posts, and never edits a post's text or nickname after it is
  written. The only things that change over time are the hug counter, the two-slot
  vote tally, and the comment list.
- This migration removes the DELETE privilege entirely and narrows UPDATE so only
  those three fields can be changed. Post text, nickname, room, and tag become
  immutable once posted, which also prevents identity spoofing on existing posts.

2. Modified Tables
- `posts`: no schema change. Privilege and policy changes only.

3. Security changes
- Revoke DELETE on `posts` from anon and authenticated; drop the delete policy.
- Revoke table-level UPDATE; grant UPDATE only on columns `hugs`, `votes`, `comments`
  to anon and authenticated (the fields the app's interactions modify).
- UPDATE/DELETE policies replaced accordingly (no always-true DELETE policy remains).
*/

REVOKE DELETE ON posts FROM anon, authenticated;
REVOKE UPDATE ON posts FROM anon, authenticated;

GRANT UPDATE (hugs, votes, comments) ON posts TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can delete posts" ON posts;

DROP POLICY IF EXISTS "Anyone can update posts" ON posts;
CREATE POLICY "Anyone can update posts"
ON posts FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (
  char_length(nick) > 0
  AND char_length(body) > 0
  AND char_length(body) <= 500
  AND room IN ('free', 'back', 't', 'f')
);
