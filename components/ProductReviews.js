
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { apiRequest } from "../lib/api";

const StarRating = ({
  rating = 0,
  size = "text-lg",
  interactive = false,
  onChange,
}) => (
  <div className="flex items-center gap-1">
    {[1, 2, 3, 4, 5].map((star) => (
      <button
        key={star}
        type="button"
        disabled={!interactive}
        onClick={() => onChange?.(star)}
        aria-label={`${star} star${star > 1 ? "s" : ""}`}
        className={`${size} ${
          interactive
            ? "cursor-pointer hover:scale-110"
            : "cursor-default"
        } transition ${
          star <= rating
            ? "text-amber-400"
            : "text-gray-300 dark:text-gray-600"
        }`}
      >
        ★
      </button>
    ))}
  </div>
);

const normalizeReview = (review) => ({
  id: review.id,
  rating: Number(review.rating || 0),
  title: review.title || "",
  comment: review.content || review.comment || "",
  date: review.created_at || review.date || "",
  customer:
    review.customer?.name ||
    review.customer_name ||
    "Verified Customer",
});

const getList = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.items)) return response.items;
  return [];
};

export default function ProductReviews({ product }) {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [sort, setSort] = useState("-created_at");

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [orderItemId, setOrderItemId] = useState("");

  const [summary, setSummary] = useState(null);
  const [reviewFeatureUnavailable, setReviewFeatureUnavailable] =
    useState(false);

  const productId = product?.id;

  // ---------------------------------------------
  // FETCH PRODUCT REVIEWS
  // ---------------------------------------------

  const fetchReviews = useCallback(async () => {
    if (!productId) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setMessage("");
    setReviewFeatureUnavailable(false);

    try {
      const query = new URLSearchParams({
        currency: "INR",
        ordering: sort,
        page_size: "50",
      });

      const response = await apiRequest(
        `catalog/marketplace/products/${productId}/reviews/?${query.toString()}`,
        {
          method: "GET",
          authenticated: false,
        }
      );

      const items = getList(response);

      setReviews(items.map(normalizeReview));

      setSummary(
        response?.rating_summary ||
        response?.summary ||
        response?.rating ||
        null
      );
    } catch (error) {
      console.error("Product reviews fetch error:", error);

      setReviews([]);
      setSummary(null);

      if (error.status === 404 || error.status === 403) {
        setReviewFeatureUnavailable(true);
        setMessage(
          "Customer reviews are currently unavailable for this product."
        );
      } else {
        setMessage(
          error.message || "Unable to load product reviews."
        );
      }
    } finally {
      setLoading(false);
    }
  }, [productId, sort]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  // ---------------------------------------------
  // RATING SUMMARY
  // ---------------------------------------------

  const averageRating = useMemo(() => {
    if (summary?.average_rating != null) {
      return Number(summary.average_rating);
    }

    if (!reviews.length) return 0;

    return (
      reviews.reduce(
        (total, review) => total + review.rating,
        0
      ) / reviews.length
    );
  }, [reviews, summary]);

  const totalReviews = useMemo(
    () =>
      Number(
        summary?.total_reviews ??
        summary?.review_count ??
        reviews.length
      ),
    [summary, reviews]
  );

  const ratingCounts = useMemo(() => {
    const backendCounts =
      summary?.rating_distribution ||
      summary?.rating_counts;

    return [5, 4, 3, 2, 1].map((star) => {
      if (backendCounts) {
        return {
          star,
          count: Number(
            backendCounts[star] ??
            backendCounts[String(star)] ??
            0
          ),
        };
      }

      return {
        star,
        count: reviews.filter(
          (review) => review.rating === star
        ).length,
      };
    });
  }, [reviews, summary]);

  // ---------------------------------------------
  // SUBMIT REVIEW
  // ---------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!localStorage.getItem("styla_access_token")) {
      setMessage("Please login to submit a review.");
      return;
    }

    if (!orderItemId.trim()) {
      setMessage(
        "An eligible delivered order item ID is required to submit a review."
      );
      return;
    }

    if (rating < 1 || rating > 5) {
      setMessage("Please select a rating.");
      return;
    }

    const cleanTitle = title.trim();
    const cleanComment = comment.trim();

    if (cleanTitle.length < 3 || cleanTitle.length > 80) {
      setMessage(
        "Review title must contain between 3 and 80 characters."
      );
      return;
    }

    if (cleanComment.length < 10 || cleanComment.length > 1000) {
      setMessage(
        "Review must contain between 10 and 1000 characters."
      );
      return;
    }

    setSubmitting(true);

    try {
      await apiRequest("catalog/marketplace/reviews/", {
        method: "POST",
        authenticated: true,
        body: {
          order_item_id: orderItemId.trim(),
          rating,
          content: `${cleanTitle}\n\n${cleanComment}`,
        },
      });

      setTitle("");
      setComment("");
      setRating(5);
      setOrderItemId("");

      setMessage(
        "Review submitted successfully. It will appear after publication."
      );

      await fetchReviews();
    } catch (error) {
      console.error("Review submission error:", error);

      if (error.status === 404 || error.status === 403) {
        setReviewFeatureUnavailable(true);
      }

      setMessage(
        error.message || "Unable to submit your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ---------------------------------------------
  // UI
  // ---------------------------------------------

  return (
    <section className="mt-16 border-t border-gray-200 pt-10 dark:border-gray-700">

      {/* SECTION HEADER */}

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#282C3F] dark:text-white">
            Customer Reviews
          </h2>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Share your experience with {product?.name}.
          </p>
        </div>

        <span className="rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-[#FF3F6C] dark:bg-rose-950">
          {totalReviews}{" "}
          {totalReviews === 1 ? "Review" : "Reviews"}
        </span>
      </div>

      {/* RATING SUMMARY */}

      <div className="grid grid-cols-1 gap-8 rounded-xl border border-gray-200 p-6 dark:border-gray-700 md:grid-cols-2">

        <div className="flex flex-col items-center justify-center border-b border-gray-200 pb-6 dark:border-gray-700 md:border-b-0 md:border-r md:pb-0">
          <h3 className="text-5xl font-bold text-[#282C3F] dark:text-white">
            {loading
              ? "..."
              : totalReviews > 0
                ? averageRating.toFixed(1)
                : "—"}
          </h3>

          <div className="mt-3">
            <StarRating
              rating={Math.round(averageRating)}
              size="text-xl"
            />
          </div>

          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400">
            {loading
              ? "Loading ratings..."
              : totalReviews > 0
                ? `Based on ${totalReviews} customer reviews`
                : "No published reviews yet"}
          </p>
        </div>

        <div className="space-y-3">
          {ratingCounts.map(({ star, count }) => {
            const percentage =
              totalReviews > 0
                ? (count / totalReviews) * 100
                : 0;

            return (
              <div
                key={star}
                className="flex items-center gap-3"
              >
                <span className="w-10 text-sm font-medium text-[#282C3F] dark:text-white">
                  {star} ★
                </span>

                <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="w-8 text-right text-xs text-gray-500 dark:text-gray-400">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* WRITE REVIEW */}

      <div className="mt-10 rounded-xl border border-gray-200 p-6 dark:border-gray-700">
        <h3 className="text-lg font-bold text-[#282C3F] dark:text-white">
          Write a Review
        </h3>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Share your genuine purchase experience.
        </p>

        {reviewFeatureUnavailable ? (
          <p className="mt-5 rounded-lg bg-rose-50 p-4 text-sm text-rose-600 dark:bg-rose-950/30">
            Review submission and display are currently unavailable.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6">

            {/* ORDER ITEM ID */}

            <div className="mb-5">
              <label
                htmlFor="review-order-item"
                className="mb-2 block text-sm font-semibold text-[#282C3F] dark:text-white"
              >
                Eligible Order Item ID
              </label>

              <input
                id="review-order-item"
                type="text"
                value={orderItemId}
                onChange={(event) => {
                  setOrderItemId(event.target.value);
                  setMessage("");
                }}
                placeholder="Enter order item ID"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-[#282C3F] outline-none transition focus:border-[#FF3F6C] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />

              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                Only eligible delivered purchases can be reviewed.
              </p>
            </div>

            {/* STAR SELECTOR */}

            <div className="mb-6">
              <label className="mb-3 block text-sm font-semibold text-[#282C3F] dark:text-white">
                Your Rating
              </label>

              <StarRating
                rating={rating}
                size="text-3xl"
                interactive
                onChange={(value) => {
                  setRating(value);
                  setMessage("");
                }}
              />

              <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {rating === 5
                  ? "Excellent"
                  : rating === 4
                    ? "Very Good"
                    : rating === 3
                      ? "Good"
                      : rating === 2
                        ? "Fair"
                        : "Poor"}
              </p>
            </div>

            {/* TITLE */}

            <div className="mb-5">
              <label
                htmlFor="review-title"
                className="mb-2 block text-sm font-semibold text-[#282C3F] dark:text-white"
              >
                Review Title
              </label>

              <input
                id="review-title"
                type="text"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  setMessage("");
                }}
                maxLength={80}
                placeholder="Give your review a title"
                className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-[#282C3F] outline-none transition focus:border-[#FF3F6C] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>

            {/* COMMENT */}

            <div className="mb-5">
              <label
                htmlFor="review-comment"
                className="mb-2 block text-sm font-semibold text-[#282C3F] dark:text-white"
              >
                Your Review
              </label>

              <textarea
                id="review-comment"
                value={comment}
                onChange={(event) => {
                  setComment(event.target.value);
                  setMessage("");
                }}
                rows={5}
                maxLength={1000}
                placeholder="Tell other customers about your experience..."
                className="w-full resize-y rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-[#282C3F] outline-none transition focus:border-[#FF3F6C] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />

              <p className="mt-1 text-right text-xs text-gray-400">
                {comment.length}/1000
              </p>
            </div>

            {message && (
              <p
                role="status"
                className="mb-4 text-sm font-medium text-rose-600"
              >
                {message}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-[#FF3F6C] px-8 py-3 font-bold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "SUBMITTING..." : "SUBMIT REVIEW"}
            </button>
          </form>
        )}
      </div>

      {/* REVIEW LIST */}

      <div className="mt-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-[#282C3F] dark:text-white">
            All Reviews ({totalReviews})
          </h3>

          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort reviews"
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-[#282C3F] outline-none focus:border-[#FF3F6C] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
          >
            <option value="-created_at">Newest First</option>
            <option value="-rating">Highest Rating</option>
            <option value="rating">Lowest Rating</option>
          </select>
        </div>

        {loading ? (
          <div className="rounded-xl border border-gray-200 p-10 text-center dark:border-gray-700">
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Loading customer reviews...
            </p>
          </div>
        ) : sortedReviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 px-5 py-12 text-center dark:border-gray-700">
            <div className="text-5xl">⭐</div>

            <h4 className="mt-4 font-bold text-[#282C3F] dark:text-white">
              No Published Reviews Yet
            </h4>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Customer reviews will appear here once published.
            </p>

            {message && (
              <p className="mt-3 text-xs text-rose-500">
                {message}
              </p>
            )}

            <button
              type="button"
              onClick={fetchReviews}
              className="mt-4 text-sm font-semibold text-[#FF3F6C]"
            >
              Refresh Reviews
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            {sortedReviews.map((review) => (
              <article
                key={review.id}
                className="rounded-xl border border-gray-200 p-5 dark:border-gray-700"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <StarRating rating={review.rating} />

                    {review.title && (
                      <h4 className="mt-3 font-bold text-[#282C3F] dark:text-white">
                        {review.title}
                      </h4>
                    )}
                  </div>

                  <time className="text-xs text-gray-400">
                    {review.date
                      ? new Date(review.date).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          }
                        )
                      : ""}
                  </time>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-gray-600 dark:text-gray-300">
                  {review.comment}
                </p>

                <div className="mt-4 flex items-center gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-50 text-sm font-bold text-[#FF3F6C] dark:bg-rose-950">
                    {review.customer?.charAt(0)?.toUpperCase() || "C"}
                  </span>

                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                    {review.customer}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
