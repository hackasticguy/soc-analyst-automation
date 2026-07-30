# SentinelSOC Backup & Recovery Strategy

## 1. Database Backups
Currently, SentinelSOC uses an in-memory database for demonstration. When migrated to a durable database (e.g., PostgreSQL):

*   **Frequency:** Automated daily snapshots (Full Backup) via cloud provider or `pg_dump`.
*   **Retention:** Keep daily backups for 30 days, weekly backups for 6 months.
*   **Continuous Archiving (WAL):** Enable Write-Ahead Log archiving to an object storage bucket (e.g., AWS S3, Google Cloud Storage) to allow Point-In-Time Recovery (PITR) with RPO < 5 minutes.

## 2. Restore Procedure
1.  **Stop application traffic:** Scale down the `sentinelsoc` service.
2.  **Restore DB snapshot:** Restore the latest working DB snapshot via the managed database console or `pg_restore`.
3.  **Apply WAL (if necessary):** Roll forward logs to the exact point in time before the data corruption event.
4.  **Restart services:** Scale up the `sentinelsoc` service and monitor `/api/health`.

## 3. Log Retention
*   **Application Logs:** Emitted to stdout/stderr. Captured by Docker/Kubernetes and forwarded to a centralized logging system (ELK stack, Datadog, or CloudWatch).
*   **Retention Policy:** Retain security incident logs for at least 365 days for compliance audits. General application logs retained for 30 days.

## 4. Cache & Temporary Data
*   **Rebuilding:** Redis or in-memory caches used for session state or rate limiting are considered ephemeral. 
*   **Recovery:** If the cache goes down, the application falls back to primary DB lookups or prompts re-authentication.

## 5. Disaster Recovery (DR)
*   Deploy infrastructure using IaC (Terraform) across multiple availability zones.
*   Target RTO (Recovery Time Objective): 1 Hour
*   Target RPO (Recovery Point Objective): 5 Minutes
