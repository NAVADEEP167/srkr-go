/* =========================================================
   SRKR GO — FOOD MENUS (data only)
   ---------------------------------------------------------
   Moved out of script.js so menus can be updated without
   touching the app's logic. To change a price or add a dish,
   edit the lists below: ["Dish name", price in rupees].

   Loaded in index.html just BEFORE script.js, because
   script.js reads cafeteriaMenu and porschSnacksMenu.
========================================================= */

/* =========================================================
   10. CAFETERIA MENU  (unchanged)
========================================================= */

const cafeteriaMenu = {
    "🍽️ Tiffins": [
        ["Upma", 25], ["Idly (3)", 30], ["Gari (3)", 30], ["Bajji (4)", 30],
        ["Punugu (4)", 30], ["Puri (2)", 35], ["Plain Dosa", 35], ["Onion Dosa", 40],
        ["Pesarattu", 40], ["Ravva Dosa", 40], ["Masala Dosa", 45], ["Egg Dosa", 50],
        ["Sambar Idly", 40], ["Sambar Gari", 40], ["Upma Pesarattu", 50], ["Chapathi", 40],
        ["Parota", 40], ["Egg Chapathi", 50], ["Egg Parota", 50], ["Omelette", 20]
    ],
    "🍜 Fast Food": [
        ["Veg Fried Rice", 60], ["Egg Fried Rice", 70], ["Chicken Fried Rice", 90],
        ["Roast Fried Rice", 120], ["Veg Noodles", 60], ["Egg Noodles", 70], ["Chicken Noodles", 90]
    ],
    "🍛 Meals & Curry": [
        ["Meals", 70], ["Chicken Biryani", 150], ["Veg Curry", 25], ["Chicken Curry", 70]
    ],
    "🫖 Tea & Coffee": [
        ["Tea", 10], ["Tea (Parcel)", 15], ["Coffee", 15], ["Coffee (Parcel)", 20],
        ["Horlicks", 20], ["Horlicks (Parcel)", 25], ["Boost", 20], ["Boost (Parcel)", 25]
    ]
};
/* =========================================================
   10B. PORSCH SNACKS MENU
   ---------------------------------------------------------
   Menu transcribed from the supplied Food Court menu photos.
   Prices are kept according to the visible menu boards.
========================================================= */

const porschSnacksMenu = {

    "🥪 Sandwich": [
        ["Corn Sandwich", 90],
        ["Paneer Sandwich", 100],
        ["Chicken Tikka Sandwich", 100],
        ["Chicken Chettinad Sandwich", 100],
        ["Grilled Chicken Sandwich", 100]
    ],

    "🌯 Frankie": [
        ["Paneer Frankie", 90],
        ["Kaju Paneer Frankie", 100],
        ["Chicken Tikka Frankie", 90],
        ["Chicken Chettinad Frankie", 90],
        ["Kaju Chicken Tikka Frankie", 110],
        ["Kaju Chettinad Frankie", 110]
    ],

    "🍔 Burger": [
        ["Veg Burger", 80],
        ["Chicken Burger", 90]
    ],

    "🍟 Snacks": [
        ["French Fries", 70],
        ["Chicken Nuggets (4)", 80],
        ["Chicken Samosa (4)", 80]
    ],

    "🍕 Pizza": [
        ["Corn Pizza", 120],
        ["Paneer Pizza", 130],
        ["Chicken Pizza", 130],
        ["Kaju Paneer Pizza", 160],
        ["Kaju Chicken Pizza", 160]
    ],

    "🍜 Maggie": [
        ["Corn Maggie", 70],
        ["Egg Maggie", 75],
        ["Double Egg Maggie", 80],
        ["Paneer Maggie", 100],
        ["Chicken Maggie", 100],
        ["Cheese Chicken Maggie", 110]
    ],

    "🍳 Fried Maggie": [
        ["Corn Fried Maggie", 80],
        ["Egg Fried Maggie", 90],
        ["Chicken Fried Maggie", 100]
    ],

    "🍚 Fried Rice": [
        ["Veg Friedrice", 80],
        ["Egg Friedrice", 90],
        ["Chicken Friedrice", 120],
        ["Kaju Veg Friedrice", 120],
        ["Kaju Egg Friedrice", 130],
        ["Kaju Paneer Friedrice", 150],
        ["Kaju Chicken Friedrice", 150],
        ["Butter Garlic Veg Friedrice", 130],
        ["Butter Garlic Egg Friedrice", 150],
        ["Butter Garlic Chicken Friedrice", 170],
        ["Szechwan Veg Friedrice", 90],
        ["Szechwan Egg Friedrice", 110],
        ["Szechwan Chicken Friedrice", 130],
        ["Mangolian Veg Friedrice", 110],
        ["Mangolian Egg Friedrice", 120],
        ["Mangolian Chicken Friedrice", 140],
        ["Veg Manchurian Friedrice", 130],
        ["Special Chicken Friedrice", 200]
    ],

    "🍜 Noodles": [
        ["Veg Noodles", 80],
        ["Egg Noodles", 90],
        ["Paneer Noodles", 110],
        ["Chicken Noodles", 110],
        ["Butter Garlic Veg Noodles", 110],
        ["Butter Garlic Egg Noodles", 130],
        ["Butter Garlic Paneer Noodles", 160],
        ["Butter Garlic Chicken Noodles", 160],
        ["Szechwan Veg Noodles", 90],
        ["Szechwan Egg Noodles", 100],
        ["Szechwan Paneer Noodles", 130],
        ["Szechwan Chicken Noodles", 130]
    ],

    "🍗 Dry Items": [
        ["Veg Manchurian", 80],
        ["Chilli Chicken", 150],
        ["Chicken 65", 150],
        ["Chicken Manchurian", 150],
        ["Chicken Magestic", 180],
        ["Crispy Chicken", 180]
    ],

    "🥤 Juices": [
        ["Pineapple Juice", 60],
        ["Water Melon Juice", 60],
        ["Muskmelon Juice", 70],
        ["Banana Juice", 70],
        ["Grape Juice", 70],
        ["Carrot Juice", 80]
    ],

    "🍹 Mocktails": [
        ["Blue Lagoon Mocktail", 70],
        ["Mint Lime Mocktail", 70],
        ["Greenapple Mocktail", 70],
        ["Bubblegum Mocktail", 80],
        ["Watermelon Mocktail", 80]
    ],

    "🥛 Milkshakes": [
        ["Vanilla Milkshake", 80],
        ["Strawberry Milkshake", 80],
        ["Chocolate Milkshake", 90],
        ["Butter Scotch Milkshake", 90],
        ["Oreo Milkshake", 100],
        ["Kitkat Milkshake", 100],
        ["Blackcurrant Milkshake", 100],
        ["Cold Coffee", 100],
        ["Green Apple Milkshake", 100]
    ],

    "🍨 Ice Cream": [
        ["Vanilla Ice Cream", 60],
        ["Strawberry Ice Cream", 60],
        ["Chocolate Ice Cream", 70],
        ["Butterscotch Ice Cream", 70],
        ["Blackcurrent Ice Cream", 80],
        ["American Nuts Ice Cream", 80]
    ],

    "🍨 Ice Cream Juices": [
        ["Ice Cream Banana", 90],
        ["Ice Cream Muskmelon", 90],
        ["Ice Cream Carrot", 100],
        ["Ice Cream Kaju Banana", 110]
    ],

    "➕ Extras": [
        ["Add Egg", 10],
        ["Add Chicken", 30],
        ["Add Kaju", 30]
    ]

};
