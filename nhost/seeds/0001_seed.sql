insert into organizations (id, name, meal_slots)
values ('00000000-0000-0000-0000-000000000001', 'Demo Household', '["breakfast","lunch","dinner"]')
on conflict (id) do nothing;

insert into organization_members (id, organization_id, user_id, role, permissions)
values
  ('00000000-0000-0000-0000-000000000011', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000101', 'owner',
   '{"manage_members":true,"edit_org_settings":true,"edit_profiles":true,"edit_hard_constraints":true,"finalize_plan":true,"edit_plan":true,"edit_recipes":true,"edit_shopping_list":true}'),
  ('00000000-0000-0000-0000-000000000012', '00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000102', 'member',
   '{"manage_members":false,"edit_org_settings":false,"edit_profiles":"own","edit_hard_constraints":false,"finalize_plan":false,"edit_plan":true,"edit_recipes":true,"edit_shopping_list":true}')
on conflict (id) do nothing;

insert into profiles (organization_member_id, display_name, diet, allergies, medical_restrictions)
values
  ('00000000-0000-0000-0000-000000000011', 'Alex', 'none', '{}', '{}'),
  ('00000000-0000-0000-0000-000000000012', 'Jamie', 'vegetarian', '{"peanuts"}', '{}')
on conflict do nothing;

insert into recipes (organization_id, created_by, title, servings, ingredients, steps, source_type)
values
  ('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000011', 'Pasta Pomodoro', 2,
   '[{"name":"pasta","quantity":200,"unit":"g"},{"name":"tomato","quantity":4,"unit":"pcs"}]',
   '[{"order":1,"text":"Boil pasta","timer_min":10},{"order":2,"text":"Simmer tomatoes","timer_min":15}]',
   'manual')
on conflict do nothing;
