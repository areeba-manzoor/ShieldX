
-- ==========================================
-- SHIELDX: FINDINGS TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS public.findings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    project_scan_id UUID NOT NULL
        REFERENCES public.projects_scans(id)
        ON DELETE CASCADE,

    title VARCHAR(255) NOT NULL,

    description TEXT,

    severity VARCHAR(20) NOT NULL
        CHECK (
            severity IN (
                'critical',
                'high',
                'medium',
                'low',
                'info'
            )
        ),

    status VARCHAR(30) NOT NULL DEFAULT 'open'
        CHECK (
            status IN (
                'open',
                'fixed',
                'accepted'
            )
        ),

    file_path TEXT,

    line_number INTEGER,

    cwe_id VARCHAR(30),

    recommendation TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for retrieving findings belonging to a scan
CREATE INDEX IF NOT EXISTS idx_findings_project_scan_id
ON public.findings(project_scan_id);
