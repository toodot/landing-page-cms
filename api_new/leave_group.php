<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$input = json_decode(file_get_contents('php://input'), true);
$access_token = $input['access_token'] ?? $_SERVER['HTTP_AUTHORIZATION'] ?? null;
$group_id = $input['group_id'] ?? null;

if (!$access_token) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Access token required']);
    exit();
}

if (!$group_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Group ID required']);
    exit();
}

// Mock token validation
$token_parts = explode('_', $access_token);
if (count($token_parts) < 3) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid token format']);
    exit();
}

$current_user_id = $token_parts[1];

// Update mock data
$data_file = __DIR__ . '/../backend/mockData.json';
if (file_exists($data_file)) {
    $data = json_decode(file_get_contents($data_file), true);

    $group_index = array_search($group_id, array_column($data['groups'], 'id'));
    if ($group_index !== false) {
        $data['groups'][$group_index]['members'] = array_values(
            array_filter($data['groups'][$group_index]['members'], function ($m) use ($current_user_id) {
                return $m != $current_user_id;
            })
        );
        file_put_contents($data_file, json_encode($data, JSON_PRETTY_PRINT));
    }
}

echo json_encode(['success' => true]);