export const formatPrice = (amount) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
    }).format(amount);
};

export const MOCK_LISTINGS = [
    {
        id : '1',
        title : "Cliff Side Infinity Pool Villa",
        location : "North Goa, India",
        category : "Amazing Pools",
        distance : "150 Meters to Beach",
        dates : "15-20 Nov",
        price : 12500,
        rating : 4.94,
        isGuestFaviourite : true,
        image : "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=800&q=80",
    },
        
    {
        id : '2',
        title : "Cedar Glass A-Frame Cabin",
        location : "Manali, Himachal Pradesh",
        category : "Cabins",
        distance : "Mountain & Valley views",
        dates : "22-27 Nov",
        price : 6800,
        rating : 4.89,
        isGuestFaviourite : true,
        image : "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=800&q=80",
    },

    {
        id : '3',
        title : "Heritage Havelli Suite with Lake View",
        location : "Udaipur, Rajasthan",
        category : "Historical",
        distance : "Overlooking Lake Pichola",
        dates : "1-6 Dec",
        price : 9200,
        rating : 4.97,
        isGuestFaviourite : true,
        image : "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80",
    },

    {
        id : '4',
        title : "Private Beachfront Eco Cottage",
        location : "Varkala, Kerela",
        category : "Beachfront",
        distance : "Direct cliff beach access",
        dates : "18-23 Nov",
        price : 5400,
        rating : 4.82,
        isGuestFaviourite : false,
        image : "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=800&q=80",
    },

    {
        id : '5',
        title : "Misty Tea Estate Glass Bunglow",
        location : "Munnar, Kerela",
        category : "Mountains",
        distance : "Surrounded by Tea Gardens",
        dates : "10-15 Nov",
        price : 7500,
        rating : 4.95,
        isGuestFaviourite : true,
        image : "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80",
    },

    {
        id : '6',
        title : "Himalayan Pine Treehouse",
        location : "Jibhi, Himachal Pradesh",
        category : "Cabins",
        distance : "Forest Trail Access",
        dates : "25-30 Nov",
        price : 4900,
        rating : 4.88,
        isGuestFaviourite : false,
        image : "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=800&q=80",
    },

    {
        id : '8',
        title : "Minimalist Courtyard Pool Villa",
        location : "Alibaug, Maharashtra",
        category : "Amazing Pools",
        distance : "10 Min from Mandwa Jetty",
        dates : "12-17 Dec",
        price : 14500,
        rating : 4.92,
        isGuestFaviourite : true,
        image : "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=800&q=80",
    },
];