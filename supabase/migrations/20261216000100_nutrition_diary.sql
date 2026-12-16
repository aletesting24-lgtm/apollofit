alter table public.food_log add column if not exists meal_detail jsonb;
alter table public.profiles add column if not exists nutrition_profile jsonb;
notify pgrst, 'reload schema';
