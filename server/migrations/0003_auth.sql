PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS auth_credentials (
  userId TEXT PRIMARY KEY,
  passwordHash TEXT NOT NULL CHECK(length(trim(passwordHash)) > 0),
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  FOREIGN KEY (userId) REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS user_sessions (
  id TEXT PRIMARY KEY,
  userId TEXT NOT NULL,
  tokenHash TEXT NOT NULL UNIQUE,
  createdAt TEXT NOT NULL,
  expiresAt TEXT NOT NULL,
  revokedAt TEXT,
  userAgent TEXT,
  ipAddress TEXT,
  FOREIGN KEY (userId) REFERENCES users(id) ON UPDATE CASCADE ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_auth_credentials_userId ON auth_credentials(userId);
CREATE INDEX IF NOT EXISTS idx_user_sessions_userId ON user_sessions(userId);
CREATE INDEX IF NOT EXISTS idx_user_sessions_expiresAt ON user_sessions(expiresAt);
CREATE INDEX IF NOT EXISTS idx_user_sessions_tokenHash ON user_sessions(tokenHash);

-- Seed credentials for demo users:
-- Admin accounts: Admin@123
-- Customer accounts: Customer@123
INSERT INTO auth_credentials (userId, passwordHash, createdAt, updatedAt)
SELECT id, 'pbkdf2$100000$4d4db77714679f54edb96df7f9349bd5$e9ee1290ef9eca751b31eeea77a1b2ccf34504700949428c5928ed9610c1d273', date('now'), date('now')
FROM users WHERE id = '1'
ON CONFLICT(userId) DO NOTHING;

INSERT INTO auth_credentials (userId, passwordHash, createdAt, updatedAt)
SELECT id, 'pbkdf2$100000$0fef9fe1ca515fd2926647286a769adc$fe5ea99d564d973a50a9668b727f10e3ece631a7d13e7c9e459cf45f193a8c2b', date('now'), date('now')
FROM users WHERE id = '2'
ON CONFLICT(userId) DO NOTHING;

INSERT INTO auth_credentials (userId, passwordHash, createdAt, updatedAt)
SELECT id, 'pbkdf2$100000$843ecc08bf3dc018a0ccc7e90a2a5783$9e9eec864195ddca60a80ef71891b027265f869e17a36f961b35239297f5c443', date('now'), date('now')
FROM users WHERE id = '3'
ON CONFLICT(userId) DO NOTHING;

INSERT INTO auth_credentials (userId, passwordHash, createdAt, updatedAt)
SELECT id, 'pbkdf2$100000$fb787868bb60c5f46c5cc5b662ab82f3$75da591f937960ab9b9ebc3cb1c5388b0abc3683bd484af1e320f550b4bca863', date('now'), date('now')
FROM users WHERE id = '4'
ON CONFLICT(userId) DO NOTHING;

INSERT INTO auth_credentials (userId, passwordHash, createdAt, updatedAt)
SELECT id, 'pbkdf2$100000$9d431ed02a42795a7c51e4a1b7363af4$39ea868ca2ff01e1a52025da4295b0472de6d98edffc203fae25131e4b71419f', date('now'), date('now')
FROM users WHERE id = '5'
ON CONFLICT(userId) DO NOTHING;

INSERT INTO auth_credentials (userId, passwordHash, createdAt, updatedAt)
SELECT id, 'pbkdf2$100000$965272332e75f38385717805264b553c$0e8447ee77a867b57a5f7c852617d26c2f525215268d0edbef8c5c52cbabb17b', date('now'), date('now')
FROM users WHERE id = '6'
ON CONFLICT(userId) DO NOTHING;

INSERT INTO auth_credentials (userId, passwordHash, createdAt, updatedAt)
SELECT id, 'pbkdf2$100000$d67a1e5d8613c6ed68bf62e8255b1c6b$131f932c63c027e3d251bbdc891b063144cd0dfba7ab57fe4e818345011432ec', date('now'), date('now')
FROM users WHERE id = '7'
ON CONFLICT(userId) DO NOTHING;

INSERT INTO auth_credentials (userId, passwordHash, createdAt, updatedAt)
SELECT id, 'pbkdf2$100000$10ed99f28b84ce01f3b0b3bdc7e91122$b96f24d7fefcc8ee52ae0fc8d0d8eb920d0990bb58977576d41d690062585f6e', date('now'), date('now')
FROM users WHERE id = '8'
ON CONFLICT(userId) DO NOTHING;

INSERT INTO auth_credentials (userId, passwordHash, createdAt, updatedAt)
SELECT id, 'pbkdf2$100000$7742cdc88ebba17bce89bd6b29d24d48$5bcc991709836d2ffdddceecbc5771a621cde0aba7eac4f101aaa5dd0271d5e9', date('now'), date('now')
FROM users WHERE id = '9'
ON CONFLICT(userId) DO NOTHING;
