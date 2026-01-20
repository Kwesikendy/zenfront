const axios = require('axios');

const API_URL = 'https://zen-ful3.onrender.com';

async function createTestData() {
    try {
        // 1. Login as owner (account already exists)
        console.log('Logging in as owner...');
        const ownerRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'testowner@zenran.com',
            password: 'password123'
        });

        const ownerToken = ownerRes.data.accessToken;
        console.log('✓ Logged in');

        // 2. Create a restaurant
        console.log('Creating restaurant...');
        const restaurantRes = await axios.post(
            `${API_URL}/restaurants`,
            {
                name: 'Tasty Bites Restaurant',
                address: '123 Main Street, Accra',
                phone: '0241234567'
            },
            {
                headers: { Authorization: `Bearer ${ownerToken}` }
            }
        );

        const restaurantId = restaurantRes.data.id;
        console.log('✓ Restaurant created:', restaurantRes.data.name);

        // 3. Create a menu
        console.log('Creating menu...');
        const menuRes = await axios.post(
            `${API_URL}/menus`,
            {
                restaurantId,
                title: 'Main Menu'
            },
            {
                headers: { Authorization: `Bearer ${ownerToken}` }
            }
        );

        const menuId = menuRes.data.id;
        console.log('✓ Menu created');

        // 4. Add menu items
        console.log('Adding menu items...');
        const items = [
            { name: 'Jollof Rice with Chicken', price: 35, qty: 50, description: 'Delicious Ghanaian jollof rice with grilled chicken' },
            { name: 'Waakye', price: 25, qty: 40, description: 'Traditional rice and beans with sides' },
            { name: 'Banku with Tilapia', price: 45, qty: 30, description: 'Fresh tilapia with spicy banku' },
            { name: 'Fufu with Light Soup', price: 40, qty: 35, description: 'Pounded fufu with goat meat soup' },
            { name: 'Fried Rice', price: 30, qty: 45, description: 'Mixed vegetable fried rice' }
        ];

        for (const item of items) {
            await axios.post(
                `${API_URL}/menus/items`,
                {
                    menuId,
                    ...item
                },
                {
                    headers: { Authorization: `Bearer ${ownerToken}` }
                }
            );
            console.log(`  ✓ Added: ${item.name}`);
        }

        console.log('\n✅ Test data created successfully!');
        console.log('\nYou can now:');
        console.log('1. Pull down to refresh the Restaurants screen');
        console.log('2. See "Tasty Bites Restaurant"');
        console.log('3. Tap it to view the menu');
        console.log('4. Add items to cart and place an order!');

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

createTestData();
