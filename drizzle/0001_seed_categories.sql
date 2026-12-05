-- Starter categories. Edit or add more any time from /admin/categories.
INSERT INTO "categories" ("name", "slug", "description", "color", "sort_order") VALUES
  ('Cinema', 'cinema', 'Films, frames and the stories that live between the cuts.', '#e0644a', 1),
  ('Books', 'books', 'Essays, memoirs and non-fiction worth carrying with you.', '#e5b469', 2),
  ('Novels', 'novels', 'Long-form fiction — worlds to get lost in, characters to keep.', '#7fb89a', 3),
  ('Short Stories', 'short-stories', 'Small tales with a long echo.', '#9d92e0', 4)
ON CONFLICT ("slug") DO NOTHING;
