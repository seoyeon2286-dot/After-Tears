/*
# Create posts table for the anonymous community rooms

1. Plain-English explanation
- The app ("새벽서랍") has anonymous community chat rooms ("수다방").
- This migration creates one shared table that stores every post in those rooms,
  including its comments, hug count, and vote counts.
- The app has no sign-in: everyone connects anonymously, and posts are intentionally
  shared and visible to all visitors of the app.
- Private data (journal logs, letters) intentionally stays on the user's device and
  is NOT stored here, matching the app's promise that letters are never sent anywhere.

2. New Tables
- `posts`
  - `id` (bigint, primary key, auto-incrementing)
  - `room` (text, not null): which chat room the post belongs to ('free', 'back', 't', 'f')
  - `nick` (text, not null): display nickname
  - `days_since` (integer, not null, default 0): the author's day count shown as "D+n"
  - `tag` (text, nullable): optional "hardest point right now" tag
  - `body` (text, not null): the post content
  - `hugs` (integer, not null, default 0): hug counter
  - `votes` (integer array, not null, default '{0,0}'): two-slot vote tally for the reconnection debate room
  - `comments` (jsonb, not null, default '[]'): ordered list of comment strings
  - `owner_key` (text, nullable): random device-generated key identifying the author's
    browser, used only to highlight "my posts" in the My page
  - `created_at` (timestamp with time zone, default now())

3. Modified Tables
- None.

4. Security
- Row Level Security enabled on `posts`.
- Four separate policies (SELECT / INSERT / UPDATE / DELETE) for anon + authenticated,
  because this is a deliberately shared, single-tenant community with no sign-in.
- SELECT, INSERT, UPDATE, DELETE granted to anon and authenticated so the anon-key
  frontend can read and write.

5. Seed data
- The eight example posts shown on first visit are inserted with fixed ids 101-108 so
  re-running or rebuilding the database does not duplicate them. The id column is
  GENERATED ALWAYS, so the seed insert uses OVERRIDING SYSTEM VALUE. Afterwards the
  identity sequence is advanced past the seeded ids so future inserts do not collide.

6. Important notes
- No user_id / auth.uid() ownership: the data model is intentionally public.
- No top-level transaction control statements are used.
*/

CREATE TABLE IF NOT EXISTS posts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  room text NOT NULL,
  nick text NOT NULL,
  days_since integer NOT NULL DEFAULT 0,
  tag text,
  body text NOT NULL,
  hugs integer NOT NULL DEFAULT 0,
  votes integer[] NOT NULL DEFAULT '{0,0}',
  comments jsonb NOT NULL DEFAULT '[]'::jsonb,
  owner_key text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON posts TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can read posts" ON posts;
CREATE POLICY "Anyone can read posts"
ON posts FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Anyone can write posts" ON posts;
CREATE POLICY "Anyone can write posts"
ON posts FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(nick) > 0
  AND char_length(body) > 0
  AND char_length(body) <= 500
  AND room IN ('free', 'back', 't', 'f')
);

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

DROP POLICY IF EXISTS "Anyone can delete posts" ON posts;
CREATE POLICY "Anyone can delete posts"
ON posts FOR DELETE
TO anon, authenticated
USING (true);

INSERT INTO posts (id, room, nick, days_since, tag, body, hugs, votes, comments, created_at) OVERRIDING SYSTEM VALUE VALUES
(101, 'free', '다정한 고양이', 3, NULL, '새벽 3시만 되면 눈이 떠져요. 습관처럼 그 사람 프로필을 확인하고, 바뀐 게 없으면 안심했다가 또 서운해져요.', 43, '{0,0}', '["저도 그랬어요. 숨김 처리하고 조금 잘 자게 됐어요."]'::jsonb, now() - interval '3 days'),
(102, 'free', '씩씩한 고래', 112, NULL, '밥이 안 넘어가던 제가 오늘 떡볶이 2인분을 먹었어요. 진짜 지나가긴 하네요.', 12, '{0,0}', '["이 글 읽고 힘났어요!"]'::jsonb, now() - interval '2 days'),
(103, 'back', '수줍은 토끼', 27, NULL, '4년 만나고 헤어졌는데 “잘 지내?” 한마디가 왔어요. 헤어진 이유는 잦은 거짓말이었고, 사과는 없었어요. 가능성 있을까요?', 53, '{5,23}', '["사과도 변화도 없다면 안부일 뿐일 수 있어요."]'::jsonb, now() - interval '2 days'),
(104, 'back', '느긋한 거북이', 18, NULL, '서로 취업 준비로 지쳐서 헤어졌어요. 어제 제 스토리를 다 보고, 친구에게 제 안부를 물었대요.', 40, '{19,11}', '["상황이 달라진 뒤 직접 연락이 오는지 보세요."]'::jsonb, now() - interval '1 day'),
(105, 't', '냉철한 부엉이', 11, NULL, '바쁘다며 연락을 줄이더니 헤어지재요. 그런데 제 연락은 다 읽어요. 팩폭 부탁해요.', 19, '{0,0}', '["읽는 건 쉽고, 만나러 오는 건 선택이에요. 선택하지 않은 쪽을 기준으로 계획을 세워요."]'::jsonb, now() - interval '1 day'),
(106, 't', '담담한 여우', 40, NULL, '헤어진 지 40일인데 아직 커플 사진을 못 지웠어요. 현실적인 방법 있나요?', 31, '{0,0}', '["백업 폴더로 옮기고 앱에서 숨기기. 삭제는 나중에 결정해도 돼요. 10분이면 끝나요."]'::jsonb, now() - interval '20 hours'),
(107, 'f', '여린 다람쥐', 6, NULL, '제가 더 잘했으면 안 헤어졌을까요? 마지막에 화낸 게 자꾸 생각나요.', 45, '{0,0}', '["얼마나 애썼으면 화까지 났겠어요. 당신 탓만이 아니에요. 꼭 안아 줄게요."]'::jsonb, now() - interval '6 hours'),
(108, 'f', '포근한 펭귄', 15, NULL, '퇴근길에 같이 듣던 노래가 나와서 지하철에서 펑펑 울었어요. 창피해요.', 10, '{0,0}', '["창피하긴요, 그만큼 진심이었던 거예요. 오늘 정말 고생했어요."]'::jsonb, now() - interval '2 hours')
ON CONFLICT (id) DO NOTHING;

SELECT setval(pg_get_serial_sequence('posts', 'id'), GREATEST((SELECT MAX(id) FROM posts), 1));
