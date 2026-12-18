
-- ==========================================
-- SHIELDX: REPORTS TABLE
-- ==========================================

CREATE TABLE IF NOT EXISTS public.reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    project_scan_id UUID NOT NULL
        REFERENCES public.projects_scans(id)
        ON DELETE CASCADE,

    user_id UUID NOT NULL
        REFERENCES public.users(id)
        ON DELETE CASCADE,

    report_name VARCHAR(255) NOT NULL,

    report_format VARCHAR(20) NOT NULL
        CHECK (
            report_format IN ('pdf', 'json', 'html')
        ),

    file_url TEXT,

    summary TEXT,

    generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for retrieving reports
CREATE INDEX IF NOT EXISTS idx_reports_project_scan_id
ON public.reports(project_scan_id);

CREATE INDEX IF NOT EXISTS idx_reports_user_id
ON public.reports(user_id);
