-- Seed marketplace categories
INSERT INTO categories (id, name, slug, icon, sort_order, created_at) VALUES
  (gen_random_uuid()::text, 'Furniture', 'furniture', 'sofa', 1, NOW()),
  (gen_random_uuid()::text, 'Electronics', 'electronics', 'laptop', 2, NOW()),
  (gen_random_uuid()::text, 'Vehicles', 'vehicles', 'car', 3, NOW()),
  (gen_random_uuid()::text, 'Property', 'property', 'home', 4, NOW()),
  (gen_random_uuid()::text, 'Books', 'books', 'book', 5, NOW()),
  (gen_random_uuid()::text, 'Services', 'services', 'wrench', 6, NOW()),
  (gen_random_uuid()::text, 'Jobs', 'jobs', 'briefcase', 7, NOW()),
  (gen_random_uuid()::text, 'Fashion', 'fashion', 'shirt', 8, NOW()),
  (gen_random_uuid()::text, 'Appliances', 'appliances', 'microwave', 9, NOW()),
  (gen_random_uuid()::text, 'Pets', 'pets', 'paw', 10, NOW()),
  (gen_random_uuid()::text, 'Others', 'others', 'box', 11, NOW());
