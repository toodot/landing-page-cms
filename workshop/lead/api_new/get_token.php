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
$email = $input['email'] ?? null;
$password = $input['password'] ?? null;

if (!$email || !$password) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email and password required']);
    exit();
}

// Simple mock authentication
$users = [
    ['id' => '1', 'email' => 'user1@example.com', 'password' => 'password123'],
    ['id' => '2', 'email' => 'user2@example.com', 'password' => 'password123']
];

$user = null;
foreach ($users as $u) {
    if ($u['email'] === $email && $u['password'] === $password) {
        $user = $u;
        break;
    }
}

if (!$user) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'Invalid credentials']);
    exit();
}

$access_token = 'token_' . $user['id'] . '_' . time();

// In a real app, store token in database or file
// For mock, we'll just return it

echo json_encode([
    'success' => true,
    'access_token' => $access_token,
    'user_id' => $user['id']
]);