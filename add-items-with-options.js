const axios = require('axios');

const API_URL = 'https://zen-ful3.onrender.com';

async function addMenuItemsWithOptions() {
    try {
        // 1. Login as owner
        console.log('Logging in as owner...');
        const ownerRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'testowner@zenran.com',
            password: 'password123'
        });

        const ownerToken = ownerRes.data.accessToken;
        console.log('✓ Logged in');

        // 2. Get the restaurant
        const restaurantsRes = await axios.get(`${API_URL}/restaurants`, {
            headers: { Authorization: `Bearer ${ownerToken}` }
        });

        const restaurant = restaurantsRes.data[0];
        if (!restaurant) {
            console.error('No restaurant found');
            return;
        }
        console.log('✓ Found restaurant:', restaurant.name);

        // 3. Get the menu
        const menusRes = await axios.get(`${API_URL}/menus/${restaurant.id}`, {
            headers: { Authorization: `Bearer ${ownerToken}` }
        });

        const menu = menusRes.data[0];
        if (!menu) {
            console.error('No menu found');
            return;
        }
        console.log('✓ Found menu:', menu.title);

        // 4. Add Waakye with options
        console.log('\nAdding Waakye with toppings...');
        const waakye = await axios.post(
            `${API_URL}/menus/items`,
            {
                menuId: menu.id,
                name: 'Waakye Special',
                description: 'Traditional rice and beans - customize with your favorite toppings!',
                price: 20,
                qty: 50,
                options: JSON.stringify([
                    { name: 'Macaroni', price: 2 },
                    { name: 'Boiled Egg', price: 3 },
                    { name: 'Wele (Cow Skin)', price: 5 },
                    { name: 'Sausage', price: 4 },
                    { name: 'Veggies', price: 1 },
                    { name: 'Gari', price: 1 },
                ])
            },
            {
                headers: { Authorization: `Bearer ${ownerToken}` }
            }
        );
        console.log('✓ Added Waakye with 6 topping options');

        // 5. Add Pizza with options
        console.log('\nAdding Pizza with toppings...');
        const pizza = await axios.post(
            `${API_URL}/menus/items`,
            {
                menuId: menu.id,
                name: 'Custom Pizza',
                description: 'Build your own pizza with fresh toppings',
                price: 50,
                qty: 30,
                options: JSON.stringify([
                    { name: 'Extra Cheese', price: 5 },
                    { name: 'Pepperoni', price: 8 },
                    { name: 'Mushrooms', price: 4 },
                    { name: 'Olives', price: 3 },
                    { name: 'Bell Peppers', price: 3 },
                ])
            },
            {
                headers: { Authorization: `Bearer ${ownerToken}` }
            }
        );
        console.log('✓ Added Pizza with 5 topping options');

        console.log('\n✅ Menu items with options created successfully!');
        console.log('\nNow in the app:');
        console.log('1. Refresh the restaurant menu');
        console.log('2. Tap on "Waakye Special" or "Custom Pizza"');
        console.log('3. You\'ll see a modal to select toppings!');
        console.log('4. Select your extras and add to cart');
        console.log('5. The total price will update automatically');

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

addMenuItemsWithOptions();
