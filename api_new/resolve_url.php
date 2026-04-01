<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);
$url = $input['url'] ?? null;

if (!$url) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'URL required']);
    exit();
}

$entity_id = null;
$type = null;

// Extract from profile.php?id=123456789
if (preg_match('/profile\.php\?id=(\d+)/', $url, $matches)) {
    $entity_id = $matches[1];
    $type = 'user';
} else {
    // Parse path
    $parsed = parse_url($url);
    if (isset($parsed['path'])) {
        $path = trim($parsed['path'], '/');
        $segments = explode('/', $path);

        if (count($segments) > 0) {
            $last = end($segments);
            if (is_numeric($last)) {
                $entity_id = $last;
                if ($segments[0] === 'pages') {
                    $type = 'page';
                } elseif ($segments[0] === 'groups') {
                    $type = 'group';
                } else {
                    $type = 'user';
                }
            }
        }
    }
}

if (!$entity_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Could not extract Facebook ID from URL']);
    exit();
}

echo json_encode([
    'success' => true,
    'entity_id' => $entity_id,
    'type' => $type
]);