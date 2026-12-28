<?php
/**
 * Runs the numbered SQL files in database/migrations once each, in order.
 */
class Migrator {
    // The column or index is already there: normal on a database made before migrations existed
    const ALREADY_EXISTS = [1060, 1061];
    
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
            
            // MySQL cannot roll back table changes. A migration that stops halfway is not
            // recorded, so it runs again from its start after the problem is fixed.
            foreach (self::statements(file_get_contents($file)) as $sql) {
                try {
                    $this->db->exec($sql);
                } catch (PDOException $e) {
                    if (!in_array($e->errorInfo[1] ?? null, self::ALREADY_EXISTS, true)) {
                        throw new RuntimeException("$name failed: " . $e->getMessage() . "\n$sql", 0, $e);
                    }
                }
            }
            
            $this->db->prepare("INSERT INTO schema_migration (name) VALUES (?)")->execute([$name]);
            $applied[] = $name;
        }
        
        return $applied;
    }
    
    /**
     * Splits a file into statements. A statement ends with ; at the end of a line.
     */
    public static function statements($sql) {
        $sql = preg_replace('/^\s*--.*$/m', '', $sql);
        return array_values(array_filter(array_map('trim', preg_split('/;\s*$/m', $sql))));
    }
}
