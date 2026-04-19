CREATE TYPE donation_type AS ENUM ('MONEY','ITEMS','BOTH','VOLUNTEER');

CREATE TYPE user_status AS ENUM ('ACTIVE','PENDING','SUSPENDED','DELETED');

CREATE TYPE audit_action AS ENUM ('CREATE','UPDATE','DELETE','LOGIN','VERIFY','APPROVE');

CREATE TYPE verification_status AS ENUM ('PENDING','VERIFIED','REJECTED');

CREATE TYPE fraud_severity AS ENUM ('LOW','MEDIUM','HIGH','CRITICAL');

CREATE TYPE fraud_status AS ENUM ('OPEN','IN_PROGRESS','RESOLVED','CLOSED');

CREATE TYPE campaign_status AS ENUM ('DRAFT','ACTIVE','CLOSED');

CREATE TYPE distribution_status AS ENUM ('PENDING','APPROVED','REJECTED','IN_TRANSIT','DELIVERED','CANCELLED');

CREATE TYPE offline_action_status AS ENUM ('PENDING','COMPLETED','FAILED');

CREATE TYPE donation_status AS ENUM ('PENDING','COMPLETED','CANCELLED','FAILED','REFUNDED');

CREATE TYPE transaction_status AS ENUM ('PENDING','SUCCESS','FAILED','REFUNDED','CANCELLED');

CREATE TYPE gender AS ENUM ('MALE','FEMALE','OTHER','PREFER_NOT_TO_SAY');

CREATE TYPE task_status AS ENUM ('PENDING','IN_PROGRESS','COMPLETED','CANCELLED');

CREATE TYPE report_type AS ENUM ('DAILY','WEEKLY','MONTHLY','CUSTOM');


CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    password_changed_at TIMESTAMP,
    phone TEXT UNIQUE,
    profile_pic TEXT,
    language_pref TEXT,
    status user_status NOT NULL DEFAULT 'PENDING',
    email_verified_at TIMESTAMP,
    phone_verified_at TIMESTAMP,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMP,
    is_blocked BOOLEAN DEFAULT FALSE,
    failed_login_attempts INT DEFAULT 0,
    locked_until TIMESTAMP,
    deleted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE UNIQUE INDEX unique_active_user_email
ON users(email) WHERE deleted_at IS NULL;

CREATE VIEW active_users AS
SELECT * FROM users WHERE deleted_at IS NULL;


CREATE TABLE roles (
    id BIGSERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP
);

