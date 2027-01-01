// Fixed facts about the store. Anything the admin panel can change (phone,
// email, fees, tax) comes from the server; these are only the values shown
// until it answers.
export const STORE = {
    name: "Webfarm's Wear",
    phone: '+91 8248566678',
    email: 'support@webfarmswear.com',
    address: '3/12, Royal Street, Chennai',
    returnDays: 7,
};

// The order categories appear in. Others the admin adds follow after these.
export const CATEGORY_ORDER = ['Men', 'Women', 'Kids', 'Accessories'];

export const INDIAN_STATES = [
    'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
    'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh',
    'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra',
    'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
    'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

export const INFO_LINKS = [
    { label: 'Help and FAQ', to: '/faq' },
    { label: 'Contact us', to: '/contact' },
    { label: 'About us', to: '/about' },
];

export const POLICY_LINKS = [
    { label: 'Shipping', to: '/shipping-policy' },
    { label: 'Returns and refunds', to: '/return-policy' },
    { label: 'Cancellation', to: '/cancellation-policy' },
    { label: 'Privacy', to: '/privacy-policy' },
    { label: 'Terms', to: '/terms' },
    { label: 'Cookies', to: '/cookie-policy' },
];

export const ORDER_STATUS = {
    ORDER_PLACED: 'Order placed',
    PACKING: 'Packing',
    SHIPPED: 'Shipped',
    OUT_FOR_DELIVERY: 'Out for delivery',
    DELIVERED: 'Delivered',
    CANCELLED: 'Cancelled',
};
