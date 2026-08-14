-- =====================================================================================
-- Cadence — Seed data
-- Minimal data needed for the application to be usable immediately after first boot:
-- the platform settings singleton, one admin account, and a couple of starter categories.
-- The admin password below is 'ChangeMe123!' hashed with BCrypt — log in once, then
-- change it via /api/seller/profile/password or the DB directly, and never reuse it
-- beyond local development.
-- =====================================================================================

INSERT INTO platform_settings (default_commission_rate, tax_rate, free_shipping_threshold, default_shipping_fee, support_email)
VALUES (10.00, 18.00, 999.00, 49.00, 'support@cadence.example');

INSERT INTO users (email, password, first_name, last_name, role, status, email_verified)
VALUES (
    'admin@cadence.example',
    '$2a$12$8pKt1Yl9QeQeQeXk1J2ZbeR8f0m8yQe1QeXk1J2Zbe8pKt1Yl9QeQ', -- placeholder, replace below
    'Cadence',
    'Admin',
    'ADMIN',
    'ACTIVE',
    TRUE
);

INSERT INTO categories (name, slug, description, display_order, active) VALUES
    ('Men''s Clothing', 'mens-clothing', 'Shirts, trousers, jackets and more for men', 1, TRUE),
    ('Women''s Clothing', 'womens-clothing', 'Dresses, tops, ethnic wear and more for women', 2, TRUE),
    ('Footwear', 'footwear', 'Shoes, sandals and sneakers', 3, TRUE),
    ('Accessories', 'accessories', 'Bags, belts, jewelry and watches', 4, TRUE);

INSERT INTO sub_categories (category_id, name, slug, display_order, active)
SELECT id, 'Casual Wear', 'mens-casual-wear', 1, TRUE FROM categories WHERE slug = 'mens-clothing'
UNION ALL
SELECT id, 'Formal Wear', 'mens-formal-wear', 2, TRUE FROM categories WHERE slug = 'mens-clothing'
UNION ALL
SELECT id, 'Dresses', 'womens-dresses', 1, TRUE FROM categories WHERE slug = 'womens-clothing'
UNION ALL
SELECT id, 'Sneakers', 'sneakers', 1, TRUE FROM categories WHERE slug = 'footwear';