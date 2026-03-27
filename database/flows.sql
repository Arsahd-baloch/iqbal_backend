Perfect! Let’s simulate a **realistic workflow** using your schema. I’ll show **step-by-step inserts/updates** along with how triggers, soft deletes, and constraints work. We’ll assume PostgreSQL environment.

---

## **1️⃣ User Signup**

```sql
-- New user signs up
INSERT INTO users (name, email, password_hash, status)
VALUES ('Alice Johnson', 'alice@example.com', 'hashed_password_here', 'active');

-- Alice now exists and can be used in FK relations
SELECT * FROM active_users;
```

✅ Alice gets `id = 1` (example).

---

## **2️⃣ Create NGO**

```sql
-- Alice registers a new NGO
INSERT INTO ngos (name, registration_number, address, contact_info, created_by)
VALUES (
    'Helping Hands',
    'NGO-12345',
    '123 Charity St, Cityville',
    '{"phone": "123-456-7890", "email": "contact@helpinghands.org"}',
    1
);

-- View active NGOs
SELECT * FROM active_ngos;
```

✅ `id = 1` for NGO "Helping Hands".

---

## **3️⃣ Create Campaign**

```sql
-- Alice creates a campaign for money donations
INSERT INTO campaigns (
    title, description, slug, ngo_id, created_by, type, donation_type, goal_amount, start_date, end_date, status
)
VALUES (
    'Winter Food Drive',
    'Collecting funds to distribute winter essentials to families in need.',
    'winter-food-drive-2026',
    1,           -- ngo_id
    1,           -- created_by
    'MONEY',
    'money',
    50000,       -- goal amount
    NOW(),
    NOW() + INTERVAL '30 days',
    'ACTIVE'
);

SELECT * FROM active_campaigns;
```

✅ Campaign `id = 1`, linked to NGO and Alice.

---

## **4️⃣ Make a Donation**

```sql
-- Another user donates
INSERT INTO users (name, email, password_hash, status)
VALUES ('Bob Smith', 'bob@example.com', 'hashed_password_here', 'active');

-- Bob donates $100 to Winter Food Drive
INSERT INTO campaign_donations (
    campaign_id, donor_id, donation_type, amount, status
)
VALUES (
    1, -- campaign_id
    2, -- Bob's user_id
    'money',
    100,
    'pending'
)
RETURNING id;
```

✅ Donation `id = 1`, status `pending`.

---

## **5️⃣ Record Payment Transaction**

```sql
-- Payment processed successfully
INSERT INTO donation_transactions (
    donation_id, provider, provider_txn_id, payment_method, amount, currency, status
)
VALUES (
    1, -- donation_id
    'Stripe',
    'txn_ABC123',
    'card',
    100,
    'USD',
    'success'
);

-- Update donation status to completed
UPDATE campaign_donations
SET status = 'completed', verified_by = 1, verified_at = NOW()
WHERE id = 1;
```

✅ Donation now verified, `status = completed`.

---

## **6️⃣ Create Beneficiary**

```sql
INSERT INTO beneficiaries (name, age, gender, address, verified_by_id, verification_status)
VALUES ('Charlie Brown', 45, 'MALE', '456 Family Rd, Cityville', 1, 'VERIFIED');

SELECT * FROM active_beneficiaries;
```

✅ Beneficiary `id = 1`.

---

## **7️⃣ Inventory & Distribution Request**

```sql
-- NGO adds items to inventory
INSERT INTO inventory (ngo_id, item_name, quantity, unit, low_stock_alert)
VALUES (1, 'Winter Blanket', 100, 'pcs', 10);

-- Create a distribution request
INSERT INTO distribution_requests (campaign_id, beneficiary_id, item_id, quantity)
VALUES (1, 1, 1, 2);  -- 2 blankets to Charlie

-- Approve distribution
UPDATE distribution_requests
SET status = 'APPROVED', approved_by = 1, approved_at = NOW()
WHERE id = 1;
```

✅ Distribution request approved.

---

## **8️⃣ Delivery Verification**

```sql
INSERT INTO delivery_verification (distribution_id, delivery_proof, delivered_at, verified_by_id)
VALUES (1, 'http://example.com/proof.jpg', NOW(), 1);
```

✅ Delivery verified and logged.

---

## **9️⃣ Analytics Snapshot**

```sql
INSERT INTO analytics_snapshots (module, metric_name, value)
VALUES ('DONATIONS', 'total_donations', 100);

INSERT INTO analytics_snapshots (module, metric_name, value)
VALUES ('BENEFICIARIES', 'total_served', 1);
```

✅ Metrics stored for reporting.

---

## **10️⃣ Reports**

```sql
INSERT INTO reports (report_type, filters, generated_by, data_json)
VALUES (
    'DAILY',
    '{"campaign_id": 1}',
    1,
    '{"total_donations": 100, "beneficiaries_served": 1}'
);
```

✅ Daily report generated.

---

## **11️⃣ Soft Delete Example**

```sql
-- Delete Bob's account
UPDATE users SET deleted_at = NOW() WHERE id = 2;

-- Bob no longer appears in active_users
SELECT * FROM active_users;
```

✅ Partial unique index allows Bob's email to be reused later.

---

### **Workflow Highlights**

* ✅ Donation → Transaction → Campaign total updates
* ✅ Soft deletes handled with views and partial indexes
* ✅ Triggers auto-update `updated_at`
* ✅ JSONB indexed for fast queries (campaign media, donation provider_response)
* ✅ All foreign keys maintain integrity (`ON DELETE CASCADE` or `SET NULL`)
* ✅ Audit and security logs track user activity

---

If you want, I can **draw a full ER diagram** showing **Users → NGOs → Campaigns → Donations → Beneficiaries → Distribution → Delivery** workflow.

Do you want me to create that diagram next?
