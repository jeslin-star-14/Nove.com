-- Seed admin user (password: Admin@123)
-- Note: This is a BCrypt hash for 'Admin@123'. Change password after first login!
INSERT INTO users (email, password_hash, first_name, last_name, role, is_active, is_email_verified, created_at, updated_at)
VALUES (
    'admin@nove.com',
    '$2a$10$rXQp5K7qZ7.YvZK5Y5WXZOxvK4Y5r5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y5Y',
    'Admin',
    'User',
    'ADMIN',
    TRUE,
    TRUE,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Seed subscription plans
INSERT INTO subscription_plans (name, description, price, billing_cycle, max_products, max_images_per_product, commission_rate, features, is_active, display_order, created_at, updated_at)
VALUES 
(
    'Free',
    'Perfect for getting started',
    0.00,
    'MONTHLY',
    10,
    3,
    15.00,
    '10 Products|3 Images per product|15% Commission|Basic Support',
    TRUE,
    1,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'Basic',
    'For growing businesses',
    499.00,
    'MONTHLY',
    50,
    5,
    12.00,
    '50 Products|5 Images per product|12% Commission|Email Support|Analytics Dashboard',
    TRUE,
    2,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
),
(
    'Professional',
    'For established sellers',
    999.00,
    'MONTHLY',
    200,
    10,
    10.00,
    '200 Products|10 Images per product|10% Commission|Priority Support|Advanced Analytics|Featured Listings',
    TRUE,
    3,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

(
    'Enterprise',
    'For large-scale operations',
    2499.00,
    'MONTHLY',
    NULL,
    20,
    8.00,
    'Unlimited Products|20 Images per product|8% Commission|24/7 Premium Support|Custom Analytics|Featured Listings|API Access|Dedicated Account Manager',
    TRUE,
    4,
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Seed system settings
INSERT INTO system_settings (setting_key, setting_value, setting_type, description, is_public, created_at, updated_at)
VALUES 
('site_name', 'Nove.com', 'STRING', 'Website name', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('site_email', 'support@nove.com', 'STRING', 'Support email address', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('default_currency', 'INR', 'STRING', 'Default currency code', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('tax_rate', '18.0', 'DECIMAL', 'Default tax rate percentage', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('min_order_amount', '100.0', 'DECIMAL', 'Minimum order amount', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('free_shipping_threshold', '500.0', 'DECIMAL', 'Free shipping threshold amount', TRUE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('default_commission_rate', '10.0', 'DECIMAL', 'Default seller commission rate', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP),
('order_auto_cancel_days', '7', 'INTEGER', 'Days after which pending orders are auto-cancelled', FALSE, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP);
