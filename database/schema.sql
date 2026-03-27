-- ===============================
-- ENUM TYPES
-- ===============================

CREATE TYPE donation_mode AS ENUM ('MONEY','ITEMS','BOTH','VOLUNTEER');
CREATE TYPE user_status AS ENUM ('active','pending','suspended','deleted');
CREATE TYPE audit_action AS ENUM ('CREATE','UPDATE','DELETE','LOGIN','VERIFY','APPROVE');
CREATE TYPE verification_status AS ENUM ('PENDING','VERIFIED','REJECTED');
CREATE TYPE fraud_severity AS ENUM ('LOW','MEDIUM','HIGH','CRITICAL');
CREATE TYPE fraud_status AS ENUM ('OPEN','IN_PROGRESS','RESOLVED','CLOSED');
CREATE TYPE campaign_status AS ENUM ('DRAFT','ACTIVE','CLOSED');
CREATE TYPE distribution_status AS ENUM ('PENDING','APPROVED','REJECTED','IN_TRANSIT','DELIVERED','CANCELLED');
CREATE TYPE offline_action_status AS ENUM ('PENDING','COMPLETED','FAILED');
CREATE TYPE donation_type AS ENUM ('money','items','both');
CREATE TYPE donation_status AS ENUM ('pending','completed','cancelled','failed','refunded');
CREATE TYPE transaction_status AS ENUM ('pending','success','failed','refunded','cancelled');
CREATE TYPE gender AS ENUM ('MALE','FEMALE','OTHER','PREFER_NOT_TO_SAY');
CREATE TYPE task_status AS ENUM ('PENDING','IN_PROGRESS','COMPLETED','CANCELLED');
CREATE TYPE report_type AS ENUM ('DAILY','WEEKLY','MONTHLY','CUSTOM');

-- ===============================
-- USERS
-- ===============================

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    password_changed_at TIMESTAMP,
    phone TEXT UNIQUE,
    profile_pic TEXT,
    language_pref TEXT,
    status user_status NOT NULL,
    email_verified_at TIMESTAMP,
    phone_verified_at TIMESTAMP,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    last_login_at TIMESTAMP,
    is_blocked BOOLEAN DEFAULT FALSE,
    deleted_at TIMESTAMP,
    failed_login_attempts INT DEFAULT 0,
    locked_until TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

-- Active users view
CREATE VIEW active_users AS
SELECT * FROM users WHERE deleted_at IS NULL;

-- Partial unique index for soft deletes
CREATE UNIQUE INDEX unique_active_email ON users(email) WHERE deleted_at IS NULL;

-- ===============================
-- ROLES & PERMISSIONS
-- ===============================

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
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE(resource, action, scope)
);

CREATE TABLE role_permissions (
    role_id BIGINT REFERENCES roles(id) ON DELETE CASCADE,
    permission_id BIGINT REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- ===============================
-- LOGIN & AUDIT LOGS
-- ===============================

CREATE TABLE login_history (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id),
    login_time TIMESTAMP NOT NULL,
    success BOOLEAN NOT NULL,
    user_agent TEXT,
    ip_address TEXT,
    location TEXT
);

CREATE INDEX idx_login_user ON login_history(user_id);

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

CREATE INDEX idx_audit_user ON audit_logs(user_id);

-- ===============================
-- NGOS
-- ===============================

