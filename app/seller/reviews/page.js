
"use client";

import { useMemo, useState } from "react";
import {
  Star,
  Search,
  MessageSquare,
  ThumbsUp,
  Trash2,
  Send,
  X,
  MessageCircle,
  Award,
  Package,
  Filter,
} from "lucide-react";

const initialReviews = [
  {
    id: 1,
    customer: "Aarav Sharma",
    initials: "AS",
    product: "Oversized Essential T-Shirt",
    rating: 5,
    date: "26 Dec 2026",
    review: "Amazing quality and perfect fitting. The fabric feels premium and the delivery was also quick. Definitely ordering again!",
    helpful: 12,
    reply: "Thank you so much for your feedback! We're glad you loved the product.",
    featured: true,
  },
  {
    id: 2,
    customer: "Priya Verma",
    initials: "PV",
    product: "Premium Cotton Hoodie",
    rating: 4,
    date: "25 Dec 2026",
    review: "Really comfortable hoodie with good fabric quality. The only issue was the delivery took a little longer than expected.",
    helpful: 8,
    reply: "",
    featured: false,
  },
  {
    id: 3,
    customer: "Rahul Gupta",
    initials: "RG",
    product: "Classic Relaxed Fit Shirt",
    rating: 5,
    date: "24 Dec 2026",
    review: "Great product! The design is minimal and stylish. Loved the overall experience.",
    helpful: 6,
    reply: "",
    featured: false,
  },
  {
    id: 4,
    customer: "Ananya Singh",
    initials: "AS",
    product: "Minimal Graphic Tee",
    rating: 3,
    date: "23 Dec 2026",
    review: "The design is good, but the size was slightly different from what I expected.",
    helpful: 3,
    reply: "",
    featured: false,
  },
  {
    id: 5,
    customer: "Sneha Patel",
    initials: "SP",
    product: "Oversized Essential T-Shirt",
    rating: 5,
    date: "22 Dec 2026",
    review: "Loved the material and packaging. Excellent quality for the price.",
    helpful: 10,
    reply: "Thank you for shopping with us!",
    featured: true,
  },
  {
    id: 6,
    customer: "Rohan Mehta",
    initials: "RM",
    product: "Premium Cotton Hoodie",
    rating: 2,
    date: "21 Dec 2026",
    review: "The product was okay, but I expected better stitching and finishing.",
    helpful: 2,
    reply: "",
    featured: false,
  },
];

function RatingStars({ rating, size = 16 }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= rating
              ? "fill-amber-400 text-amber-400"
              : "text-gray-200"
          }
        />
      ))}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color, description }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500">{title}</p>
        <div className={`rounded-lg p-2.5 ${color}`}>
          <Icon size={19} />
        </div>
      </div>
      <h3 className="mt-4 text-2xl font-bold text-gray-900">{value}</h3>
      <p className="mt-1 text-xs text-gray-400">{description}</p>
    </div>
  );
}

