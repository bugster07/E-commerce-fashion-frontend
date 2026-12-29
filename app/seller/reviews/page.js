"use client";

import { useEffect, useState } from "react";
import { apiRequest } from "../../../lib/api";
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
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(null);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [ratingFilter, setRatingFilter] = useState("All");
  const [page, setPage] = useState(1);
  const [count, setCount] = useState(0);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim());
      setPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ page: String(page), page_size: "20" });
    if (query) params.set("search", query);
    if (ratingFilter !== "All") params.set("rating", ratingFilter);
    setLoading(true);
    apiRequest(`vendor/reviews/?${params}`)
      .then((data) => {
        if (!active) return;
        setReviews(data.results);
        setCount(data.count);
      })
      .catch((err) => {
        if (!active) return;
        setReviews([]);
        setCount(0);
        setMessage(err.message);
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [page, query, ratingFilter, reloadKey]);

  useEffect(() => {
    apiRequest("vendor/reviews/summary/")
      .then(setSummary)
      .catch(() => setSummary(null));
  }, [reloadKey]);

  const totalReviews = summary?.total_reviews ?? 0;
  const averageRating = Number(summary?.average_rating || 0).toFixed(1);
  const getRatingCount = (rating) =>
    summary?.distribution.find((d) => d.rating === rating)?.count ?? 0;
  const positiveReviews = getRatingCount(4) + getRatingCount(5);
  const repliedReviews = summary?.replied ?? 0;
  const totalPages = Math.max(1, Math.ceil(count / 20));

  const handleReply = async (review) => {
    if (!replyText.trim()) return;
    setSaving(true);
    setMessage("");
    try {
      await apiRequest(`vendor/reviews/${review.id}/reply/`, {
        method: review.reply ? "PATCH" : "POST",
        body: { reply: replyText.trim() },
      });
      setReplyingTo(null);
      setReplyText("");
      setMessage("Reply saved.");
      setReloadKey((k) => k + 1);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setSaving(false);
    }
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

      {message && (
        <div className="flex items-center justify-between rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-700">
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
          description="Published reviews"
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
                maxLength={150}
                placeholder="Search product, SKU or review..."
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
                onChange={(e) => {
                  setRatingFilter(e.target.value);
                  setPage(1);
                }}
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
          {!loading && reviews.map((review) => (
            <div key={review.id} className="p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-50 font-semibold text-red-600">
                    {review.customer_alias.charAt(0)}
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-900">
                      {review.customer_alias}
                    </h3>

                    <div className="mt-1 flex flex-wrap items-center gap-2">
                      <RatingStars rating={review.rating} />

                      <span className="text-xs text-gray-400">
                        {new Date(review.created_at).toLocaleDateString("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" })}
                      </span>
                    </div>

                    <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-500">
                      <Package size={13} />
                      {review.product_name}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    disabled
                    title="Not supported by the seller API"
                    className="cursor-not-allowed text-xs font-semibold text-gray-300"
                  >
                    Feature
                  </button>
                  <button
                    disabled
                    title="Sellers cannot delete reviews"
                    aria-label="Delete review"
                    className="cursor-not-allowed text-gray-300"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <p className="mt-4 text-sm leading-6 text-gray-600">
                {review.title && <strong className="block text-gray-800">{review.title}</strong>}
                {review.content}
              </p>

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
                    disabled={!review.allowed_actions.includes("edit_reply")}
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
                      onClick={() => handleReply(review)}
                      disabled={saving || !replyText.trim()}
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
                    setReplyText(review.reply || "");
                  }}
                  disabled={!review.allowed_actions.includes(review.reply ? "edit_reply" : "reply")}
                  className="disabled:opacity-50 mt-4 inline-flex items-center gap-2 text-xs font-semibold text-red-600 hover:text-red-700"
                >
                  <MessageSquare size={14} />
                  {review.reply ? "Edit Response" : "Reply to Review"}
                </button>
              )}
            </div>
          ))}

          {loading && <p className="py-14 text-center text-sm text-gray-500">Loading reviews...</p>}

          {!loading && reviews.length === 0 && (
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
          Showing {reviews.length} of {count} reviews
          <span className="ml-4 inline-flex items-center gap-2">
            <button type="button" disabled={loading || page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-50">Previous</button>
            <span>{page} / {totalPages}</span>
            <button type="button" disabled={loading || page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-lg border border-gray-200 px-3 py-1.5 text-xs font-semibold disabled:opacity-50">Next</button>
          </span>
        </div>
      </div>
    </div>
  );
}