CREATE TABLE ngos (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    registration_number TEXT UNIQUE NOT NULL,
    address TEXT NOT NULL,
    contact_info JSONB,
    verification_status verification_status DEFAULT 'PENDING',
    verified_by_id BIGINT REFERENCES users(id),
    deleted_at TIMESTAMP,
    created_by BIGINT REFERENCES users(id),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_ngo_contact ON ngos USING GIN (contact_info);

CREATE VIEW active_ngos AS
SELECT * FROM ngos WHERE deleted_at IS NULL;


-- ===============================
-- LOOKUP TABLES
-- ===============================

CREATE TABLE campaign_types (
    id SMALLSERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE analytics_modules (
    id SMALLSERIAL PRIMARY KEY,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);


-- ===============================
-- CAMPAIGNS
-- ===============================

CREATE TABLE campaigns (
    id BIGSERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    slug TEXT UNIQUE,
    ngo_id BIGINT REFERENCES ngos(id),
    created_by BIGINT REFERENCES users(id),
    updated_by BIGINT REFERENCES users(id),
    approved_by BIGINT REFERENCES users(id),
    campaign_type_id SMALLINT REFERENCES campaign_types(id),
    donation_type donation_type,
    priority INT,
    goal_amount DECIMAL(18,0),
    goal_quantity INT,
    total_amount DECIMAL(18,0),
    total_quantity INT DEFAULT 0,
    donor_count INT DEFAULT 0,
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    status campaign_status NOT NULL,
    media_links JSONB,
    approved_at TIMESTAMP,
    deleted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_campaign_media ON campaigns USING GIN (media_links);
CREATE VIEW active_campaigns AS SELECT * FROM campaigns WHERE deleted_at IS NULL;

-- ===============================
-- CAMPAIGN DONATIONS & TRANSACTIONS
-- ===============================

CREATE TABLE campaign_donations (
    id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT REFERENCES campaigns(id) ON DELETE CASCADE NOT NULL,
    donor_id BIGINT REFERENCES users(id),
    donation_type donation_type NOT NULL,
    amount DOUBLE PRECISION,
    quantity INT,
    donor_name TEXT,
    donor_email TEXT,
    message TEXT,
    payment_reference TEXT,
    proof_image TEXT,
    status donation_status NOT NULL DEFAULT 'pending',
    verified_by BIGINT REFERENCES users(id),
    verified_at TIMESTAMP,
    donated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT check_amount_positive CHECK (amount > 0)
);

CREATE TABLE donation_transactions (
    id BIGSERIAL PRIMARY KEY,
    donation_id BIGINT REFERENCES campaign_donations(id) ON DELETE CASCADE,
    provider TEXT,
    provider_txn_id TEXT UNIQUE,
    payment_method TEXT,
    amount DECIMAL(18,2),
    currency CHAR(3),
    status transaction_status NOT NULL,
    failure_reason TEXT,
    provider_response JSONB,
    processed_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_provider_response ON donation_transactions USING GIN (provider_response);

-- ===============================
-- BENEFICIARIES
-- ===============================

CREATE TABLE beneficiaries (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    age INT,
    gender gender,
    address TEXT NOT NULL,
    phone TEXT,
    verification_status verification_status DEFAULT 'PENDING',
    verified_by_id BIGINT REFERENCES users(id),
    deleted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    CONSTRAINT check_age_valid CHECK (age >= 0 AND age <= 120)
);

CREATE VIEW active_beneficiaries AS SELECT * FROM beneficiaries WHERE deleted_at IS NULL;

-- ===============================
-- INVENTORY
-- ===============================

CREATE TABLE inventory (
    id BIGSERIAL PRIMARY KEY,
    ngo_id BIGINT REFERENCES ngos(id),
    item_name TEXT NOT NULL,
    quantity INT NOT NULL,
    unit TEXT,
    low_stock_alert INT,
    deleted_at TIMESTAMP,
    last_updated TIMESTAMP DEFAULT NOW(),
    CONSTRAINT check_quantity_positive CHECK (quantity > 0)
);

-- ===============================
-- DISTRIBUTION REQUESTS
-- ===============================

CREATE TABLE distribution_requests (
    id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT REFERENCES campaigns(id),
    beneficiary_id BIGINT REFERENCES beneficiaries(id),
    item_id BIGINT REFERENCES inventory(id),
    quantity INT NOT NULL,
    status distribution_status DEFAULT 'PENDING',
    request_date TIMESTAMP DEFAULT NOW(),
    approved_by BIGINT REFERENCES users(id),
    approved_at TIMESTAMP,
    deleted_at TIMESTAMP,
    CONSTRAINT check_quantity_positive CHECK (quantity > 0)
);

CREATE TABLE delivery_verification (
    id BIGSERIAL PRIMARY KEY,
    distribution_id BIGINT REFERENCES distribution_requests(id),
    delivery_proof TEXT,
    delivered_at TIMESTAMP,
    verified_by_id BIGINT REFERENCES users(id),
    verified_at TIMESTAMP DEFAULT NOW()
);

-- ===============================
-- TASKS & VOLUNTEERS
-- ===============================

CREATE TABLE tasks (
    id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT REFERENCES campaigns(id),
    description TEXT NOT NULL,
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    status task_status DEFAULT 'PENDING',
    created_by BIGINT REFERENCES users(id),
    updated_by BIGINT REFERENCES users(id),
    deleted_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_task_campaign ON tasks(campaign_id);

CREATE TABLE volunteers (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT REFERENCES users(id) UNIQUE,
    skills TEXT,
    availability TEXT,
    assigned_task_id BIGINT REFERENCES tasks(id),
    joined_at TIMESTAMP DEFAULT NOW(),
    left_at TIMESTAMP,
    deleted_at TIMESTAMP
);

-- ===============================
-- ANALYTICS, FORECASTS, REPORTS
-- ===============================

CREATE TABLE analytics_snapshots (
    id BIGSERIAL PRIMARY KEY,
    module_id SMALLINT REFERENCES analytics_modules(id),
    metric_name TEXT NOT NULL,
    value DOUBLE PRECISION NOT NULL,
    snapshot_time TIMESTAMP DEFAULT NOW()
);

CREATE TABLE forecasts (
    id BIGSERIAL PRIMARY KEY,
    campaign_id BIGINT REFERENCES campaigns(id),
    predicted_donation DOUBLE PRECISION NOT NULL,
    predicted_needs DOUBLE PRECISION NOT NULL,
    confidence_interval DOUBLE PRECISION,
    generated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE reports (
    id BIGSERIAL PRIMARY KEY,
    report_type report_type NOT NULL,
    filters JSONB,
    generated_by BIGINT REFERENCES users(id),
    generated_at TIMESTAMP DEFAULT NOW(),
    data_json JSONB NOT NULL
);

-- ===============================
-- SECURITY LOGS
-- ===============================

CREATE TABLE security_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT,
    action TEXT,
    ip_address TEXT,
    created_at TIMESTAMP DEFAULT NOW()
);

-- ===============================
-- UPDATED_AT TRIGGER
-- ===============================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to main tables
CREATE TRIGGER set_users_updated_at BEFORE UPDATE ON users
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_roles_updated_at BEFORE UPDATE ON roles
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_ngos_updated_at BEFORE UPDATE ON ngos
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_campaigns_updated_at BEFORE UPDATE ON campaigns
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_beneficiaries_updated_at BEFORE UPDATE ON beneficiaries
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER set_tasks_updated_at BEFORE UPDATE ON tasks
FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();