export default function SellerReviewsPage() {
  const [reviews, setReviews] = useState(initialReviews);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [message, setMessage] = useState("");

  const totalReviews = reviews.length;

  const averageRating =
    totalReviews > 0
      ? (
          reviews.reduce((sum, review) => sum + review.rating, 0) /
          totalReviews
        ).toFixed(1)
      : "0.0";

  const positiveReviews = reviews.filter(
    (review) => review.rating >= 4
  ).length;

  const repliedReviews = reviews.filter(
    (review) => review.reply
  ).length;

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const matchesSearch =
        review.customer.toLowerCase().includes(search.toLowerCase()) ||
        review.product.toLowerCase().includes(search.toLowerCase()) ||
        review.review.toLowerCase().includes(search.toLowerCase());

      const matchesRating =
        ratingFilter === "All" ||
        review.rating === Number(ratingFilter);

      return matchesSearch && matchesRating;
    });
  }, [reviews, search, ratingFilter]);

  const getRatingCount = (rating) =>
    reviews.filter((review) => review.rating === rating).length;

  const handleReply = (id) => {
    if (!replyText.trim()) return;

    setReviews((prev) =>
      prev.map((review) =>
        review.id === id
          ? { ...review, reply: replyText.trim() }
          : review
      )
    );

    setReplyingTo(null);
    setReplyText("");
    setMessage("Your demo reply has been saved.");
    setTimeout(() => setMessage(""), 2500);
  };

  const toggleFeatured = (id) => {
    setReviews((prev) =>
      prev.map((review) =>
        review.id === id
          ? { ...review, featured: !review.featured }
          : review
      )
    );
  };

  const deleteReview = (id) => {
    if (!window.confirm("Are you sure you want to delete this review?")) {
      return;
    }

    setReviews((prev) => prev.filter((review) => review.id !== id));
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Reviews & Ratings
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Monitor customer feedback and manage product reviews.
        </p>
      </div>

      {/* Demo Notice */}
      <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Demo data: Reviews and replies are stored in frontend state only.
        Real customer reviews will come from the backend API.
      </div>

      {message && (
        <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {message}
          <button onClick={() => setMessage("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Average Rating"
          value={`${averageRating} / 5`}
          icon={Star}
          color="bg-amber-50 text-amber-600"
          description="Based on displayed reviews"
        />

        <StatCard
          title="Total Reviews"
          value={totalReviews}
          icon={MessageSquare}
          color="bg-blue-50 text-blue-600"
          description="Customer feedback received"
        />

        <StatCard
          title="Positive Reviews"
          value={positiveReviews}
          icon={ThumbsUp}
          color="bg-green-50 text-green-600"
          description="Reviews with 4 or 5 stars"
        />

        <StatCard
          title="Replied Reviews"
          value={repliedReviews}
          icon={MessageCircle}
          color="bg-red-50 text-red-600"
          description="Reviews with seller replies"
        />
      </div>

      {/* Rating Overview */}
      <div className="grid grid-cols-1 gap-6 rounded-xl border border-gray-100 bg-white p-5 shadow-sm lg:grid-cols-3">
        <div className="flex flex-col items-center justify-center border-b border-gray-100 pb-5 lg:border-b-0 lg:border-r lg:pb-0">
          <h2 className="text-sm font-semibold text-gray-500">
            Overall Rating
          </h2>

          <p className="mt-3 text-5xl font-bold text-gray-900">
            {averageRating}
          </p>

          <div className="mt-3">
            <RatingStars rating={Math.round(Number(averageRating))} size={21} />
          </div>

          <p className="mt-2 text-xs text-gray-400">
            Based on {totalReviews} reviews
          </p>
        </div>

        <div className="space-y-3 lg:col-span-2">
          <h2 className="mb-4 font-semibold text-gray-900">
            Rating Breakdown
          </h2>

          {[5, 4, 3, 2, 1].map((rating) => {
            const count = getRatingCount(rating);
            const percentage =
              totalReviews > 0 ? (count / totalReviews) * 100 : 0;

            return (
              <div
                key={rating}
                className="flex items-center gap-3"
              >
                <span className="w-10 text-sm font-medium text-gray-600">
                  {rating} star
                </span>

                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-gray-100">
                  <div
                    style={{ width: `${percentage}%` }}
                    className="h-full rounded-full bg-amber-400 transition-all"
                  />
                </div>

                <span className="w-8 text-right text-xs text-gray-500">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Review List */}
      <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
        <div className="border-b border-gray-100 p-5">
          <h2 className="font-semibold text-gray-900">
            Customer Reviews
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Read feedback and respond to your customers.
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer, product or review..."
                className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-red-400"
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(e.target.value)}
                className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-red-400 sm:w-44"
              >
                <option value="All">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>
            </div>
          </div>
        </div>

        {/* Reviews */}
        <div className="divide-y divide-gray-100">
          {filteredReviews.map((review) => (
            <div key={review.id} className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 font-semibold text-red-600">
                    {review.initials}
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {review.customer}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <RatingStars rating={review.rating} />

                      <span className="text-xs text-gray-400">
                        {review.date}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                      <Package size={13} />
                      {review.product}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  {review.featured && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
                      <Award size={13} />
                      Featured
                    </span>
                  )}

                  <button
                    onClick={() => toggleFeatured(review.id)}
                    className="text-xs font-semibold text-gray-500 hover:text-red-600"
                  >
                    {review.featured ? "Unfeature" : "Feature"}
                  </button>

                  <button
                    onClick={() => deleteReview(review.id)}
                    aria-label="Delete review"
                    className="text-gray-400 hover:text-red-600"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-gray-600">
                {review.review}
              </p>

              <div className="mt-3 flex items-center gap-1.5 text-xs text-gray-400">
                <ThumbsUp size={14} />
                {review.helpful} people found this helpful
              </div>

              {/* Existing Reply */}
              {review.reply && (
                <div className="mt-4 rounded-lg border border-red-100 bg-red-50/50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-red-600">
                    Seller Response
                  </p>

                  <p className="mt-2 text-sm leading-6 text-gray-700">
                    {review.reply}
                  </p>

                  <button
                    onClick={() => {
                      setReplyingTo(review.id);
                      setReplyText(review.reply);
                    }}
                    className="mt-2 text-xs font-semibold text-red-600 hover:text-red-700"
                  >
                    Edit Reply
                  </button>
                </div>
              )}

              {/* Reply Form */}
              {replyingTo === review.id ? (
                <div className="mt-4">
                  <textarea
                    rows={3}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Write your response to this review..."
                    className="w-full resize-none rounded-lg border border-gray-200 p-3 text-sm outline-none focus:border-red-400"
                  />

                  <div className="mt-2 flex justify-end gap-2">
                    <button
                      onClick={() => {
                        setReplyingTo(null);
                        setReplyText("");
                      }}
                      className="rounded-lg border border-gray-200 px-4 py-2 text-xs font-semibold text-gray-600 hover:bg-gray-50"
                    >
                      Cancel
                    </button>

                    <button
                      onClick={() => handleReply(review.id)}
                      disabled={!replyText.trim()}
                      className="inline-flex items-center gap-2 rounded-lg bg-red-500 px-4 py-2 text-xs font-semibold text-white hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Send size={13} />
                      Save Reply
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setReplyingTo(review.id);
                    setReplyText("");
                  }}
                  className="mt-4 inline-flex items-center gap-2 text-xs font-semibold text-red-600 hover:text-red-700"
                >
                  <MessageSquare size={14} />
                  {review.reply ? "Edit Response" : "Reply to Review"}
                </button>
              )}
            </div>
          ))}

          {filteredReviews.length === 0 && (
            <div className="py-14 text-center">
              <MessageSquare
                size={35}
                className="mx-auto text-gray-300"
              />
              <h3 className="mt-3 font-semibold text-gray-800">
                No reviews found
              </h3>
              <p className="mt-1 text-sm text-gray-400">
                Try changing your search or rating filter.
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-gray-100 px-5 py-4 text-sm text-gray-500">
          Showing {filteredReviews.length} of {reviews.length} reviews
        </div>
      </div>
    </div>
  );
}
