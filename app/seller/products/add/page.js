
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Upload,
  X,
  ImagePlus,
  Package,
  IndianRupee,
  Tag,
  Layers,
  Save,
  Eye,
  Plus,
  CheckCircle2,
  Loader2,
  AlertCircle,
} from "lucide-react";

import { apiRequest, apiUpload } from "../../../../lib/api";

export default function AddProductPage() {
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [loadingOptions, setLoadingOptions] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [productCreated, setProductCreated] = useState(false);

  const [images, setImages] = useState([]);
  const [sizes, setSizes] = useState(["S", "M", "L", "XL"]);
  const [colors, setColors] = useState(["Black", "White"]);

  const [newSize, setNewSize] = useState("");
  const [newColor, setNewColor] = useState("");

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  const [createdProductId, setCreatedProductId] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    brand: "",
    sku: "",
    price: "",
    salePrice: "",
    stock: "",
    status: "Draft",
    featured: false,
  });

  const inputClass =
    "mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-red-400 focus:ring-2 focus:ring-red-50";

  const labelClass = "text-xs font-bold text-gray-700";

  // ---------------------------------------
  // RESPONSE HELPERS
  // ---------------------------------------

  const getList = (response) => {
    if (Array.isArray(response)) return response;
    if (Array.isArray(response?.results)) return response.results;
    return [];
  };

  // ---------------------------------------
  // FETCH CATEGORIES AND BRANDS
  // ---------------------------------------

  useEffect(() => {
    let active = true;

    async function fetchOptions() {
      setLoadingOptions(true);
      setMessage("");

      try {
        const [categoryResult, brandResult] = await Promise.allSettled([
          apiRequest("catalog/categories/"),
          apiRequest("catalog/brands/"),
        ]);

        if (!active) return;

        if (categoryResult.status === "fulfilled") {
          setCategories(getList(categoryResult.value));
        } else {
          setCategories([]);
          setMessageType("error");
          setMessage(
            categoryResult.reason?.message ||
              "Unable to load product categories."
          );
        }

        if (brandResult.status === "fulfilled") {
          setBrands(getList(brandResult.value));
        } else {
          setBrands([]);
          console.error(
            "Brand loading failed:",
            brandResult.reason
          );
        }
      } catch (error) {
        if (active) {
          setMessageType("error");
          setMessage(
            error.message || "Unable to load product options."
          );
        }
      } finally {
        if (active) setLoadingOptions(false);
      }
    }

    fetchOptions();

    return () => {
      active = false;
    };
  }, []);

  // ---------------------------------------
  // FORM FIELD UPDATE
  // ---------------------------------------

  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // ---------------------------------------
  // IMAGE UPLOAD PREVIEW
  // ---------------------------------------

  const handleImages = (event) => {
    const files = Array.from(event.target.files || []);
    const remaining = Math.max(0, 5 - images.length);

    if (files.length > remaining) {
      setMessageType("error");
      setMessage("You can upload a maximum of 5 images.");
    }

    const selected = files.slice(0, remaining);

    const validFiles = selected.filter((file) => {
      const validType = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ].includes(file.type);

      if (!validType) {
        setMessageType("error");
        setMessage("Only JPG, PNG and WEBP images are allowed.");
      }

      if (file.size > 5 * 1024 * 1024) {
        setMessageType("error");
        setMessage("Each image must be smaller than 5 MB.");
        return false;
      }

      return validType;
    });

    const newImages = validFiles.map((file) => ({
      id: `${file.name}-${file.lastModified}-${Math.random()}`,
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((previous) => [...previous, ...newImages]);

    event.target.value = "";
  };

  const removeImage = (id) => {
    const image = images.find((item) => item.id === id);

    if (image) {
      URL.revokeObjectURL(image.preview);
    }

    setImages((previous) =>
      previous.filter((item) => item.id !== id)
    );
  };

  // ---------------------------------------
  // SIZE MANAGEMENT
  // ---------------------------------------

  const addSize = () => {
    const value = newSize.trim().toUpperCase();

    if (!value) return;

    if (sizes.includes(value)) {
      setMessageType("error");
      setMessage("This size has already been added.");
      return;
    }

    setSizes((previous) => [...previous, value]);
    setNewSize("");
    setMessage("");
  };

  const removeSize = (size) => {
    setSizes((previous) =>
      previous.filter((item) => item !== size)
    );
  };

  // ---------------------------------------
  // COLOR MANAGEMENT
  // ---------------------------------------

  const addColor = () => {
    const value = newColor.trim();

    if (!value) return;

    const exists = colors.some(
      (color) => color.toLowerCase() === value.toLowerCase()
    );

    if (exists) {
      setMessageType("error");
      setMessage("This color has already been added.");
      return;
    }

    setColors((previous) => [...previous, value]);
    setNewColor("");
    setMessage("");
  };

  const removeColor = (color) => {
    setColors((previous) =>
      previous.filter((item) => item !== color)
    );
  };

  // ---------------------------------------
  // VALIDATION
  // ---------------------------------------

  const validateForm = () => {
    if (!form.name.trim()) {
      return "Please enter product name.";
    }

    if (!form.category) {
      return "Please select a category.";
    }

    if (
      !categories.some(
        (item) => String(item.id) === String(form.category)
      )
    ) {
      return "Please select a valid category.";
    }

    const regularPrice = Number(form.price);
    const salePrice =
      form.salePrice === "" ? regularPrice : Number(form.salePrice);

    if (
      form.price === "" ||
      !Number.isFinite(regularPrice) ||
      regularPrice <= 0
    ) {
      return "Please enter a valid regular price.";
    }

    if (
      form.salePrice !== "" &&
      (!Number.isFinite(salePrice) || salePrice < 0)
    ) {
      return "Please enter a valid sale price.";
    }

    if (salePrice > regularPrice) {
      return "Sale price cannot be greater than regular price.";
    }

    if (
      form.stock !== "" &&
      (!Number.isFinite(Number(form.stock)) ||
        Number(form.stock) < 0)
    ) {
      return "Stock cannot be negative.";
    }

    if (
      form.brand &&
      !brands.some(
        (item) => String(item.id) === String(form.brand)
      )
    ) {
      return "Please select a valid brand.";
    }

    return null;
  };

  // ---------------------------------------
  // UPLOAD PRODUCT IMAGES
  // ---------------------------------------

  const uploadProductImages = async (productId) => {
    const failedImages = [];

    for (let index = 0; index < images.length; index++) {
      const imageData = new FormData();

      imageData.append("image", images[index].file);
      imageData.append("alt_text", form.name.trim());
      imageData.append(
        "is_primary",
        index === 0 ? "true" : "false"
      );
      imageData.append("display_order", String(index));

      try {
        await apiUpload(
          `catalog/products/${productId}/images/`,
          imageData,
          "POST"
        );
      } catch (error) {
        console.error(
          `Image ${index + 1} upload failed:`,
          error
        );
        failedImages.push(index + 1);
      }
    }

    return failedImages;
  };

  // ---------------------------------------
  // CREATE PRODUCT
  // ---------------------------------------

  const handleSubmit = async (event, requestedStatus) => {
    event.preventDefault();

    if (submitting || productCreated) return;

    setMessage("");

    if (loadingOptions) {
      setMessageType("error");
      setMessage("Please wait while categories are loading.");
      return;
    }

    if (categories.length === 0) {
      setMessageType("error");
      setMessage(
        "No categories are available. Product creation requires a category."
      );
      return;
    }

    const validationError = validateForm();

    if (validationError) {
      setMessageType("error");
      setMessage(validationError);
      return;
    }

    try {
      setSubmitting(true);

      // STEP 1: CREATE PRODUCT

      const productPayload = {
        name: form.name.trim(),
        description: form.description.trim(),
        category: form.category,
        brand: form.brand || null,
        sku: form.sku.trim(),
        is_active: requestedStatus === "Active",
        is_featured: form.featured,

        pricing: {
          currency: "INR",
          mrp: Number(form.price),
          selling_price: Number(
            form.salePrice === "" ? form.price : form.salePrice
          ),
          is_active: true,
        },
      };

      const product = await apiRequest(
        "catalog/products/",
        {
          method: "POST",
          authenticated: true,
          body: productPayload,
        }
      );

      if (!product?.id) {
        throw new Error(
          "Product was submitted, but the response did not contain a product ID. Please check the product listing before trying again."
        );
      }

      setCreatedProductId(product.id);
      setProductCreated(true);

      // STEP 2: UPLOAD IMAGES

      const failedImages = await uploadProductImages(product.id);

      // STEP 3: SUCCESS MESSAGE

      if (failedImages.length > 0) {
        setMessageType("error");
        setMessage(
          `Product created successfully (ID: ${product.id}), but image upload failed for image(s): ${failedImages.join(
            ", "
          )}. You can upload them later from the product details page.`
        );
      } else {
        setMessageType("success");
        setMessage(
          requestedStatus === "Active"
            ? "Product published successfully!"
            : "Product saved as draft successfully!"
        );
      }

      // Release local image previews
      images.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });

      setImages([]);

      // Redirect only when all uploads are successful
      if (failedImages.length === 0) {
        window.location.assign("/seller/products");
      }
    } catch (error) {
      console.error("Product submission failed:", error);

      setMessageType("error");
      setMessage(
        error.message || "Unable to save product. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ---------------------------------------
  // UI
  // ---------------------------------------

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      {/* HEADER */}

      <div>
        <Link
          href="/seller/products"
          className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-gray-500 hover:text-red-600"
        >
          <ArrowLeft size={15} />
          Back to Products
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-gray-400">
              Seller / Products / Add
            </p>

            <h1 className="mt-2 text-2xl font-extrabold text-gray-900">
              Add New Product
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              Create and publish a new product in your store.
            </p>
          </div>

          <span className="rounded-full bg-orange-50 px-4 py-2 text-[10px] font-bold text-orange-600">
            {form.status} Product
          </span>
        </div>
      </div>

      <form
        onSubmit={(event) => handleSubmit(event, form.status)}
        className="space-y-6"
      >
        {/* BASIC INFORMATION */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <Package size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Basic Information
              </h2>

              <p className="text-xs text-gray-400">
                Add your product name and description.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            <div>
              <label className={labelClass}>
                Product Name *
              </label>

              <input
                value={form.name}
                onChange={(event) =>
                  updateField("name", event.target.value)
                }
                placeholder="e.g. Oversized Cotton T-Shirt"
                className={inputClass}
                required
                maxLength={255}
              />
            </div>

            <div>
              <label className={labelClass}>
                Product Description
              </label>

              <textarea
                rows={5}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Describe your product, its material, features and fit..."
                className={inputClass}
              />

              <p className="mt-1 text-right text-[10px] text-gray-400">
                {form.description.length} characters
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* CATEGORY */}

              <div>
                <label className={labelClass}>
                  Category *
                </label>

                <select
                  value={form.category}
                  onChange={(event) =>
                    updateField("category", event.target.value)
                  }
                  className={inputClass}
                  required
                  disabled={loadingOptions || categories.length === 0}
                >
                  <option value="">
                    {loadingOptions
                      ? "Loading categories..."
                      : categories.length === 0
                        ? "No categories available"
                        : "Select Category"}
                  </option>

                  {categories.map((category) => (
                    <option
                      key={category.id}
                      value={String(category.id)}
                    >
                      {category.name}
                    </option>
                  ))}
                </select>

                {!loadingOptions && categories.length === 0 && (
                  <p className="mt-2 text-[11px] text-red-500">
                    No categories found. Product creation requires a
                    category to be configured.
                  </p>
                )}
              </div>

              {/* BRAND */}

              <div>
                <label className={labelClass}>
                  Brand
                </label>

                <select
                  value={form.brand}
                  onChange={(event) =>
                    updateField("brand", event.target.value)
                  }
                  className={inputClass}
                  disabled={loadingOptions}
                >
                  <option value="">
                    Select Brand (Optional)
                  </option>

                  {brands.map((brand) => (
                    <option
                      key={brand.id}
                      value={String(brand.id)}
                    >
                      {brand.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </section>

        {/* PRODUCT IMAGES */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <ImagePlus size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Product Images
              </h2>

              <p className="text-xs text-gray-400">
                Upload up to 5 product images.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {images.map((image) => (
              <div
                key={image.id}
                className="group relative aspect-square overflow-hidden rounded-xl border border-gray-200"
              >
                <img
                  src={image.preview}
                  alt="Product preview"
                  className="h-full w-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => removeImage(image.id)}
                  className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-600 shadow hover:bg-red-50"
                  aria-label="Remove image"
                >
                  <X size={14} />
                </button>
              </div>
            ))}

            {images.length < 5 && (
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 bg-gray-50 transition hover:border-red-300 hover:bg-red-50/30">
                <Upload size={23} className="text-gray-400" />

                <span className="mt-2 text-xs font-bold text-gray-600">
                  Upload Image
                </span>

                <span className="mt-1 text-[10px] text-gray-400">
                  JPG, PNG, WEBP
                </span>

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  onChange={handleImages}
                  className="hidden"
                  disabled={submitting || productCreated}
                />
              </label>
            )}
          </div>

          <p className="mt-3 text-[10px] text-gray-400">
            Maximum 5 images. Each image must be under 5 MB.
            Images are uploaded after the product is created.
          </p>
        </section>

        {/* PRICING */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <IndianRupee size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Pricing
              </h2>

              <p className="text-xs text-gray-400">
                Set product prices and discounts.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>
                Regular Price (₹) *
              </label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(event) =>
                  updateField("price", event.target.value)
                }
                placeholder="1499"
                className={inputClass}
                required
              />
            </div>

            <div>
              <label className={labelClass}>
                Sale Price (₹)
              </label>

              <input
                type="number"
                min="0"
                step="0.01"
                value={form.salePrice}
                onChange={(event) =>
                  updateField("salePrice", event.target.value)
                }
                placeholder="1299"
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* INVENTORY */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Layers size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Inventory
              </h2>

              <p className="text-xs text-gray-400">
                Manage stock and product identification.
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className={labelClass}>SKU</label>

              <input
                value={form.sku}
                onChange={(event) =>
                  updateField("sku", event.target.value)
                }
                placeholder="STY-TS-001"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Available Stock
              </label>

              <input
                type="number"
                min="0"
                step="1"
                value={form.stock}
                onChange={(event) =>
                  updateField("stock", event.target.value)
                }
                placeholder="100"
                className={inputClass}
              />
            </div>
          </div>

          <p className="mt-3 text-[10px] text-gray-400">
            SKU is saved with the product. Stock quantity is not
            submitted here because stock is managed through the
            separate Inventory API.
          </p>
        </section>

        {/* VARIANTS */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
              <Tag size={20} />
            </div>

            <div>
              <h2 className="text-base font-bold text-gray-900">
                Product Variants
              </h2>

              <p className="text-xs text-gray-400">
                Add available sizes and colors.
              </p>
            </div>
          </div>

          {/* SIZES */}

          <div className="mt-6">
            <label className={labelClass}>
              Available Sizes
            </label>

            <div className="mt-3 flex flex-wrap gap-2">
              {sizes.map((size) => (
                <span
                  key={size}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700"
                >
                  {size}

                  <button
                    type="button"
                    onClick={() => removeSize(size)}
                    className="text-gray-400 hover:text-red-600"
                    aria-label={`Remove size ${size}`}
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>

            <div className="mt-3 flex gap-2">
              <input
                value={newSize}
                onChange={(event) =>
                  setNewSize(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addSize();
                  }
                }}
                placeholder="Add size"
                className="max-w-xs rounded-xl border border-gray-200 px-4 py-2.5 text-xs outline-none focus:border-red-400"
              />

              <button
                type="button"
                onClick={addSize}
                className="rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-gray-700"
              >
                <Plus size={15} />
              </button>
            </div>
          </div>

          {/* COLORS */}

          <div className="mt-7">
            <label className={labelClass}>
              Available Colors
            </label>

            <div className="mt-3 flex flex-wrap gap-2">
              {colors.map((color) => (
                <span
                  key={color}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-700"
                >
                  {color}

                  <button
                    type="button"
                    onClick={() => removeColor(color)}
                    className="text-gray-400 hover:text-red-600"
                    aria-label={`Remove color ${color}`}
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>

            <div className="mt-3 flex gap-2">
              <input
                value={newColor}
                onChange={(event) =>
                  setNewColor(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addColor();
                  }
                }}
                placeholder="Add color"
                className="max-w-xs rounded-xl border border-gray-200 px-4 py-2.5 text-xs outline-none focus:border-red-400"
              />

              <button
                type="button"
                onClick={addColor}
                className="rounded-xl bg-gray-900 px-4 py-2.5 text-xs font-bold text-white hover:bg-gray-700"
              >
                <Plus size={15} />
              </button>
            </div>
          </div>

          <p className="mt-4 text-[10px] text-gray-400">
            Sizes and colors are currently collected in the form
            only. They are not saved until the Product Variants API
            is integrated.
          </p>
        </section>

        {/* PUBLISHING */}

        <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-7">
          <h2 className="text-base font-bold text-gray-900">
            Publishing
          </h2>

          <p className="mt-1 text-xs text-gray-400">
            Choose how your product should appear in your store.
          </p>

          <div className="mt-5">
            <label className={labelClass}>
              Product Status
            </label>

            <select
              value={form.status}
              onChange={(event) =>
                updateField("status", event.target.value)
              }
              className={inputClass}
            >
              <option value="Draft">Draft</option>
              <option value="Active">Active</option>
            </select>
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(event) =>
                updateField("featured", event.target.checked)
              }
              className="h-4 w-4 accent-red-600"
            />

            <span className="text-xs font-semibold text-gray-700">
              Mark as featured product
            </span>
          </label>
        </section>

        {/* FEEDBACK */}

        {message && (
          <div
            role="alert"
            className={`flex items-start gap-2 rounded-xl border p-4 text-xs ${
              messageType === "success"
                ? "border-green-100 bg-green-50 text-green-700"
                : "border-red-100 bg-red-50 text-red-700"
            }`}
          >
            {messageType === "success" ? (
              <CheckCircle2 size={17} className="shrink-0" />
            ) : (
              <AlertCircle size={17} className="shrink-0" />
            )}

            <div>
              <p>{message}</p>

              {createdProductId && (
                <p className="mt-1 font-semibold">
                  Product ID: {createdProductId}
                </p>
              )}
            </div>
          </div>
        )}

        {/* ACTIONS */}

        <div className="flex flex-wrap items-center justify-end gap-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <Link
            href="/seller/products"
            className="rounded-xl border border-gray-200 px-5 py-3 text-xs font-bold text-gray-600 hover:bg-gray-50"
          >
            {productCreated ? "Back to Products" : "Cancel"}
          </Link>

          {!productCreated && (
            <>
              <button
                type="button"
                disabled={
                  submitting ||
                  loadingOptions ||
                  categories.length === 0
                }
                onClick={(event) =>
                  handleSubmit(event, "Draft")
                }
                className="flex items-center gap-2 rounded-xl border border-gray-200 px-5 py-3 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Save size={15} />
                )}

                {submitting ? "Saving..." : "Save as Draft"}
              </button>

              <button
                type="submit"
                disabled={
                  submitting ||
                  loadingOptions ||
                  categories.length === 0
                }
                className="flex items-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-xs font-bold text-white shadow-sm hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Eye size={15} />
                )}

                {submitting ? "Publishing..." : "Publish Product"}
              </button>
            </>
          )}
        </div>
      </form>
    </div>
  );
}
