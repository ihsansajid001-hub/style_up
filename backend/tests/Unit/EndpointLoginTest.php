<?php
use PHPUnit\Framework\TestCase;

/**
 * Every endpoint checks who is asking, except the ones listed here.
 * A new endpoint without a login check makes this test fail.
 */
class EndpointLoginTest extends TestCase {
    const PUBLIC_ENDPOINTS = [
        'index.php',
        'admin/login.php',
        'auth/forgot-password.php',
        'auth/login.php',
        'auth/logout.php',
        'auth/register.php',
        'auth/reset-password.php',
        'categories/get-all.php',
        'contact/create.php',
        'newsletter/subscribe.php',
        'orders/lookup.php',        // needs the order number and the email address
        'payment/cancel.php',       // needs Stripe's secret session id
        'payment/confirm.php',      // needs Stripe's secret session id
        'payment/methods.php',
        'payment/webhook.php',      // needs Stripe's signature
        'products/get-all.php',
        'products/get-by-id.php',
        'products/get-images.php',
        'products/get-reviews.php'
    ];
    
    public function testOnlyListedEndpointsArePublic() {
        $directory = realpath(__DIR__ . '/../../api');
        $public = [];
        
        foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator($directory, FilesystemIterator::SKIP_DOTS)) as $file) {
            if ($file->getExtension() !== 'php') {
                continue;
            }
            $name = str_replace('\\', '/', substr($file->getPathname(), strlen($directory) + 1));
            $code = file_get_contents($file->getPathname());
            // Some endpoints only pass the request on to another one
            if (preg_match("/^require __DIR__ \. '([^']+)';/m", $code, $target)) {
                $code = file_get_contents($file->getPath() . $target[1]);
            }
            if (!preg_match('/->(verifyToken|validateToken|verifyAdmin|verifyAdminToken)\(/', $code)) {
                $public[] = $name;
            }
        }
        
        $this->assertSame([], array_values(array_diff($public, self::PUBLIC_ENDPOINTS)));
    }
    
    /**
     * Some servers pass the header on as "authorization". Only the helper in Auth accepts both.
     */
    public function testLoginHeaderIsOnlyReadByAuth() {
        $wrong = [];
        foreach (new RecursiveIteratorIterator(new RecursiveDirectoryIterator(realpath(__DIR__ . '/../../api'), FilesystemIterator::SKIP_DOTS)) as $file) {
            if ($file->getExtension() === 'php' && strpos(file_get_contents($file->getPathname()), 'getallheaders') !== false) {
                $wrong[] = $file->getFilename();
            }
        }
        $this->assertSame([], $wrong);
    }
}
