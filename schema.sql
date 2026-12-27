

CREATE TABLE doctors ( 

  id            INT AUTO_INCREMENT PRIMARY KEY, 

  name          VARCHAR(120) NOT NULL, 

  email         VARCHAR(120) UNIQUE NOT NULL, 

  password_hash VARCHAR(255) NULL,

  email_verified BOOLEAN NOT NULL DEFAULT FALSE,

  image         VARCHAR(500),

  updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

  specialty     VARCHAR(100), 

  role          ENUM('doctor','admin') DEFAULT 'doctor', 

  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 

  INDEX idx_email (email) 

); 


CREATE TABLE patients ( 

  id           INT AUTO_INCREMENT PRIMARY KEY, 

  doctor_id    INT NOT NULL, 

  name         VARCHAR(120) NOT NULL, 

  birth_date   DATE, 

  gender       ENUM('M','F','X','U') DEFAULT 'U', 

  national_id  VARCHAR(30),          

  email        VARCHAR(255) UNIQUE,

  phone        VARCHAR(30), 

  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 

  updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE, 

  INDEX idx_doctor (doctor_id), 

  INDEX idx_national_id (national_id) 

);


CREATE TABLE consultations ( 

  id              INT AUTO_INCREMENT PRIMARY KEY, 

  patient_id      INT NOT NULL, 

  doctor_id       INT NOT NULL, 

  transcript      MEDIUMTEXT, 

  ai_summary      JSON,           

  edited_summary  JSON,            

  audio_url       VARCHAR(500),    

  duration_sec    INT, 

  status          ENUM('draft','reviewed','signed') DEFAULT 'draft', 

  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 

  signed_at       TIMESTAMP NULL, 

  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE, 

  FOREIGN KEY (doctor_id)  REFERENCES doctors(id), 

  INDEX idx_patient_created (patient_id, created_at DESC), 

  -- existing databases: CREATE INDEX idx_doctor_created ON consultations (doctor_id, created_at);
  INDEX idx_doctor_created (doctor_id, created_at), 

  FULLTEXT idx_transcript (transcript) 

); 


CREATE TABLE patient_memory ( 

  patient_id        INT PRIMARY KEY, 

  chronic_diseases  JSON,   

  allergies         JSON,   

  medications       JSON,   

  recurrent_symptoms JSON,   

  master_summary    TEXT,   

  last_updated      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, 

  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE 

); 


CREATE TABLE consultation_chunks ( 

  id              INT AUTO_INCREMENT PRIMARY KEY, 

  patient_id      INT NOT NULL, 

  consultation_id INT NOT NULL, 

  chunk_index     INT NOT NULL, 

  text            TEXT NOT NULL, 

  embedding       JSON NOT NULL,    

  tokens          INT, 

  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 

  FOREIGN KEY (patient_id)      REFERENCES patients(id)      ON DELETE CASCADE, 

  FOREIGN KEY (consultation_id) REFERENCES consultations(id) ON DELETE CASCADE, 

  INDEX idx_patient (patient_id), 

  FULLTEXT idx_text (text) 

); 


CREATE TABLE ai_logs ( 

  id              INT AUTO_INCREMENT PRIMARY KEY, 

  doctor_id       INT, 

  consultation_id INT, 

  provider        ENUM('whisper','groq','gemini','claude','gpt'), 

  operation       VARCHAR(50),     

  model           VARCHAR(80), 

  prompt_tokens   INT, 

  output_tokens   INT, 

  latency_ms      INT, 

  status          ENUM('ok','retry','error'), 

  error_msg       TEXT, 

  cost_usd        DECIMAL(10,8), 
  is_fallback     BOOLEAN NOT NULL DEFAULT FALSE,
  is_suspicious   BOOLEAN NOT NULL DEFAULT FALSE,

  created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 

  INDEX idx_status_date (status, created_at), 

  INDEX idx_doctor_date (doctor_id, created_at) 

); 


CREATE TABLE audit_log ( 

  id          BIGINT AUTO_INCREMENT PRIMARY KEY, 

  actor_id    INT,                   

  action      VARCHAR(80) NOT NULL, 

  entity      VARCHAR(40), 

  entity_id   INT, 

  ip          VARCHAR(45), 

  user_agent  VARCHAR(255), 

  meta        JSON, 

  created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP, 

  INDEX idx_actor_date (actor_id, created_at), 

  INDEX idx_entity (entity, entity_id) 

); 

CREATE TABLE chat_sessions ( 

  id          VARCHAR(36) PRIMARY KEY,  

  doctor_id   INT NOT NULL, 

  context     JSON, 

  history     JSON,                     

  expires_at  TIMESTAMP NOT NULL, 

  INDEX idx_expires (expires_at) 

);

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

CREATE TABLE follow_ups (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id        INT NOT NULL,
  patient_id       INT NOT NULL,
  consultation_id  INT,
  title            VARCHAR(500) NOT NULL,
  category         ENUM('checkup','labs','medication','referral') NOT NULL DEFAULT 'checkup',
  due_date         DATE NOT NULL,
  status           ENUM('open','done') NOT NULL DEFAULT 'open',
  completed_at     TIMESTAMP NULL,
  created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (doctor_id)       REFERENCES doctors(id) ON DELETE CASCADE,
  FOREIGN KEY (patient_id)      REFERENCES patients(id) ON DELETE CASCADE,
  FOREIGN KEY (consultation_id) REFERENCES consultations(id) ON DELETE SET NULL,
  INDEX idx_follow_up_doctor (doctor_id, status, due_date)
);

CREATE TABLE appointments (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  doctor_id     INT NOT NULL,
  patient_id    INT NOT NULL,
  starts_at     DATETIME NOT NULL,
  duration_min  SMALLINT NOT NULL DEFAULT 30,
  reason        VARCHAR(200) NOT NULL,
  status        ENUM('scheduled','completed','cancelled') NOT NULL DEFAULT 'scheduled',
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (doctor_id)  REFERENCES doctors(id) ON DELETE CASCADE,
  FOREIGN KEY (patient_id) REFERENCES patients(id) ON DELETE CASCADE,
  INDEX idx_appointment_doctor (doctor_id, starts_at)
);
