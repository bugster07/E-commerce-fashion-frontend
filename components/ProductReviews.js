
"use client";

import { useEffect, useMemo, useState } from "react";

const getStorageKey = (productId) =>
  `styla_reviews_${productId}`;

const StarRating = ({
  rating = 0,
  size = "text-lg",
  interactive = false,
  onChange,
}) => {
  return (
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
};

export default function ProductReviews({ product }) {
  const [reviews, setReviews] = useState([]);

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");

  const [sort, setSort] = useState("newest");
  const [message, setMessage] = useState("");
  const [ready, setReady] = useState(false);

  // LOAD REVIEWS
  useEffect(() => {
    try {
      const savedReviews = JSON.parse(
        localStorage.getItem(getStorageKey(product.id)) || "[]"
      );

      setReviews(
        Array.isArray(savedReviews)
          ? savedReviews.filter(
              (review) =>
                review &&
                typeof review.id === "string" &&
                Number(review.rating) >= 1 &&
                Number(review.rating) <= 5
            )
          : []
      );
    } catch (error) {
      console.error("Unable to load reviews:", error);
      setReviews([]);
    }

    setReady(true);
  }, [product.id]);

  // SAVE REVIEWS
  useEffect(() => {
    if (!ready) return;

    try {
      localStorage.setItem(
        getStorageKey(product.id),
        JSON.stringify(reviews)
      );
    } catch (error) {
      console.error("Unable to save reviews:", error);
      setMessage("Unable to save your review in this browser.");
    }
  }, [reviews, ready, product.id]);

  // RATING SUMMARY
  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;

    const total = reviews.reduce(
      (sum, review) => sum + Number(review.rating),
      0
    );

    return total / reviews.length;
  }, [reviews]);

  const ratingCounts = useMemo(() => {
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: reviews.filter(
        (review) => Number(review.rating) === star
      ).length,
    }));
  }, [reviews]);

  // SORT REVIEWS
  const sortedReviews = useMemo(() => {
    const result = [...reviews];

    if (sort === "highest") {
      result.sort((a, b) => b.rating - a.rating);
    } else if (sort === "lowest") {
      result.sort((a, b) => a.rating - b.rating);
    } else {
      result.sort(
        (a, b) =>
          new Date(b.date).getTime() -
          new Date(a.date).getTime()
      );
    }

    return result;
  }, [reviews, sort]);

  // SUBMIT REVIEW
  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage("");

    const cleanTitle = title.trim();
    const cleanComment = comment.trim();

    if (rating < 1 || rating > 5) {
      setMessage("Please select a rating.");
      return;
    }

    if (cleanTitle.length < 3) {
      setMessage("Review title must contain at least 3 characters.");
      return;
    }

    if (cleanTitle.length > 80) {
      setMessage("Review title cannot exceed 80 characters.");
      return;
    }

    if (cleanComment.length < 10) {
      setMessage("Review must contain at least 10 characters.");
      return;
    }

    if (cleanComment.length > 1000) {
      setMessage("Review cannot exceed 1000 characters.");
      return;
    }

    const newReview = {
      id:
        typeof crypto !== "undefined" &&
        typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random()}`,
      rating,
      title: cleanTitle,
      comment: cleanComment,
      date: new Date().toISOString(),
    };

    setReviews((current) => [newReview, ...current]);

    setRating(5);
    setTitle("");
    setComment("");

    setMessage("Your review has been submitted successfully!");
  };

  return (
    // FIXED: Removed mt-16 and pt-10 from the outer section.
    <section className="mt-0 border-t border-gray-200 pt-4 dark:border-gray-700">

      {/* SECTION HEADER */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#282C3F] dark:text-white">
            Customer Reviews
          </h2>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Share your experience with this product.
          </p>
        </div>

        <span className="rounded-full bg-rose-50 px-4 py-2 text-sm font-semibold text-[#FF3F6C] dark:bg-rose-950">
          {reviews.length} {reviews.length === 1 ? "Review" : "Reviews"}
        </span>
      </div>

      {/* RATING SUMMARY */}
      <div className="grid grid-cols-1 gap-8 rounded-xl border border-gray-200 p-6 dark:border-gray-700 md:grid-cols-2">

        {/* AVERAGE */}
        <div className="flex flex-col items-center justify-center border-b border-gray-200 pb-6 dark:border-gray-700 md:border-b-0 md:border-r md:pb-0">
          <h3 className="text-5xl font-bold text-[#282C3F] dark:text-white">
            {reviews.length > 0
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
            {reviews.length > 0
              ? `Based on ${reviews.length} customer ${
                  reviews.length === 1 ? "review" : "reviews"
                }`
              : "No reviews yet"}
          </p>
        </div>

        {/* RATING BREAKDOWN */}
        <div className="space-y-3">
          {ratingCounts.map(({ star, count }) => {
            const percentage =
              reviews.length > 0
                ? (count / reviews.length) * 100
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
      <div className="mt-6 rounded-xl border border-gray-200 p-6 dark:border-gray-700">
        <h3 className="text-lg font-bold text-[#282C3F] dark:text-white">
          Write a Review
        </h3>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          How was your experience with {product.name}?
        </p>

        <form onSubmit={handleSubmit} className="mt-5">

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

          {/* MESSAGE */}
          {message && (
            <p
              role="status"
              className={`mb-4 text-sm font-medium ${
                message.includes("successfully")
                  ? "text-green-600"
                  : "text-rose-600"
              }`}
            >
              {message}
            </p>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            className="rounded-lg bg-[#FF3F6C] px-8 py-3 font-bold text-white transition hover:bg-rose-600"
          >
            SUBMIT REVIEW
          </button>
        </form>
      </div>

      {/* REVIEW LIST */}
      <div className="mt-6">

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-lg font-bold text-[#282C3F] dark:text-white">
            All Reviews ({reviews.length})
          </h3>

          {reviews.length > 1 && (
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              aria-label="Sort reviews"
              className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-[#282C3F] outline-none focus:border-[#FF3F6C] dark:border-gray-700 dark:bg-gray-800 dark:text-white"
            >
              <option value="newest">Newest First</option>
              <option value="highest">Highest Rating</option>
              <option value="lowest">Lowest Rating</option>
            </select>
          )}
        </div>

        {sortedReviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 px-5 py-12 text-center dark:border-gray-700">
            <div className="text-5xl">⭐</div>

            <h4 className="mt-4 font-bold text-[#282C3F] dark:text-white">
              No Reviews Yet
            </h4>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Be the first to share your experience!
            </p>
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
                    <StarRating
                      rating={Number(review.rating)}
                    />

                    <h4 className="mt-3 font-bold text-[#282C3F] dark:text-white">
                      {review.title}
                    </h4>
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
                    C
                  </span>

                  <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                    Customer
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      <p className="mt-6 text-xs leading-5 text-gray-400">
        Reviews are currently stored in this browser only. They are not
        synced across devices or verified as purchases.
      </p>
    </section>
  );
}
