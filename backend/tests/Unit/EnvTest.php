<?php
use PHPUnit\Framework\TestCase;

class EnvTest extends TestCase {
    public function testReadsNamesAndValues() {
        $values = Env::parse("# comment\r\nDB_HOST=localhost\n DB_PASS = \"a b#=c\" \nEMPTY=\nnot a setting\n");
        
        $this->assertSame(['DB_HOST' => 'localhost', 'DB_PASS' => 'a b#=c', 'EMPTY' => ''], $values);
    }
}
