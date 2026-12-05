export const BRAND_COLORS = {
jade: '#097C87',
sage: '#A1CCA6',
coral: '#FCA47C',
turquoise: '#23CED9',
yellow: '#F9D779',
};

export const INITIAL_SHOP = {
shopId: 'shop-patil-01',
shopName: 'Patil General Store',
ownerName: 'Sanjay Patil',
ownerContact: '98765 43210',
address: '12, Lane 5, Koregaon Park, Pune',
category: 'Grocery',
isOpen: true,
verified: true,
updatedAt: 'Just now',
};

export const INITIAL_PRODUCTS = [
{
productId: 'prod-paneer-01',
shopId: 'shop-patil-01',
productName: 'Paneer',
availability: 'In Stock',
quantity: 'Fresh pack',
updatedAt: '2 min ago',
},
{
productId: 'prod-milk-02',
shopId: 'shop-patil-01',
productName: 'Amul Milk',
availability: 'In Stock',
quantity: '500ml & 1L',
updatedAt: '2 min ago',
},
{
productId: 'prod-atta-03',
shopId: 'shop-patil-01',
productName: 'Aashirvaad Atta',
availability: 'In Stock',
quantity: '5 kg',
updatedAt: '5 min ago',
},
{
productId: 'prod-rice-04',
shopId: 'shop-patil-01',
productName: 'Indrayani Rice',
availability: 'Out of Stock',
quantity: '1 kg',
updatedAt: '10 min ago',
},
];

export const INITIAL_UDHAR_ENTRIES = [
{
id: 'udhar-1',
customerName: 'Anita Kulkarni',
phone: '98765 43210',
amount: 450,
status: 'PAYMENT PENDING',
},
{
id: 'udhar-2',
customerName: 'Rahul Mehta',
phone: '98220 19462',
amount: 280,
status: 'PAYMENT PENDING',
},
{
id: 'udhar-3',
customerName: 'Laxmi Jadhav',
phone: '97654 31028',
amount: 120,
status: 'PAYMENT PENDING',
},
];
