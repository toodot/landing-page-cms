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
$user_id = $input['user_id'] ?? null;

if (!$access_token) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Access token required']);
    exit();
}

if (!$user_id) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'User ID required']);
    exit();
}

// Mock token validation - in real app check against database
$valid_tokens = [
    'token_1_' . time() => ['user_id' => '1'],
    'token_2_' . time() => ['user_id' => '2']
];

// Simple check: token format or store in file/db
if (strpos($access_token, 'token_') !== 0) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid token']);
    exit();
}

// Extract user_id from token (mock)
$token_parts = explode('_', $access_token);
if (count($token_parts) < 3) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid token format']);
    exit();
}

$current_user_id = $token_parts[1];

// Mock data file path (assuming same structure as server.js)
$data_file = __DIR__ . '/../backend/mockData.json';
if (file_exists($data_file)) {
    $data = json_decode(file_get_contents($data_file), true);

    // Remove friendship for current user
    $data['friends'] = array_values(array_filter($data['friends'], function ($f) use ($current_user_id, $user_id) {
        return !(($f['user_id'] == $current_user_id && $f['friend_id'] == $user_id) ||
                ($f['user_id'] == $user_id && $f['friend_id'] == $current_user_id));
    }));

    file_put_contents($data_file, json_encode($data, JSON_PRETTY_PRINT));
}

echo json_encode(['success' => true]);