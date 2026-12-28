<?php
use PHPUnit\Framework\TestCase;

class MigratorTest extends TestCase {
    public function testSplitsStatements() {
        $sql = "-- comment; with semicolon\nCREATE TABLE a (\n  b INT\n);\n\nINSERT INTO a VALUES ('x;y');\n";
        
        $this->assertSame(["CREATE TABLE a (\n  b INT\n)", "INSERT INTO a VALUES ('x;y')"], Migrator::statements($sql));
    }
    
    public function testMigrationsNeverDropAnything() {
        foreach (glob(__DIR__ . '/../../database/migrations/*.sql') as $file) {
            foreach (Migrator::statements(file_get_contents($file)) as $statement) {
                $this->assertDoesNotMatchRegularExpression('/^(DROP|TRUNCATE|DELETE)\b|\bDROP COLUMN\b/i', $statement, basename($file));
            }
        }
    }
}
