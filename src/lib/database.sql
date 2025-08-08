-- Enable Row Level Security
alter table "public"."students" enable row level security;
alter table "public"."app_settings" enable row level security;
alter table "public"."awards" enable row level security;
alter table "public"."award_nominations" enable row level security;
alter table "public"."fyb_week_events" enable row level security;
alter table "public"."fyb_week_gallery" enable row level security;
alter table "public"."leaderboard" enable row level security;

-- Create Policies for public access
-- These policies allow anyone to read data from these tables.
create policy "Allow public read access to students" on "public"."students" for select using (true);
create policy "Allow public read access to app_settings" on "public"."app_settings" for select using (true);
create policy "Allow public read access to awards" on "public"."awards" for select using (true);
create policy "Allow public read access to award_nominations" on "public"."award_nominations" for select using (true);
create policy "Allow public read access to fyb_week_events" on "public"."fyb_week_events" for select using (true);
create policy "Allow public read access to fyb_week_gallery" on "public"."fyb_week_gallery" for select using (true);
create policy "Allow public read access to leaderboard" on "public"."leaderboard" for select using (true);

-- Allow authenticated users (service_role) to perform all actions
-- This is necessary for your admin panel and backend functions to work.
create policy "Allow all actions for service_role" on "public"."students" for all using (true);
create policy "Allow all actions for service_role on app_settings" on "public"."app_settings" for all using (true);
create policy "Allow all actions for service_role on awards" on "public"."awards" for all using (true);
create policy "Allow all actions for service_role on award_nominations" on "public"."award_nominations" for all using (true);
create policy "Allow all actions for service_role on fyb_week_events" on "public"."fyb_week_events" for all using (true);
create policy "Allow all actions for service_role on fyb_week_gallery" on "public"."fyb_week_gallery" for all using (true);
create policy "Allow all actions for service_role on leaderboard" on "public"."leaderboard" for all using (true);

-- Allow public insert for leaderboard entries
create policy "Allow public insert for leaderboard" on "public"."leaderboard" for insert with check (true);


-- Create app_settings table
-- This table stores global settings for the application.
CREATE TABLE IF NOT EXISTS public.app_settings (
    id smallint PRIMARY KEY DEFAULT 1,
    logos jsonb,
    voting_settings jsonb,
    fyb_week_settings jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT app_settings_singleton CHECK (id = 1)
);

-- Create students table
-- Stores individual student profiles.
CREATE TABLE IF NOT EXISTS public.students (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    nickname text,
    best_level text,
    worst_level text,
    favourite_lecturer text,
    relationship_status text,
    alternative_career text,
    best_experience text,
    worst_experience text,
    will_miss text,
    image_src text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);

-- Create awards table
-- Stores award categories for voting.
CREATE TABLE IF NOT EXISTS public.awards (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now()
);

-- Create award_nominations table
-- Links students to awards and counts votes.
CREATE TABLE IF NOT EXISTS public.award_nominations (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    award_id uuid REFERENCES public.awards(id) ON DELETE CASCADE,
    student_id uuid REFERENCES public.students(id) ON DELETE CASCADE,
    votes integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT unique_award_student UNIQUE (award_id, student_id)
);

-- Create fyb_week_events table
-- Stores the schedule for FYB week.
CREATE TABLE IF NOT EXISTS public.fyb_week_events (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    day_index smallint NOT NULL,
    title text NOT NULL,
    description text,
    created_at timestamp with time zone DEFAULT now()
);

-- Create fyb_week_gallery table
-- Stores multiple images for each FYB week event.
CREATE TABLE IF NOT EXISTS public.fyb_week_gallery (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id uuid REFERENCES public.fyb_week_events(id) ON DELETE CASCADE,
    image_url text,
    created_at timestamp with time zone DEFAULT now()
);

-- Create leaderboard table
-- This is the table for the "Know Your Coursemate" game.
CREATE TABLE IF NOT EXISTS public.leaderboard (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    player_name text NOT NULL,
    score integer NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);

-- Create RPC function to increment votes atomically
-- This prevents race conditions during voting.
CREATE OR REPLACE FUNCTION increment_vote(nomination_id_in uuid)
RETURNS void AS $$
BEGIN
  UPDATE public.award_nominations
  SET votes = votes + 1
  WHERE id = nomination_id_in;
END;
$$ LANGUAGE plpgsql;

-- Grant execute permission on the function
GRANT EXECUTE ON FUNCTION increment_vote(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION increment_vote(uuid) TO anon;

-- Create storage bucket for public assets if it doesn't exist
-- Make sure to configure bucket policies in Supabase UI for public read access.
-- The following is a placeholder comment; actual bucket creation is done via UI or management API.
-- Supabase CLI: supabase storage create app-public-assets --public
-- In Supabase Studio: Storage -> Create Bucket. Name: app-public-assets, Public: true.
