<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

$config = require __DIR__ . '/config.php';
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

function respond(array $body, int $status = 200): never {
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

if ($path === '/api/config' && $method === 'GET') {
    $number = preg_replace('/\D+/', '', (string)($config['whatsapp_number'] ?? ''));
    respond([
        'country' => null,
        'whatsappUrl' => $number ? 'https://wa.me/' . $number : null,
        'language' => null,
        'currency' => 'USD',
        'payments' => ['enabled' => false, 'mode' => 'demo'],
        'ads' => [
            'analyticsId' => $config['google_analytics_id'] ?: null,
            'conversionId' => $config['google_ads_conversion_id'] ?: null,
            'leadLabel' => $config['google_ads_lead_label'] ?: null,
            'purchaseLabel' => null,
        ],
        'reviews' => ['enabled' => false],
    ]);
}

if ($path === '/api/rates' && $method === 'GET') {
    respond(['rates' => ['USD' => 1]]);
}

if ($path === '/api/reviews' && $method === 'GET') {
    respond(['reviews' => []]);
}

if ($path === '/api/itinerary' && $method === 'GET') {
    respond(['details' => null]);
}

if ($path === '/api/leads' && $method === 'POST') {
    $raw = file_get_contents('php://input');
    $data = json_decode($raw ?: '', true);
    if (!is_array($data) || !empty($data['website'])) respond(['error' => 'Invalid request'], 400);

    $email = filter_var(trim((string)($data['email'] ?? '')), FILTER_VALIDATE_EMAIL);
    if (!$email) respond(['error' => 'A valid email address is required'], 422);

    $id = 'ENQ-' . strtoupper(bin2hex(random_bytes(6)));
    $record = [
        'id' => $id,
        'createdAt' => gmdate('c'),
        'kind' => substr((string)($data['kind'] ?? 'safari'), 0, 30),
        'name' => substr(trim((string)($data['name'] ?? '')), 0, 120),
        'email' => $email,
        'phone' => substr(trim((string)($data['phone'] ?? '')), 0, 40),
        'country' => substr(trim((string)($data['country'] ?? '')), 0, 100),
        'travelDate' => substr(trim((string)($data['travelDate'] ?? '')), 0, 40),
        'travelers' => substr(trim((string)($data['travelers'] ?? '')), 0, 20),
        'message' => substr(trim((string)($data['message'] ?? '')), 0, 4000),
        'marketingConsent' => !empty($data['marketingConsent']),
    ];

    $storage = dirname(__DIR__) . '/private-data';
    if (!is_dir($storage) && !mkdir($storage, 0750, true) && !is_dir($storage)) {
        respond(['error' => 'Unable to save enquiry'], 500);
    }
    file_put_contents($storage . '/enquiries.jsonl', json_encode($record, JSON_UNESCAPED_UNICODE) . PHP_EOL, FILE_APPEND | LOCK_EX);

    $to = (string)($config['reservations_email'] ?? '');
    if ($to && !str_contains($to, 'CHANGE-ME') && filter_var($to, FILTER_VALIDATE_EMAIL)) {
        $subject = 'New Tanzania & Beyond enquiry ' . $id;
        $body = "Reference: {$id}\nName: {$record['name']}\nEmail: {$email}\nPhone: {$record['phone']}\nCountry: {$record['country']}\nTravel date: {$record['travelDate']}\nTravelers: {$record['travelers']}\n\n{$record['message']}";
        @mail($to, $subject, $body, "Reply-To: {$email}\r\nContent-Type: text/plain; charset=UTF-8");
    }
    respond(['id' => $id]);
}

if (str_starts_with($path, '/api/payments/')) respond(['error' => 'Online payment is not configured'], 503);
respond(['error' => 'Not found'], 404);
