-- run once on a database created before follow ups and the agenda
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
