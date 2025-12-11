const xlsx = require('xlsx');

const data = [
    {
        title: "Test Product 1",
        price: 100,
        description: "This is a test product from Excel upload",
        category: "Test Category",
        image: "https://via.placeholder.com/150",
        ratingRate: 4.5,
        ratingCount: 10,
        quantity: 50,
        discountPercentage: 10
    },
    {
        title: "Test Product 2",
        price: 200,
        description: "Another test product",
        category: "Test Category",
        image: "https://via.placeholder.com/150",
        ratingRate: 5.0,
        ratingCount: 5,
        quantity: 20
    }
];

const wb = xlsx.utils.book_new();
const ws = xlsx.utils.json_to_sheet(data);
xlsx.utils.book_append_sheet(wb, ws, "Products");

xlsx.writeFile(wb, "sample_products.xlsx");
console.log("sample_products.xlsx created successfully!");
