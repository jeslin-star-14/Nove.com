-- =====================================================================================
-- Cadence — Initial schema
-- One migration for the full baseline schema. Column set mirrors entity/ exactly;
-- BaseEntity's audit columns (created_at, updated_at, created_by, updated_by, version)
-- are repeated on every table rather than inherited, since PostgreSQL has no native
-- table inheritance that Hibernate's @MappedSuperclass maps to.
-- =====================================================================================

-- ---- users ----
CREATE TABLE users (
    id                BIGSERIAL PRIMARY KEY,
    email             VARCHAR(150) NOT NULL UNIQUE,
    password          VARCHAR(255) NOT NULL,
    first_name        VARCHAR(100) NOT NULL,
    last_name         VARCHAR(100) NOT NULL,
    phone             VARCHAR(20),
    avatar_url        VARCHAR(500),
    role              VARCHAR(20) NOT NULL CHECK (role IN ('ADMIN','SELLER','CUSTOMER')),
    status            VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION'
                        CHECK (status IN ('PENDING_VERIFICATION','ACTIVE','SUSPENDED','DEACTIVATED')),
    email_verified    BOOLEAN NOT NULL DEFAULT FALSE,
    last_login_at     TIMESTAMP,
    status_reason     VARCHAR(500),
    created_at        TIMESTAMP NOT NULL DEFAULT now(),
    updated_at        TIMESTAMP NOT NULL DEFAULT now(),
    created_by        VARCHAR(100),
    updated_by        VARCHAR(100),
    version           BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_users_role_status ON users(role, status);

-- ---- seller_profiles ----
CREATE TABLE seller_profiles (
    id                        BIGSERIAL PRIMARY KEY,
    user_id                   BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    shop_name                 VARCHAR(150) NOT NULL,
    shop_slug                 VARCHAR(170) NOT NULL UNIQUE,
    description               VARCHAR(1000),
    logo_url                  VARCHAR(500),
    banner_url                VARCHAR(500),
    business_type             VARCHAR(40) NOT NULL
                                CHECK (business_type IN ('INDIVIDUAL','SOLE_PROPRIETORSHIP','PARTNERSHIP',
                                    'PRIVATE_LIMITED','LIMITED_LIABILITY_PARTNERSHIP','PUBLIC_LIMITED')),
    tax_id                    VARCHAR(50),
    status                    VARCHAR(30) NOT NULL DEFAULT 'PENDING_APPROVAL'
                                CHECK (status IN ('PENDING_APPROVAL','ACTIVE','REJECTED','SUSPENDED','DEACTIVATED')),
    rejection_reason          VARCHAR(500),
    bank_account_holder_name  VARCHAR(150),
    bank_account_number       VARCHAR(50),
    bank_ifsc_code            VARCHAR(20),
    bank_name                 VARCHAR(150),
    average_rating            NUMERIC(3,2) NOT NULL DEFAULT 0,
    total_reviews             INTEGER NOT NULL DEFAULT 0,
    total_products_sold       INTEGER NOT NULL DEFAULT 0,
    current_subscription_id   BIGINT,
    created_at                TIMESTAMP NOT NULL DEFAULT now(),
    updated_at                TIMESTAMP NOT NULL DEFAULT now(),
    created_by                VARCHAR(100),
    updated_by                VARCHAR(100),
    version                   BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_seller_profiles_status ON seller_profiles(status);

CREATE TABLE seller_profile_document_urls (
    seller_profile_id BIGINT NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
    document_url       VARCHAR(500) NOT NULL
);

-- ---- subscription_plans ----
CREATE TABLE subscription_plans (
    id                     BIGSERIAL PRIMARY KEY,
    name                   VARCHAR(100) NOT NULL UNIQUE,
    description            VARCHAR(500),
    price                  NUMERIC(10,2) NOT NULL,
    billing_cycle_days     INTEGER NOT NULL DEFAULT 30,
    product_listing_limit  INTEGER,
    commission_rate        NUMERIC(5,2) NOT NULL,
    active                 BOOLEAN NOT NULL DEFAULT TRUE,
    display_order          INTEGER NOT NULL DEFAULT 0,
    created_at             TIMESTAMP NOT NULL DEFAULT now(),
    updated_at             TIMESTAMP NOT NULL DEFAULT now(),
    created_by             VARCHAR(100),
    updated_by             VARCHAR(100),
    version                BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE subscription_plan_features (
    subscription_plan_id BIGINT NOT NULL REFERENCES subscription_plans(id) ON DELETE CASCADE,
    feature               VARCHAR(255) NOT NULL
);

-- ---- seller_subscriptions ----
CREATE TABLE seller_subscriptions (
    id                    BIGSERIAL PRIMARY KEY,
    seller_profile_id     BIGINT NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
    plan_id               BIGINT NOT NULL REFERENCES subscription_plans(id),
    status                VARCHAR(30) NOT NULL DEFAULT 'PENDING_PAYMENT'
                            CHECK (status IN ('PENDING_PAYMENT','ACTIVE','CANCELLED','EXPIRED','PAYMENT_FAILED')),
    start_date            DATE,
    end_date              DATE,
    auto_renew            BOOLEAN NOT NULL DEFAULT TRUE,
    amount_paid           NUMERIC(10,2),
    razorpay_payment_id   VARCHAR(100),
    cancellation_reason   VARCHAR(500),
    created_at            TIMESTAMP NOT NULL DEFAULT now(),
    updated_at            TIMESTAMP NOT NULL DEFAULT now(),
    created_by            VARCHAR(100),
    updated_by            VARCHAR(100),
    version               BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_seller_subscriptions_seller_status ON seller_subscriptions(seller_profile_id, status);

ALTER TABLE seller_profiles
    ADD CONSTRAINT fk_seller_profiles_current_subscription
    FOREIGN KEY (current_subscription_id) REFERENCES seller_subscriptions(id);

-- ---- categories / sub_categories ----
CREATE TABLE categories (
    id             BIGSERIAL PRIMARY KEY,
    name           VARCHAR(100) NOT NULL UNIQUE,
    slug           VARCHAR(120) NOT NULL UNIQUE,
    description    VARCHAR(500),
    image_url      VARCHAR(500),
    display_order  INTEGER NOT NULL DEFAULT 0,
    active         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMP NOT NULL DEFAULT now(),
    updated_at     TIMESTAMP NOT NULL DEFAULT now(),
    created_by     VARCHAR(100),
    updated_by     VARCHAR(100),
    version        BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE sub_categories (
    id             BIGSERIAL PRIMARY KEY,
    category_id    BIGINT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    name           VARCHAR(100) NOT NULL,
    slug           VARCHAR(120) NOT NULL UNIQUE,
    image_url      VARCHAR(500),
    display_order  INTEGER NOT NULL DEFAULT 0,
    active         BOOLEAN NOT NULL DEFAULT TRUE,
    created_at     TIMESTAMP NOT NULL DEFAULT now(),
    updated_at     TIMESTAMP NOT NULL DEFAULT now(),
    created_by     VARCHAR(100),
    updated_by     VARCHAR(100),
    version        BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_sub_categories_category ON sub_categories(category_id);

-- ---- products ----
CREATE TABLE products (
    id                BIGSERIAL PRIMARY KEY,
    seller_profile_id BIGINT NOT NULL REFERENCES seller_profiles(id) ON DELETE CASCADE,
    sub_category_id   BIGINT NOT NULL REFERENCES sub_categories(id),
    name              VARCHAR(200) NOT NULL,
    slug              VARCHAR(220) NOT NULL UNIQUE,
    description       VARCHAR(2000),
    brand             VARCHAR(100),
    sku               VARCHAR(60) UNIQUE,
    price             NUMERIC(10,2) NOT NULL,
    discount_price    NUMERIC(10,2),
    stock_quantity    INTEGER NOT NULL DEFAULT 0,
    weight            NUMERIC(6,2),
    status            VARCHAR(20) NOT NULL DEFAULT 'DRAFT'
                        CHECK (status IN ('DRAFT','ACTIVE','INACTIVE','OUT_OF_STOCK','REMOVED')),
    average_rating    NUMERIC(3,2) NOT NULL DEFAULT 0,
    total_reviews     INTEGER NOT NULL DEFAULT 0,
    total_sold        INTEGER NOT NULL DEFAULT 0,
    created_at        TIMESTAMP NOT NULL DEFAULT now(),
    updated_at        TIMESTAMP NOT NULL DEFAULT now(),
    created_by        VARCHAR(100),
    updated_by        VARCHAR(100),
    version           BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_products_seller ON products(seller_profile_id);
CREATE INDEX idx_products_sub_category ON products(sub_category_id);
CREATE INDEX idx_products_status ON products(status);

CREATE TABLE product_images (
    id             BIGSERIAL PRIMARY KEY,
    product_id     BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    image_url      VARCHAR(500) NOT NULL,
    alt_text       VARCHAR(200),
    display_order  INTEGER NOT NULL DEFAULT 0,
    is_primary     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at     TIMESTAMP NOT NULL DEFAULT now(),
    updated_at     TIMESTAMP NOT NULL DEFAULT now(),
    created_by     VARCHAR(100),
    updated_by     VARCHAR(100),
    version        BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_product_images_product ON product_images(product_id);

CREATE TABLE product_variants (
    id                BIGSERIAL PRIMARY KEY,
    product_id        BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    sku               VARCHAR(80) NOT NULL UNIQUE,
    size              VARCHAR(30),
    color             VARCHAR(30),
    additional_price  NUMERIC(10,2) NOT NULL DEFAULT 0,
    stock_quantity    INTEGER NOT NULL DEFAULT 0,
    created_at        TIMESTAMP NOT NULL DEFAULT now(),
    updated_at        TIMESTAMP NOT NULL DEFAULT now(),
    created_by        VARCHAR(100),
    updated_by        VARCHAR(100),
    version           BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_product_variants_product ON product_variants(product_id);

-- ---- addresses ----
CREATE TABLE addresses (
    id             BIGSERIAL PRIMARY KEY,
    user_id        BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    address_type   VARCHAR(20) NOT NULL DEFAULT 'HOME' CHECK (address_type IN ('HOME','WORK','OTHER')),
    full_name      VARCHAR(150) NOT NULL,
    phone          VARCHAR(20) NOT NULL,
    address_line1  VARCHAR(255) NOT NULL,
    address_line2  VARCHAR(255),
    city           VARCHAR(100) NOT NULL,
    state          VARCHAR(100) NOT NULL,
    postal_code    VARCHAR(20) NOT NULL,
    country        VARCHAR(100) NOT NULL DEFAULT 'India',
    is_default     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at     TIMESTAMP NOT NULL DEFAULT now(),
    updated_at     TIMESTAMP NOT NULL DEFAULT now(),
    created_by     VARCHAR(100),
    updated_by     VARCHAR(100),
    version        BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_addresses_user ON addresses(user_id);

-- ---- carts ----
CREATE TABLE carts (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    created_at  TIMESTAMP NOT NULL DEFAULT now(),
    updated_at  TIMESTAMP NOT NULL DEFAULT now(),
    created_by  VARCHAR(100),
    updated_by  VARCHAR(100),
    version     BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE cart_items (
    id          BIGSERIAL PRIMARY KEY,
    cart_id     BIGINT NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    product_id  BIGINT NOT NULL REFERENCES products(id),
    variant_id  BIGINT REFERENCES product_variants(id),
    quantity    INTEGER NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT now(),
    updated_at  TIMESTAMP NOT NULL DEFAULT now(),
    created_by  VARCHAR(100),
    updated_by  VARCHAR(100),
    version     BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_cart_items_cart ON cart_items(cart_id);

-- ---- wishlists ----
CREATE TABLE wishlists (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    created_at  TIMESTAMP NOT NULL DEFAULT now(),
    updated_at  TIMESTAMP NOT NULL DEFAULT now(),
    created_by  VARCHAR(100),
    updated_by  VARCHAR(100),
    version     BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE wishlist_products (
    wishlist_id  BIGINT NOT NULL REFERENCES wishlists(id) ON DELETE CASCADE,
    product_id   BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    PRIMARY KEY (wishlist_id, product_id)
);

-- ---- orders / order_items (AddressSnapshot embedded twice — shipping_* / billing_* prefixes) ----
CREATE TABLE orders (
    id                       BIGSERIAL PRIMARY KEY,
    order_number             VARCHAR(30) NOT NULL UNIQUE,
    customer_id              BIGINT NOT NULL REFERENCES users(id),
    status                   VARCHAR(20) NOT NULL DEFAULT 'PENDING_PAYMENT'
                               CHECK (status IN ('PENDING_PAYMENT','CONFIRMED','PROCESSING','SHIPPED',
                                   'DELIVERED','CANCELLED','RETURNED','REFUNDED')),

    shipping_recipient_name  VARCHAR(150),
    shipping_recipient_phone VARCHAR(20),
    shipping_address_line1   VARCHAR(255),
    shipping_address_line2   VARCHAR(255),
    shipping_city            VARCHAR(100),
    shipping_state           VARCHAR(100),
    shipping_postal_code     VARCHAR(20),
    shipping_country         VARCHAR(100),

    billing_recipient_name   VARCHAR(150),
    billing_recipient_phone  VARCHAR(20),
    billing_address_line1    VARCHAR(255),
    billing_address_line2    VARCHAR(255),
    billing_city             VARCHAR(100),
    billing_state            VARCHAR(100),
    billing_postal_code      VARCHAR(20),
    billing_country          VARCHAR(100),

    subtotal                 NUMERIC(10,2) NOT NULL,
    shipping_fee              NUMERIC(10,2) NOT NULL DEFAULT 0,
    tax_amount                NUMERIC(10,2) NOT NULL DEFAULT 0,
    discount_amount           NUMERIC(10,2) NOT NULL DEFAULT 0,
    total_amount               NUMERIC(10,2) NOT NULL,
    coupon_code               VARCHAR(50),
    cancellation_reason        VARCHAR(500),
    customer_note              VARCHAR(500),

    created_at                TIMESTAMP NOT NULL DEFAULT now(),
    updated_at                 TIMESTAMP NOT NULL DEFAULT now(),
    created_by                 VARCHAR(100),
    updated_by                 VARCHAR(100),
    version                    BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);

CREATE TABLE order_items (
    id                    BIGSERIAL PRIMARY KEY,
    order_id              BIGINT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_id            BIGINT NOT NULL REFERENCES products(id),
    variant_id            BIGINT REFERENCES product_variants(id),
    seller_profile_id     BIGINT NOT NULL REFERENCES seller_profiles(id),
    product_name          VARCHAR(200) NOT NULL,
    product_image_url     VARCHAR(500),
    variant_description   VARCHAR(100),
    unit_price            NUMERIC(10,2) NOT NULL,
    quantity              INTEGER NOT NULL,
    subtotal              NUMERIC(10,2) NOT NULL,
    item_status           VARCHAR(20) NOT NULL DEFAULT 'CONFIRMED'
                            CHECK (item_status IN ('PENDING_PAYMENT','CONFIRMED','PROCESSING','SHIPPED',
                                'DELIVERED','CANCELLED','RETURNED','REFUNDED')),
    shipping_carrier      VARCHAR(100),
    tracking_number       VARCHAR(100),
    created_at            TIMESTAMP NOT NULL DEFAULT now(),
    updated_at            TIMESTAMP NOT NULL DEFAULT now(),
    created_by            VARCHAR(100),
    updated_by            VARCHAR(100),
    version               BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_order_items_order ON order_items(order_id);
CREATE INDEX idx_order_items_seller ON order_items(seller_profile_id);

-- ---- payments ----
CREATE TABLE payments (
    id                    BIGSERIAL PRIMARY KEY,
    order_id              BIGINT NOT NULL UNIQUE REFERENCES orders(id) ON DELETE CASCADE,
    razorpay_order_id     VARCHAR(100) NOT NULL,
    razorpay_payment_id   VARCHAR(100),
    razorpay_signature    VARCHAR(255),
    amount                NUMERIC(10,2) NOT NULL,
    currency              VARCHAR(3) NOT NULL DEFAULT 'INR',
    method                VARCHAR(20) CHECK (method IN ('CARD','UPI','NET_BANKING','WALLET','EMI','COD')),
    status                VARCHAR(20) NOT NULL DEFAULT 'INITIATED'
                            CHECK (status IN ('INITIATED','SUCCESS','FAILED','REFUNDED','REFUND_PENDING')),
    paid_at               TIMESTAMP,
    failure_reason        VARCHAR(500),
    created_at            TIMESTAMP NOT NULL DEFAULT now(),
    updated_at            TIMESTAMP NOT NULL DEFAULT now(),
    created_by            VARCHAR(100),
    updated_by            VARCHAR(100),
    version               BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_payments_razorpay_order_id ON payments(razorpay_order_id);

-- ---- reviews ----
CREATE TABLE reviews (
    id                BIGSERIAL PRIMARY KEY,
    product_id        BIGINT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    customer_id       BIGINT NOT NULL REFERENCES users(id),
    order_id          BIGINT NOT NULL REFERENCES orders(id),
    rating            INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment           VARCHAR(2000),
    seller_reply      VARCHAR(1000),
    seller_replied_at TIMESTAMP,
    created_at        TIMESTAMP NOT NULL DEFAULT now(),
    updated_at        TIMESTAMP NOT NULL DEFAULT now(),
    created_by        VARCHAR(100),
    updated_by        VARCHAR(100),
    version           BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_reviews_product ON reviews(product_id);
CREATE INDEX idx_reviews_customer ON reviews(customer_id);
CREATE UNIQUE INDEX uq_reviews_customer_product ON reviews(customer_id, product_id);

CREATE TABLE review_image_urls (
    review_id  BIGINT NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
    image_url  VARCHAR(500) NOT NULL
);

-- ---- coupons ----
CREATE TABLE coupons (
    id                    BIGSERIAL PRIMARY KEY,
    seller_profile_id     BIGINT REFERENCES seller_profiles(id) ON DELETE CASCADE,
    code                  VARCHAR(50) NOT NULL UNIQUE,
    description           VARCHAR(255),
    discount_type         VARCHAR(20) NOT NULL CHECK (discount_type IN ('PERCENTAGE','FIXED_AMOUNT')),
    discount_value        NUMERIC(10,2) NOT NULL,
    min_order_amount      NUMERIC(10,2) NOT NULL DEFAULT 0,
    max_discount_amount   NUMERIC(10,2),
    usage_limit           INTEGER,
    used_count            INTEGER NOT NULL DEFAULT 0,
    valid_from            TIMESTAMP NOT NULL,
    valid_to              TIMESTAMP NOT NULL,
    active                BOOLEAN NOT NULL DEFAULT TRUE,
    created_at            TIMESTAMP NOT NULL DEFAULT now(),
    updated_at            TIMESTAMP NOT NULL DEFAULT now(),
    created_by            VARCHAR(100),
    updated_by            VARCHAR(100),
    version               BIGINT NOT NULL DEFAULT 0
);

-- ---- notifications ----
CREATE TABLE notifications (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type         VARCHAR(30) NOT NULL,
    title        VARCHAR(150) NOT NULL,
    message      VARCHAR(500) NOT NULL,
    action_url   VARCHAR(500),
    is_read      BOOLEAN NOT NULL DEFAULT FALSE,
    created_at   TIMESTAMP NOT NULL DEFAULT now(),
    updated_at   TIMESTAMP NOT NULL DEFAULT now(),
    created_by   VARCHAR(100),
    updated_by   VARCHAR(100),
    version      BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, is_read);

-- ---- banners ----
CREATE TABLE banners (
    id             BIGSERIAL PRIMARY KEY,
    title          VARCHAR(150) NOT NULL,
    image_url      VARCHAR(500) NOT NULL,
    link_url       VARCHAR(500),
    display_order  INTEGER NOT NULL DEFAULT 0,
    active         BOOLEAN NOT NULL DEFAULT TRUE,
    start_date     DATE,
    end_date       DATE,
    created_at     TIMESTAMP NOT NULL DEFAULT now(),
    updated_at     TIMESTAMP NOT NULL DEFAULT now(),
    created_by     VARCHAR(100),
    updated_by     VARCHAR(100),
    version        BIGINT NOT NULL DEFAULT 0
);

-- ---- platform_settings (singleton) ----
CREATE TABLE platform_settings (
    id                        BIGSERIAL PRIMARY KEY,
    default_commission_rate   NUMERIC(5,2) NOT NULL DEFAULT 10.00,
    tax_rate                  NUMERIC(5,2) NOT NULL DEFAULT 18.00,
    free_shipping_threshold   NUMERIC(10,2) NOT NULL DEFAULT 999.00,
    default_shipping_fee      NUMERIC(10,2) NOT NULL DEFAULT 49.00,
    min_order_amount          NUMERIC(10,2) NOT NULL DEFAULT 0,
    maintenance_mode          BOOLEAN NOT NULL DEFAULT FALSE,
    support_email             VARCHAR(150),
    support_phone             VARCHAR(20),
    created_at                TIMESTAMP NOT NULL DEFAULT now(),
    updated_at                TIMESTAMP NOT NULL DEFAULT now(),
    created_by                VARCHAR(100),
    updated_by                VARCHAR(100),
    version                   BIGINT NOT NULL DEFAULT 0
);

-- ---- audit_logs (append-only) ----
CREATE TABLE audit_logs (
    id            BIGSERIAL PRIMARY KEY,
    entity_name   VARCHAR(100) NOT NULL,
    entity_id     BIGINT NOT NULL,
    action        VARCHAR(100) NOT NULL,
    performed_by  VARCHAR(100),
    old_value     TEXT,
    new_value     TEXT,
    ip_address    VARCHAR(45),
    created_at    TIMESTAMP NOT NULL DEFAULT now(),
    updated_at    TIMESTAMP NOT NULL DEFAULT now(),
    created_by    VARCHAR(100),
    updated_by    VARCHAR(100),
    version       BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_audit_logs_entity ON audit_logs(entity_name, entity_id);

-- ---- refresh_tokens ----
CREATE TABLE refresh_tokens (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token        VARCHAR(512) NOT NULL UNIQUE,
    expiry_date  TIMESTAMP NOT NULL,
    revoked      BOOLEAN NOT NULL DEFAULT FALSE,
    device_info  VARCHAR(255),
    created_at   TIMESTAMP NOT NULL DEFAULT now(),
    updated_at   TIMESTAMP NOT NULL DEFAULT now(),
    created_by   VARCHAR(100),
    updated_by   VARCHAR(100),
    version      BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_refresh_tokens_user ON refresh_tokens(user_id);