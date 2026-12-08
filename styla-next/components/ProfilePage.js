
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "./Navbar";
import Footer from "./Footer";

const PROFILE_KEY = "styla_profile";
const ADDRESS_KEY = "styla_addresses";

const emptyProfile = {
  name: "",
  email: "",
  phone: "",
};

const emptyAddress = {
  id: "",
  name: "",
  phone: "",
  pincode: "",
  city: "",
  state: "",
  house: "",
  area: "",
  isDefault: false,
};

export default function ProfilePage() {
  const router = useRouter();

  const [profile, setProfile] = useState(emptyProfile);
  const [addresses, setAddresses] = useState([]);
  const [wish, setWish] = useState([]);
  const [bagCount, setBagCount] = useState(0);
  const [isDark, setIsDark] = useState(false);
  const [ready, setReady] = useState(false);

  const [editingProfile, setEditingProfile] = useState(false);
  const [profileForm, setProfileForm] = useState(emptyProfile);

  const [showAddressForm, setShowAddressForm] = useState(false);
  const [addressForm, setAddressForm] = useState(emptyAddress);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const savedProfile = JSON.parse(
        localStorage.getItem(PROFILE_KEY) || "null"
      );
      const savedAddresses = JSON.parse(
        localStorage.getItem(ADDRESS_KEY) || "[]"
      );
      const savedWish = JSON.parse(
        localStorage.getItem("styla_wish") || "[]"
      );
      const savedBag = JSON.parse(
        localStorage.getItem("styla_bag") || "{}"
      );

      const currentProfile = savedProfile || emptyProfile;

      setProfile(currentProfile);
      setProfileForm(currentProfile);
      setAddresses(Array.isArray(savedAddresses) ? savedAddresses : []);
      setWish(Array.isArray(savedWish) ? savedWish : []);
      setBagCount(
        Object.values(savedBag).reduce(
          (sum, quantity) => sum + (Number(quantity) || 0),
          0
        )
      );
      setIsDark(localStorage.getItem("styla_dark") === "true");
    } catch {
      setProfile(emptyProfile);
      setProfileForm(emptyProfile);
      setAddresses([]);
      setWish([]);
    }

    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }, [profile, ready]);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(ADDRESS_KEY, JSON.stringify(addresses));
  }, [addresses, ready]);

  const toggleTheme = () => {
    setIsDark((previous) => {
      const next = !previous;
      localStorage.setItem("styla_dark", String(next));
      return next;
    });
  };

  const handleProfileChange = (event) => {
    const { name, value } = event.target;
    setProfileForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const saveProfile = (event) => {
    event.preventDefault();

    if (!profileForm.name.trim()) {
      setMessage("Please enter your name.");
      return;
    }

    if (
      profileForm.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profileForm.email)
    ) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (
      profileForm.phone &&
      !/^[6-9]\d{9}$/.test(profileForm.phone)
    ) {
      setMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    setProfile({
      name: profileForm.name.trim(),
      email: profileForm.email.trim(),
      phone: profileForm.phone.trim(),
    });

    setEditingProfile(false);
    setMessage("Profile details saved successfully.");
  };

  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setAddressForm((previous) => ({
      ...previous,
      [name]:
        name === "phone" || name === "pincode"
          ? value.replace(/\D/g, "").slice(0, name === "phone" ? 10 : 6)
          : value,
    }));
  };

  const openAddAddress = () => {
    setEditingAddressId(null);
    setAddressForm(emptyAddress);
    setShowAddressForm(true);
    setMessage("");
  };

  const openEditAddress = (address) => {
    setEditingAddressId(address.id);
    setAddressForm({ ...address });
    setShowAddressForm(true);
    setMessage("");
  };

  const saveAddress = (event) => {
    event.preventDefault();

    if (!/^[6-9]\d{9}$/.test(addressForm.phone)) {
      setMessage("Enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^\d{6}$/.test(addressForm.pincode)) {
      setMessage("Enter a valid 6-digit PIN code.");
      return;
    }

    const required = [
      addressForm.name,
      addressForm.city,
      addressForm.state,
      addressForm.house,
      addressForm.area,
    ];

    if (required.some((value) => !value.trim())) {
      setMessage("Please fill in all address fields.");
      return;
    }

    const newAddress = {
      ...addressForm,
      id: editingAddressId || `ADDR${Date.now()}`,
      isDefault: addressForm.isDefault || addresses.length === 0,
    };

    setAddresses((previous) => {
      let updated = editingAddressId
        ? previous.map((item) =>
            item.id === editingAddressId ? newAddress : item
          )
        : [...previous, newAddress];

      if (newAddress.isDefault) {
        updated = updated.map((item) => ({
          ...item,
          isDefault: item.id === newAddress.id,
        }));
      }

      return updated;
    });

    setShowAddressForm(false);
    setAddressForm(emptyAddress);
    setEditingAddressId(null);
    setMessage("Address saved successfully.");
  };

  const deleteAddress = (id) => {
    const remaining = addresses.filter((item) => item.id !== id);

    if (remaining.length && !remaining.some((item) => item.isDefault)) {
      remaining[0].isDefault = true;
    }

    setAddresses([...remaining]);
    setMessage("Address deleted.");
  };

  const makeDefault = (id) => {
    setAddresses((previous) =>
      previous.map((item) => ({
        ...item,
        isDefault: item.id === id,
      }))
    );
    setMessage("Default address updated.");
  };

  if (!ready) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        Loading your profile...
      </main>
    );
  }

  return (
    <div className={isDark ? "dark" : ""}>
      <div className="min-h-screen bg-[#F5F5F6] text-[#282C3F] dark:bg-[#151515] dark:text-white">
        <Navbar
          cat="All"
          setCat={() => router.push("/products")}
          q=""
          setQ={() => {}}
          wishCount={wish.length}
          bagCount={bagCount}
          onBagClick={() => router.push("/cart")}
          onThemeToggle={toggleTheme}
          isDark={isDark}
        />

        <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
          <div className="mb-8">
            <p className="text-xs font-bold tracking-[0.2em] text-[#FF3F6C] uppercase">
              Your account
            </p>
            <h1 className="text-2xl sm:text-3xl font-bold mt-2">
              My Profile
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Manage your personal information and delivery addresses.
            </p>
          </div>

          {message && (
            <div
              role="status"
              className="mb-5 rounded-lg bg-pink-50 dark:bg-pink-950/30 text-[#FF3F6C] px-4 py-3 text-sm"
            >
              {message}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-6">
            <aside className="bg-white dark:bg-[#222] rounded-xl p-6 shadow-sm h-fit">
              <div className="w-16 h-16 rounded-full bg-pink-100 text-[#FF3F6C] flex items-center justify-center text-2xl font-bold">
                {profile.name?.charAt(0)?.toUpperCase() || "S"}
              </div>

              <h2 className="font-bold text-lg mt-4">
                {profile.name || "Welcome to Styla"}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 break-all">
                {profile.email || "Add your email address"}
              </p>

              <div className="border-t border-gray-100 dark:border-gray-700 mt-6 pt-5 space-y-4">
                <Link
                  href="/orders"
                  className="flex items-center gap-3 text-sm hover:text-[#FF3F6C]"
                >
                  <span>📦</span> My Orders
                </Link>
                <Link
                  href="/wishlist"
                  className="flex items-center gap-3 text-sm hover:text-[#FF3F6C]"
                >
                  <span>♡</span> My Wishlist
                </Link>
                <Link
                  href="/cart"
                  className="flex items-center gap-3 text-sm hover:text-[#FF3F6C]"
                >
                  <span>🛍️</span> My Bag
                </Link>
              </div>
            </aside>

            <div className="space-y-6">
              <section className="bg-white dark:bg-[#222] rounded-xl p-5 sm:p-7 shadow-sm">
                <div className="flex items-center justify-between gap-3 mb-6">
                  <div>
                    <h2 className="font-bold text-lg">Personal Information</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      Your basic account details
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      setProfileForm(profile);
                      setEditingProfile((value) => !value);
                      setMessage("");
                    }}
                    className="text-sm font-bold text-[#FF3F6C]"
                  >
                    {editingProfile ? "CANCEL" : "EDIT"}
                  </button>
                </div>

                {editingProfile ? (
                  <form onSubmit={saveProfile} className="space-y-4">
                    <div>
                      <label className="profile-label">Full Name</label>
                      <input
                        name="name"
                        value={profileForm.name}
                        onChange={handleProfileChange}
                        required
                        className="profile-input"
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div>
                      <label className="profile-label">Email Address</label>
                      <input
                        name="email"
                        type="email"
                        value={profileForm.email}
                        onChange={handleProfileChange}
                        className="profile-input"
                        placeholder="Enter your email"
                      />
                    </div>

                    <div>
                      <label className="profile-label">Mobile Number</label>
                      <input
                        name="phone"
                        value={profileForm.phone}
                        onChange={handleProfileChange}
                        inputMode="numeric"
                        maxLength={10}
                        className="profile-input"
                        placeholder="10-digit mobile number"
                      />
                    </div>

                    <button
                      type="submit"
                      className="px-6 py-3 rounded-lg bg-[#FF3F6C] text-white text-sm font-bold hover:bg-[#e8325e]"
                    >
                      SAVE CHANGES
                    </button>
                  </form>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-6">
                    <div>
                      <p className="profile-label">Full Name</p>
                      <p className="text-sm font-semibold">
                        {profile.name || "Not added"}
                      </p>
                    </div>
                    <div>
                      <p className="profile-label">Email Address</p>
                      <p className="text-sm font-semibold break-all">
                        {profile.email || "Not added"}
                      </p>
                    </div>
                    <div>
                      <p className="profile-label">Mobile Number</p>
                      <p className="text-sm font-semibold">
                        {profile.phone || "Not added"}
                      </p>
                    </div>
                  </div>
                )}
              </section>

              <section className="bg-white dark:bg-[#222] rounded-xl p-5 sm:p-7 shadow-sm">
                <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
                  <div>
                    <h2 className="font-bold text-lg">Saved Addresses</h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                      {addresses.length} saved address(es)
                    </p>
                  </div>

                  <button
                    onClick={openAddAddress}
                    className="px-4 py-2.5 rounded-lg border border-[#FF3F6C] text-[#FF3F6C] text-xs font-bold"
                  >
                    + ADD NEW ADDRESS
                  </button>
                </div>

                {addresses.length === 0 && !showAddressForm ? (
                  <div className="text-center py-8 rounded-lg bg-[#F8F8F8] dark:bg-[#303030]">
                    <div className="text-4xl mb-3">📍</div>
                    <p className="font-semibold text-sm">No saved addresses</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Add an address for faster checkout.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {addresses.map((address) => (
                      <article
                        key={address.id}
                        className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                      >
                        <div className="flex flex-wrap justify-between gap-3">
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-sm">
                              {address.name}
                            </h3>
                            {address.isDefault && (
                              <span className="text-[10px] font-bold px-2 py-1 rounded bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300">
                                DEFAULT
                              </span>
                            )}
                          </div>

                          <div className="flex gap-3 text-xs font-bold">
                            <button
                              onClick={() => openEditAddress(address)}
                              className="text-[#FF3F6C]"
                            >
                              EDIT
                            </button>
                            <button
                              onClick={() => deleteAddress(address.id)}
                              className="text-red-500"
                            >
                              DELETE
                            </button>
                          </div>
                        </div>

                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 leading-6">
                          {address.house}, {address.area}, {address.city},{" "}
                          {address.state} - {address.pincode}
                        </p>
                        <p className="text-xs mt-2">
                          Mobile: {address.phone}
                        </p>

                        {!address.isDefault && (
                          <button
                            onClick={() => makeDefault(address.id)}
                            className="mt-3 text-xs font-bold text-[#FF3F6C]"
                          >
                            SET AS DEFAULT
                          </button>
                        )}
                      </article>
                    ))}
                  </div>
                )}

                {showAddressForm && (
                  <form
                    onSubmit={saveAddress}
                    className="mt-6 border-t border-gray-100 dark:border-gray-700 pt-6 space-y-4"
                  >
                    <h3 className="font-bold">
                      {editingAddressId ? "Edit Address" : "Add New Address"}
                    </h3>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="profile-label">Full Name</label>
                        <input
                          required
                          name="name"
                          value={addressForm.name}
                          onChange={handleAddressChange}
                          className="profile-input"
                          placeholder="Full name"
                        />
                      </div>

                      <div>
                        <label className="profile-label">Mobile Number</label>
                        <input
                          required
                          name="phone"
                          value={addressForm.phone}
                          onChange={handleAddressChange}
                          inputMode="numeric"
                          className="profile-input"
                          placeholder="10-digit mobile number"
                        />
                      </div>

                      <div>
                        <label className="profile-label">PIN Code</label>
                        <input
                          required
                          name="pincode"
                          value={addressForm.pincode}
                          onChange={handleAddressChange}
                          inputMode="numeric"
                          className="profile-input"
                          placeholder="6-digit PIN code"
                        />
                      </div>

                      <div>
                        <label className="profile-label">City</label>
                        <input
                          required
                          name="city"
                          value={addressForm.city}
                          onChange={handleAddressChange}
                          className="profile-input"
                          placeholder="City"
                        />
                      </div>

                      <div>
                        <label className="profile-label">State</label>
                        <input
                          required
                          name="state"
                          value={addressForm.state}
                          onChange={handleAddressChange}
                          className="profile-input"
                          placeholder="State"
                        />
                      </div>

                      <div>
                        <label className="profile-label">House / Flat</label>
                        <input
                          required
                          name="house"
                          value={addressForm.house}
                          onChange={handleAddressChange}
                          className="profile-input"
                          placeholder="House / Flat / Building"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="profile-label">
                        Area / Street / Landmark
                      </label>
                      <textarea
                        required
                        name="area"
                        value={addressForm.area}
                        onChange={handleAddressChange}
                        rows={3}
                        className="profile-input resize-none"
                        placeholder="Enter complete address"
                      />
                    </div>

                    <label className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={addressForm.isDefault}
                        onChange={(event) =>
                          setAddressForm((previous) => ({
                            ...previous,
                            isDefault: event.target.checked,
                          }))
                        }
                        className="accent-[#FF3F6C]"
                      />
                      Set as default address
                    </label>

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-lg bg-[#FF3F6C] text-white text-sm font-bold"
                      >
                        SAVE ADDRESS
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="px-6 py-3 rounded-lg border border-gray-200 dark:border-gray-600 text-sm font-semibold"
                      >
                        CANCEL
                      </button>
                    </div>
                  </form>
                )}
              </section>
            </div>
          </div>
        </main>

        <Footer />
      </div>

      <style jsx global>{`
        .profile-label {
          display: block;
          margin-bottom: 8px;
          font-size: 12px;
          font-weight: 600;
          color: #858585;
        }
        .profile-input {
          width: 100%;
          border: 1px solid #e5e7eb;
          border-radius: 8px;
          padding: 11px 12px;
          font-size: 13px;
          background: transparent;
          color: inherit;
          outline: none;
        }
        .profile-input:focus {
          border-color: #ff3f6c;
        }
        .dark .profile-input {
          border-color: #4b5563;
        }
      `}</style>
    </div>
  );
}
