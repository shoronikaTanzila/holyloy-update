
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5006';

async function verify() {
    try {
        console.log('🔐 Logging in as Global Admin...');
        const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'global@komarce.com', password: 'global123' })
        });

        if (!loginRes.ok) throw new Error('Failed to login as Global Admin');
        const loginData = await loginRes.json();
        const token = loginData.token;
        console.log('✅ Logged in as Global Admin');

        // Create Local Admin
        console.log('➕ Creating Local Admin...');
        const timestamp = Date.now();
        const newAdminEmail = `testadmin${timestamp}@example.com`;
        const createRes = await fetch(`${BASE_URL}/api/admin/create-local`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                firstName: 'Test',
                lastName: 'Admin',
                email: newAdminEmail,
                password: 'password123',
                country: 'US'
            })
        });

        if (!createRes.ok) {
            const err = await createRes.json();
            throw new Error(`Failed to create local admin: ${err.message}`);
        }
        const createData = await createRes.json();
        const newAdminId = createData.admin.id;
        console.log(`✅ Created Local Admin: ${newAdminEmail} (ID: ${newAdminId})`);

        // Verify Login as New Admin (Should succeed)
        console.log('🔑 Verifying Login as New Admin...');
        const userLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: newAdminEmail, password: 'password123' })
        });
        if (!userLoginRes.ok) throw new Error('Failed to login as new admin');
        console.log('✅ Login successful');

        // Block Admin
        console.log('🚫 Blocking Admin...');
        const blockRes = await fetch(`${BASE_URL}/api/admin/locals/${newAdminId}/block`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ blocked: true })
        });
        if (!blockRes.ok) throw new Error('Failed to block admin');
        console.log('✅ Admin Blocked');

        // Verify Login as Blocked Admin (Should fail)
        console.log('🔒 Verifying Login as Blocked Admin...');
        const blockedLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: newAdminEmail, password: 'password123' })
        });

        if (blockedLoginRes.status === 403) {
            console.log('✅ Login failed as expected (403 Forbidden)');
        } else {
            console.error(`❌ Login should have failed with 403, but got ${blockedLoginRes.status}`);
        }

        // Unblock Admin
        console.log('🔓 Unblocking Admin...');
        const unblockRes = await fetch(`${BASE_URL}/api/admin/locals/${newAdminId}/block`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ blocked: false })
        });
        if (!unblockRes.ok) throw new Error('Failed to unblock admin');
        console.log('✅ Admin Unblocked');

        // Verify Login as Unblocked Admin (Should succeed)
        console.log('🔑 Verifying Login as Unblocked Admin...');
        const unblockedLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: newAdminEmail, password: 'password123' })
        });
        if (!unblockedLoginRes.ok) throw new Error('Failed to login as unblocked admin');
        console.log('✅ Login successful');

        // Verify Points Dropdown List (Fetch admins)
        console.log('📋 Verifying Admin List...');
        const listRes = await fetch(`${BASE_URL}/api/admin/admins`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!listRes.ok) throw new Error('Failed to fetch admin list');
        const admins = await listRes.json();
        const foundAdmin = admins.find((a: any) => a.user.email === newAdminEmail);

        if (foundAdmin) {
            console.log(`✅ Found new admin in list. Active status: ${foundAdmin.user.isActive}`);
        } else {
            throw new Error('New admin not found in list');
        }

    } catch (error) {
        console.error('❌ Verification Failed:', error);
        process.exit(1);
    }
}

verify();
