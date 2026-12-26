export const COUPONS = [
  {
    code: "STYLE50",
    title: "FLAT 50% OFF",
    subtitle: "On selected women's styles",
    type: "percent",
    value: 50,
    categories: ["Women"],
  },
  {
    code: "EXTRA20",
    title: "EXTRA 20% OFF",
    subtitle: "On your next purchase",
    type: "percent",
    value: 20,
    categories: ["Men", "Women", "Kids", "Footwear", "Accessories"],
  },
  {
    code: "SAVE300",
    title: "FLAT ₹300 OFF",
    subtitle: "On orders above ₹1999",
    type: "flat",
    value: 300,
    minOrder: 1999,
    categories: ["Men", "Women", "Kids", "Footwear", "Accessories"],
  },
  {
    code: "FASHION40",
    title: "UP TO 40% OFF",
    subtitle: "On selected men's collections",
    type: "percent",
    value: 40,
    categories: ["Men"],
  },
  {
    code: "BUY2GET1",
    title: "BUY 2 GET 1",
    subtitle: "On selected fashion items",
    type: "buy2get1",
    value: 0,
    categories: ["Men", "Women", "Kids"],
  },
  {
    code: "SAVE500",
    title: "FLAT ₹500 OFF",
    subtitle: "On orders above ₹2999",
    type: "flat",
    value: 500,
    minOrder: 2999,
    categories: ["Men", "Women", "Kids", "Footwear", "Accessories"],
  },
];

export const getCoupon = (code) => {
  return COUPONS.find(
    (coupon) => coupon.code === String(code).toUpperCase()
  );
};

export const getEligibleProducts = (products, coupon) => {
  if (!coupon) return [];

  return products.filter((product) =>
    coupon.categories.includes(product.cat)
  );
};

export const calculateCouponDiscount = (coupon, items) => {
  if (!coupon || !items.length) return 0;

  const eligibleItems = items.filter(({ p }) =>
    coupon.categories.includes(p.cat)
  );

  const eligibleTotal = eligibleItems.reduce(
    (sum, { p, n }) => sum + Number(p.price) * n,
    0
  );

  if (coupon.type === "percent") {
    return Math.round((eligibleTotal * coupon.value) / 100);
  }

  if (coupon.type === "flat") {
    const cartTotal = items.reduce(
      (sum, { p, n }) => sum + Number(p.price) * n,
      0
    );

    if (cartTotal < coupon.minOrder) return 0;

    return Math.min(coupon.value, eligibleTotal);
  }

  if (coupon.type === "buy2get1") {
    const eligiblePrices = [];

    eligibleItems.forEach(({ p, n }) => {
      for (let i = 0; i < n; i++) {
        eligiblePrices.push(Number(p.price));
      }
    });

    eligiblePrices.sort((a, b) => a - b);

    const freeItems = Math.floor(eligiblePrices.length / 3);

    return eligiblePrices
      .slice(0, freeItems)
      .reduce((sum, price) => sum + price, 0);
  }

  return 0;
};