<?php
/**
 * Runs the numbered SQL files in database/migrations once each, in order.
 */
class Migrator {
    private $db;
    private $directory;
    
    public function __construct($db, $directory) {
        $this->db = $db;
        $this->directory = $directory;
    }
    
    /**
     * Returns the names of the migrations that were run.
     */
    public function run() {
        $this->db->exec('CREATE SCHEMA IF NOT EXISTS ' . DB_SCHEMA);
        $this->db->exec("CREATE TABLE IF NOT EXISTS schema_migration (
            name VARCHAR(190) NOT NULL PRIMARY KEY,
            applied_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )");
        $done = $this->db->query("SELECT name FROM schema_migration")->fetchAll(PDO::FETCH_COLUMN);
        $applied = [];
        
        $files = glob($this->directory . '/[0-9]*.sql');
        sort($files);
        
        foreach ($files as $file) {
            $name = basename($file);
            if (in_array($name, $done, true)) {
                continue;
            }
            
            // All of a file or nothing: after a mistake nothing is left halfway
            $this->db->beginTransaction();
            try {
                foreach (self::statements(file_get_contents($file)) as $sql) {
                    $this->db->exec($sql);
                }
                $this->db->prepare("INSERT INTO schema_migration (name) VALUES (?)")->execute([$name]);
                $this->db->commit();
            } catch (PDOException $e) {
                $this->db->rollBack();
                throw new RuntimeException("$name failed: " . $e->getMessage(), 0, $e);
            }
            $applied[] = $name;
        }
        
        return $applied;
    }
    
    /**
     * True when only our own login can open the tables. Supabase's web API uses the roles
     * anon and authenticated, "public" stands for everyone.
     */
    public function isPrivate() {
        $open = $this->db->query("SELECT COUNT(*) FROM (
                SELECT 'public' as role UNION SELECT rolname FROM pg_roles WHERE rolname IN ('anon', 'authenticated')
            ) roles WHERE has_schema_privilege(role, '" . DB_SCHEMA . "', 'USAGE')")->fetchColumn();
        return DB_SCHEMA !== 'public' && (int)$open === 0;
    }
    
    /**
     * Splits a file into statements. A statement ends with ; at the end of a line.
     */
    public static function statements($sql) {
        $sql = preg_replace('/^\s*--.*$/m', '', $sql);
        return array_values(array_filter(array_map('trim', preg_split('/;\s*$/m', $sql))));
    }
}
