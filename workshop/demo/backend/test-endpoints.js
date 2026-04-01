#!/usr/bin/env node
/**
 * Test script for the implemented API endpoints
 * Usage: node test-endpoints.js
 */

const axios = require('axios');

const BASE_URL = 'http://localhost:3000';

const testResults = [];

async function testGetToken() {
    try {
        const res = await axios.post(`${BASE_URL}/api_new/get_token.php`, {
            email: 'user1@example.com',
            password: 'password123'
        });
        testResults.push({ endpoint: 'get_token', status: 'PASS', data: res.data });
        return res.data.access_token;
    } catch (error) {
        testResults.push({ 
            endpoint: 'get_token', 
            status: 'FAIL', 
            error: error.response?.data || error.message 
        });
        return null;
    }
}

async function testResolveUrl(token) {
    try {
        const res = await axios.post(`${BASE_URL}/api_new/resolve_url.php`, {
            url: 'https://www.facebook.com/profile.php?id=123456789'
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        testResults.push({ endpoint: 'resolve_url', status: 'PASS', data: res.data });
    } catch (error) {
        testResults.push({ 
            endpoint: 'resolve_url', 
            status: 'FAIL', 
            error: error.response?.data || error.message 
        });
    }
}

async function testAcceptFriendRequest(token) {
    try {
        const res = await axios.post(`${BASE_URL}/api_new/accept_friend_request.php`, {
            access_token: token,
            user_id: '2'
        });
        testResults.push({ endpoint: 'accept_friend_request', status: 'PASS', data: res.data });
    } catch (error) {
        testResults.push({ 
            endpoint: 'accept_friend_request', 
            status: 'FAIL', 
            error: error.response?.data || error.message 
        });
    }
}

async function testRemoveFriend(token) {
    try {
        const res = await axios.post(`${BASE_URL}/api_new/remove_friend.php`, {
            access_token: token,
            user_id: '2'
        });
        testResults.push({ endpoint: 'remove_friend', status: 'PASS', data: res.data });
    } catch (error) {
        testResults.push({ 
            endpoint: 'remove_friend', 
            status: 'FAIL', 
            error: error.response?.data || error.message 
        });
    }
}

async function testLeaveGroup(token) {
    try {
        const res = await axios.post(`${BASE_URL}/api_new/leave_group.php`, {
            access_token: token,
            group_id: 'g1'
        });
        testResults.push({ endpoint: 'leave_group', status: 'PASS', data: res.data });
    } catch (error) {
        testResults.push({ 
            endpoint: 'leave_group', 
            status: 'FAIL', 
            error: error.response?.data || error.message 
        });
    }
}

async function runTests() {
    console.log('Starting endpoint tests...\n');

    const token = await testGetToken();

    if (token) {
        await testResolveUrl(token);
        await testAcceptFriendRequest(token);
        await testRemoveFriend(token);
        await testLeaveGroup(token);
    }

    console.log('\n=== Test Results ===');
    testResults.forEach(r => {
        console.log(`${r.endpoint}: ${r.status}`);
        if (r.error) console.log(`  Error:`, JSON.stringify(r.error, null, 2));
    });

    const passed = testResults.filter(r => r.status === 'PASS').length;
    const failed = testResults.filter(r => r.status === 'FAIL').length;
    console.log(`\nSummary: ${passed} passed, ${failed} failed`);
}

runTests().catch(console.error);