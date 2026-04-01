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

// Mock token validation
$token_parts = explode('_', $access_token);
if (count($token_parts) < 3) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid token format']);
    exit();
}

$current_user_id = $token_parts[1];

$data_file = __DIR__ . '/../backend/mockData.json';
if (file_exists($data_file)) {
    $data = json_decode(file_get_contents($data_file), true);

    // Find pending friend request from user_id to current_user_id
    $request_index = null;
    foreach ($data['friend_requests'] as $idx => $req) {
        if ($req['from_user_id'] == $user_id && $req['to_user_id'] == $current_user_id && $req['status'] == 'pending') {
            $request_index = $idx;
            break;
        }
    }

    if ($request_index === null) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Friend request not found']);
        exit();
    }

    // Update request status
    $data['friend_requests'][$request_index]['status'] = 'accepted';

    // Add bidirectional friendship
    $data['friends'][] = [
        'user_id' => $current_user_id,
        'friend_id' => $user_id,
        'status' => 'accepted'
    ];
    $data['friends'][] = [
        'user_id' => $user_id,
        'friend_id' => $current_user_id,
        'status' => 'accepted'
    ];

    file_put_contents($data_file, json_encode($data, JSON_PRETTY_PRINT));
}

echo json_encode(['success' => true]);