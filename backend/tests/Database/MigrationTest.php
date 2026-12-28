<?php
class MigrationTest extends DatabaseTestCase {
    public function testSecondRunHasNothingToDo() {
        $this->assertSame([], (new Migrator(self::$db, __DIR__ . '/../../database/migrations'))->run());
    }
    
    public function testDemoDataIsOnlyAddedToAnEmptyShop() {
        require_once __DIR__ . '/../../database/demo-data.php';
        $this->customer();
        
        $this->assertFalse(addDemoData(self::$db));
    }
}
