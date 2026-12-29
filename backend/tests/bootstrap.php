<?php
foreach (['Env', 'Mailer', 'Migrator', 'OrderPricing', 'OrderService', 'OrderStatus', 'PasswordReset', 'ProductInput'] as $class) {
    require_once __DIR__ . "/../includes/$class.class.php";
}
require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/../includes/Auth.class.php';
require_once __DIR__ . '/DatabaseTestCase.php';
