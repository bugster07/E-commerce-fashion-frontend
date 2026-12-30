"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "./api";

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.items)) return response.items;
  return [];
};

const getImage = (product) => {
  const image =
    product?.primary_image_url ||
    product?.image ||
    product?.thumbnail ||
    product?.images?.[0]?.image ||
    product?.images?.[0]?.url;

  return typeof image === "string" ? image : "";
};

const normalizeProduct = (product) => {
  const priceSummary = product.price_summary || {};

  return {
    id: product.id,
    name: product.name || product.title || "Product",
    brand:
      product.brand_name ||
      product.brand?.name ||
      product.brand ||
      "STYLA",
    cat:
      product.category_name ||
      product.category?.name ||
      product.category ||
      "Fashion",
    price: Number(
      priceSummary.min_price ??
      product.sale_price ??
      product.price ??
      0
    ),
    mrp: Number(
      priceSummary.max_mrp ??
      product.mrp ??
      product.compare_at_price ??
      0
    ),
    image: getImage(product),
    rating: product.rating ?? product.average_rating ?? null,
    raw: product,
  };
};

async function fetchCatalog() {
  const all = [];
  let totalCount = Infinity;

  for (let page = 1; page <= 20; page += 1) {
    const data = await apiRequest(
      `catalog/marketplace/products/?currency=INR&page=${page}&page_size=50`,
      { authenticated: false }
    );

    const results = getList(data);
    all.push(...results);

    totalCount = Number(
      data?.total_count ??
      data?.count ??
      totalCount
    );

    if (!results.length || all.length >= totalCount) break;
  }

  return all.map(normalizeProduct);
}

export function useCatalog() {
  const [state, setState] = useState({ products: [], loading: true, error: "" });

  useEffect(() => {
    let active = true;

    fetchCatalog()
      .then((products) => {
        if (active) setState({ products, loading: false, error: "" });
      })
      .catch((err) => {
        if (active) setState({ products: [], loading: false, error: err.message });
      });

    return () => {
      active = false;
    };
  }, []);

  return state;
}
