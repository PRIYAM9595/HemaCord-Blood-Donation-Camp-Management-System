SELECT DATABASE() AS database_name,
       (SELECT COUNT(*)
        FROM information_schema.tables
        WHERE table_schema = DATABASE()
          AND table_type = 'BASE TABLE') AS tables_created,
       (SELECT COUNT(*)
        FROM information_schema.table_constraints
        WHERE constraint_schema = DATABASE()
          AND constraint_type = 'PRIMARY KEY') AS primary_keys,
       (SELECT COUNT(*)
        FROM information_schema.referential_constraints
        WHERE constraint_schema = DATABASE()) AS foreign_keys;

WITH expected AS (
    SELECT 'appointments' AS table_name, 2 AS foreign_keys
    UNION ALL SELECT 'camp_requests', 1
    UNION ALL SELECT 'camps', 2
    UNION ALL SELECT 'contact_messages', 0
    UNION ALL SELECT 'donations', 3
    UNION ALL SELECT 'donor_profiles', 1
    UNION ALL SELECT 'organization_members', 2
    UNION ALL SELECT 'organizations', 0
    UNION ALL SELECT 'users', 0
    UNION ALL SELECT 'volunteer_applications', 1
),
actual AS (
    SELECT t.table_name,
           COUNT(CASE WHEN c.constraint_type = 'PRIMARY KEY' THEN 1 END) AS primary_keys,
           COUNT(CASE WHEN c.constraint_type = 'FOREIGN KEY' THEN 1 END) AS foreign_keys
    FROM information_schema.tables AS t
    LEFT JOIN information_schema.table_constraints AS c
      ON c.table_schema = t.table_schema AND c.table_name = t.table_name
    WHERE t.table_schema = DATABASE() AND t.table_type = 'BASE TABLE'
    GROUP BY t.table_name
)
SELECT e.table_name, a.primary_keys, a.foreign_keys,
       CASE
           WHEN a.table_name IS NULL THEN 'MISSING'
           WHEN a.primary_keys = 1 AND a.foreign_keys = e.foreign_keys THEN 'PASS'
           ELSE 'CHECK'
       END AS result
FROM expected AS e
LEFT JOIN actual AS a ON a.table_name = e.table_name
ORDER BY e.table_name;