CREATE TABLE user_roles (
    user_id BIGINT REFERENCES users(id) ON DELETE CASCADE,
    role_id BIGINT REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE permissions (
    id BIGSERIAL PRIMARY KEY,
    resource TEXT NOT NULL,
    action TEXT NOT NULL,
    scope TEXT NOT NULL,
    UNIQUE(resource, action, scope)
);

CREATE TABLE role_permissions (
    role_id BIGINT REFERENCES roles(id) ON DELETE CASCADE,
    permission_id BIGINT REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE login_history (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    login_time TIMESTAMP NOT NULL,
    success BOOLEAN NOT NULL,
    user_agent TEXT,
    ip_address TEXT,
    location TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE audit_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    action audit_action NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id BIGINT,
    old_value JSONB,
    new_value JSONB,
    ip_address TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE security_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    action TEXT,
    ip_address TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);


CREATE TABLE ngos (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    registration_number TEXT UNIQUE NOT NULL,
    address TEXT NOT NULL,
    contact_info JSONB,
    verification_status verification_status DEFAULT 'PENDING',
    verified_by_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    deleted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_ngo_contact ON ngos USING GIN (contact_info);

CREATE VIEW active_ngos AS
SELECT * FROM ngos WHERE deleted_at IS NULL;


CREATE TABLE campaigns (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    slug TEXT,
    ngo_id BIGINT REFERENCES ngos(id) ON DELETE SET NULL,
    created_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    updated_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    approved_by BIGINT REFERENCES users(id) ON DELETE SET NULL,

    campaign_type_id SMALLINT,

    donation_type donation_type,
    priority INT,

    goal_amount NUMERIC(18,2),
    goal_quantity INT,
    total_amount NUMERIC(18,2) DEFAULT 0,
    total_quantity INT DEFAULT 0,
    donor_count INT DEFAULT 0,

    start_date TIMESTAMP,
    end_date TIMESTAMP,

    status campaign_status NOT NULL DEFAULT 'DRAFT',

    media_links JSONB,
    approved_at TIMESTAMP,

    deleted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- only active campaign slug unique
CREATE UNIQUE INDEX uniq_active_campaign_slug
ON campaigns(slug)
WHERE deleted_at IS NULL AND status = 'ACTIVE';

CREATE INDEX idx_campaign_media ON campaigns USING GIN (media_links);
CREATE INDEX idx_campaign_ngo ON campaigns(ngo_id);

CREATE VIEW active_campaigns AS
SELECT * FROM campaigns WHERE deleted_at IS NULL;


CREATE TABLE campaign_donations (
    id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT REFERENCES campaigns(id) ON DELETE CASCADE NOT NULL,
    donor_id BIGINT REFERENCES users(id) ON DELETE SET NULL,

    donation_type donation_type NOT NULL,

    amount NUMERIC(18,2),
    quantity INT,

    donor_name TEXT,
    donor_email TEXT,
    message TEXT,

    payment_reference TEXT,
    proof_image TEXT,

    status donation_status NOT NULL DEFAULT 'PENDING',

    verified_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    verified_at TIMESTAMP,

    donated_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT chk_amount_positive
    CHECK (amount IS NULL OR amount > 0),

    CONSTRAINT chk_quantity_positive
    CHECK (quantity IS NULL OR quantity > 0)
);

CREATE INDEX idx_donations_campaign ON campaign_donations(campaign_id);
CREATE INDEX idx_donations_user ON campaign_donations(donor_id);

CREATE TABLE donation_transactions (
    id BIGSERIAL PRIMARY KEY,
    donation_id BIGINT REFERENCES campaign_donations(id) ON DELETE CASCADE,

    provider TEXT,
    provider_txn_id TEXT UNIQUE,

    payment_method TEXT,

    amount NUMERIC(18,2),
    currency CHAR(3),

    status transaction_status NOT NULL,

    failure_reason TEXT,
    provider_response JSONB,

    processed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_txn_provider_response ON donation_transactions USING GIN (provider_response);


CREATE TABLE beneficiaries (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    age INT,
    gender gender,
    address TEXT NOT NULL,
    phone TEXT,

    verification_status verification_status DEFAULT 'PENDING',
    verified_by_id BIGINT REFERENCES users(id) ON DELETE SET NULL,

    deleted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),

    CONSTRAINT chk_age_valid
    CHECK (age IS NULL OR (age >= 0 AND age <= 120))
);


CREATE TABLE inventory (
    id BIGSERIAL PRIMARY KEY,
    ngo_id BIGINT REFERENCES ngos(id) ON DELETE SET NULL,
    item_name TEXT NOT NULL,
    quantity INT NOT NULL,
    unit TEXT,
    low_stock_alert INT,
    last_updated TIMESTAMP DEFAULT NOW(),
    deleted_at TIMESTAMP,

    CONSTRAINT chk_inventory_qty
    CHECK (quantity > 0)
);

CREATE INDEX idx_inventory_ngo ON inventory(ngo_id);



CREATE TABLE distribution_requests (
    id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT REFERENCES campaigns(id) ON DELETE CASCADE,
    beneficiary_id BIGINT REFERENCES beneficiaries(id) ON DELETE CASCADE,
    item_id BIGINT REFERENCES inventory(id) ON DELETE SET NULL,

    quantity INT NOT NULL,

    status distribution_status DEFAULT 'PENDING',

    request_date TIMESTAMP DEFAULT NOW(),

    approved_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    approved_at TIMESTAMP,

    deleted_at TIMESTAMP,

    CONSTRAINT chk_distribution_qty
    CHECK (quantity > 0)
);

CREATE INDEX idx_distribution_campaign ON distribution_requests(campaign_id);
CREATE INDEX idx_distribution_beneficiary ON distribution_requests(beneficiary_id);



CREATE TABLE delivery_verification (
    id BIGSERIAL PRIMARY KEY,
    distribution_id BIGINT REFERENCES distribution_requests(id) ON DELETE CASCADE,

    delivery_proof TEXT,
    delivered_at TIMESTAMP,

    verified_by_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    verified_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE tasks (
    id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT REFERENCES campaigns(id) ON DELETE CASCADE,
    description TEXT NOT NULL,

    start_time TIMESTAMP,
    end_time TIMESTAMP,

    status task_status DEFAULT 'PENDING',

    created_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    updated_by BIGINT REFERENCES users(id) ON DELETE SET NULL,

    deleted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE volunteers (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    skills TEXT,
    availability TEXT,
    joined_at TIMESTAMP DEFAULT NOW(),
    left_at TIMESTAMP,
    deleted_at TIMESTAMP
);

-- FIX: proper many-to-many assignment
CREATE TABLE volunteer_tasks (
    volunteer_id BIGINT REFERENCES volunteers(id) ON DELETE CASCADE,
    task_id BIGINT REFERENCES tasks(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP DEFAULT NOW(),
    status task_status DEFAULT 'PENDING',
    PRIMARY KEY (volunteer_id, task_id)
);


CREATE TABLE analytics_snapshots (
    id BIGSERIAL PRIMARY KEY,
    module_id SMALLINT,
    metric_name TEXT NOT NULL,
    value DOUBLE PRECISION NOT NULL,
    snapshot_time TIMESTAMP DEFAULT NOW()
);

CREATE TABLE forecasts (
    id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT REFERENCES campaigns(id) ON DELETE CASCADE,
    predicted_donation NUMERIC(18,2) NOT NULL,
    predicted_needs NUMERIC(18,2) NOT NULL,
    confidence_interval DOUBLE PRECISION,
    generated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE reports (
    id BIGSERIAL PRIMARY KEY,
    report_type report_type NOT NULL,
    filters JSONB,
    generated_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    generated_at TIMESTAMP DEFAULT NOW(),
    data_json JSONB NOT NULL
);

CREATE TABLE domain_events (
    id BIGSERIAL PRIMARY KEY,
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE fraud_cases (
    id BIGSERIAL PRIMARY KEY,

    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    related_entity_type TEXT,
    related_entity_id BIGINT,

    reason TEXT NOT NULL,
    severity fraud_severity DEFAULT 'LOW',
    status fraud_status DEFAULT 'OPEN',

    risk_score INT DEFAULT 0,

    metadata JSONB,

    detected_at TIMESTAMP DEFAULT NOW(),
    resolved_at TIMESTAMP
);