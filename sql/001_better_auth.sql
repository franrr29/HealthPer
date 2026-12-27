-- run once on a database created before better auth
ALTER TABLE doctors
  MODIFY password_hash VARCHAR(255) NULL,
  ADD COLUMN email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN image VARCHAR(500),
  ADD COLUMN updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

-- accounts that already exist stay able to sign in with google
UPDATE doctors SET email_verified = TRUE;

CREATE TABLE auth_sessions (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  token       VARCHAR(255) UNIQUE NOT NULL,
  expires_at  TIMESTAMP(3) NOT NULL,
  ip_address  VARCHAR(45),
  user_agent  TEXT,
  created_at  TIMESTAMP(3) NOT NULL,
  updated_at  TIMESTAMP(3) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES doctors(id) ON DELETE CASCADE,
  INDEX idx_session_user (user_id)
);

CREATE TABLE auth_accounts (
  id                        INT AUTO_INCREMENT PRIMARY KEY,
  user_id                   INT NOT NULL,
  account_id                VARCHAR(255) NOT NULL,
  provider_id               VARCHAR(60) NOT NULL,
  access_token              TEXT,
  refresh_token             TEXT,
  id_token                  TEXT,
  access_token_expires_at   TIMESTAMP(3) NULL,
  refresh_token_expires_at  TIMESTAMP(3) NULL,
  scope                     TEXT,
  password                  VARCHAR(255),
  created_at                TIMESTAMP(3) NOT NULL,
  updated_at                TIMESTAMP(3) NOT NULL,
  FOREIGN KEY (user_id) REFERENCES doctors(id) ON DELETE CASCADE,
  INDEX idx_account_user (user_id),
  UNIQUE KEY uq_provider_account (provider_id, account_id)
);

CREATE TABLE auth_verifications (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  identifier  VARCHAR(255) NOT NULL,
  value       TEXT NOT NULL,
  expires_at  TIMESTAMP(3) NOT NULL,
  created_at  TIMESTAMP(3) NOT NULL,
  updated_at  TIMESTAMP(3) NOT NULL,
  INDEX idx_verification_identifier (identifier)
);

-- existing passwords keep working: the bcrypt hashes move to the credential account
INSERT INTO auth_accounts (user_id, account_id, provider_id, password, created_at, updated_at)
SELECT id, id, 'credential', password_hash, NOW(3), NOW(3) FROM doctors WHERE password_hash IS NOT NULL;
