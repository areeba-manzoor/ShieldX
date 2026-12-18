
-- ==========================================
-- SHIELDX: PROJECTS / SCANS TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS public.projects_scans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.users(id)
        ON DELETE CASCADE,

    project_name VARCHAR(255) NOT NULL,

    repository_url TEXT NOT NULL,

    branch VARCHAR(255) DEFAULT 'main',

    commit_sha VARCHAR(100),

    scan_status VARCHAR(30) NOT NULL DEFAULT 'pending'
        CHECK (
            scan_status IN (
                'pending',
                'running',
                'completed',
                'failed'
            )
        ),

    started_at TIMESTAMPTZ,

    completed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for retrieving a user's projects
CREATE INDEX IF NOT EXISTS idx_projects_scans_user_id
ON public.projects_scans(user_id);
