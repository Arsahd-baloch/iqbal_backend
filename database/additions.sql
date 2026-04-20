ALTER TABLE beneficiaries ADD COLUMN user_id BIGINT UNIQUE REFERENCES users(id);

ALTER TABLE donation_transactions
ADD CONSTRAINT unique_donation_id UNIQUE (donation_id);

ALTER TABLE donation_transactions
ADD CONSTRAINT unique_provider_txn UNIQUE (provider_txn_id);