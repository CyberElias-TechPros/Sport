-- Sporteefied initial sports taxonomy seed (extensible; no live-data guarantee per sport)
insert into sports (slug, name, category) values
  ('football', 'Football', 'team'),
  ('basketball', 'Basketball', 'team'),
  ('cricket', 'Cricket', 'bat-and-ball'),
  ('tennis', 'Tennis', 'racket'),
  ('rugby', 'Rugby', 'team'),
  ('american-football', 'American Football', 'team'),
  ('baseball', 'Baseball', 'bat-and-ball'),
  ('ice-hockey', 'Ice Hockey', 'team'),
  ('formula-1', 'Formula 1', 'motorsport'),
  ('motogp', 'MotoGP', 'motorsport'),
  ('boxing', 'Boxing', 'combat'),
  ('mma', 'MMA', 'combat'),
  ('athletics', 'Athletics', 'athletics'),
  ('golf', 'Golf', 'individual'),
  ('cycling', 'Cycling', 'individual'),
  ('swimming', 'Swimming', 'aquatic'),
  ('esports', 'Esports', 'mind')
on conflict (slug) do nothing;
