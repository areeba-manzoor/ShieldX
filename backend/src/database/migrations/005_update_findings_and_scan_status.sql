ALTER TABLE public.findings
ADD COLUMN IF NOT EXISTS scanner VARCHAR(30),
ADD COLUMN IF NOT EXISTS rule_id TEXT,
ADD COLUMN IF NOT EXISTS reference_url TEXT;

ALTER TABLE public.projects_scans
DROP CONSTRAINT IF EXISTS projects_scans_scan_status_check;

ALTER TABLE public.projects_scans
ADD CONSTRAINT projects_scans_scan_status_check
CHECK (
    scan_status IN (
        'pending',
        'running',
        'completed',
        'partial',
        'failed'
    )
);