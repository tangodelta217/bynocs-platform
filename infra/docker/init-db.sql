-- ============================================================
-- BYNOCS Clone - Database Initialization
-- ============================================================

-- Create extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Create additional schemas if needed
-- CREATE SCHEMA IF NOT EXISTS audit;

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE bynocs_dev TO bynocs;

-- Log initialization
DO $$
BEGIN
    RAISE NOTICE 'BYNOCS database initialized successfully';
END $$;
