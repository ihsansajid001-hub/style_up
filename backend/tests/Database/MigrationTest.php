<?php
class MigrationTest extends DatabaseTestCase {
    public function testSecondRunHasNothingToDo() {
        $this->assertSame([], (new Migrator(self::$db, __DIR__ . '/../../database/migrations'))->run());
    }
    
    public function testOnlyTheBackendCanOpenTheTables() {
        $migrator = new Migrator(self::$db, __DIR__ . '/../../database/migrations');
        $this->assertTrue($migrator->isPrivate());
        
        self::$db->exec('GRANT USAGE ON SCHEMA shop_test TO PUBLIC');
        $this->assertFalse($migrator->isPrivate());
        self::$db->exec('REVOKE USAGE ON SCHEMA shop_test FROM PUBLIC');
    }
    
    public function testDemoDataIsOnlyAddedToAnEmptyShop() {
        require_once __DIR__ . '/../../database/demo-data.php';
        $this->customer();
        
        $this->assertFalse(addDemoData(self::$db));
    }
}
