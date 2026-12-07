
"use client";

import { useEffect, useState } from "react";

export default function ProductReviews({ product }) {
  const storageKey = `styla_reviews_${product.id}`;

  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [sort, setSort] = useState("newest");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "[]");
      setReviews(Array.isArray(saved) ? saved : []);
    } catch {
      setReviews([]);
    }

    setReady(true);
  }, [storageKey]);

  useEffect(() => {
    if (ready) {
      localStorage.setItem(storageKey, JSON.stringify(reviews));
    }
  }, [reviews, ready, storageKey]);

  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) /
      reviews.length
    : 0;

  const submitReview = (e) => {
    e.preventDefault();

    if (!title.trim() || !comment.trim()) return;

    const newReview = {
      id: Date.now(),
      rating,
      title: title.trim(),
      comment: comment.trim(),
      date: new Date().toISOString(),
    };

    setReviews((prev) => [newReview, ...prev]);
    setRating(5);
    setTitle("");
    setComment("");
  };

  const deleteReview = (id) => {
    setReviews((prev) => prev.filter((review) => review.id !== id));
  };

  const sortedReviews = [...reviews].sort((a, b) => {
    if (sort === "highest") return b.rating - a.rating;
    if (sort === "lowest") return a.rating - b.rating;

    return new Date(b.date) - new Date(a.date);
  });

  const ratingCount = (value) =>
    reviews.filter((review) => review.rating === value).length;

  const inputClass =
    "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-[#282C3F] placeholder:text-gray-400 outline-none transition focus:border-[#FF3F6C] dark:border-gray-700 dark:bg-[#1F2937] dark:text-white dark:placeholder:text-gray-400 dark:focus:border-[#FF3F6C]";

  return (
    <section className="mt-14 border-t border-gray-200 pt-10 dark:border-gray-800">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-[#282C3F] dark:text-white">
          Customer Reviews
        </h2>

        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Share your experience with this product.
        </p>
      </div>

      {/* Rating Summary */}
      <div className="grid gap-8 rounded-xl bg-[#F8F8F8] p-6 dark:border dark:border-gray-800 dark:bg-[#111827] md:grid-cols-2">
        <div className="flex flex-col items-center justify-center border-b border-gray-200 pb-6 dark:border-gray-800 md:border-b-0 md:border-r md:pb-0 md:pr-6">
          <h3 className="text-5xl font-bold text-[#282C3F] dark:text-white">
            {averageRating ? averageRating.toFixed(1) : "0.0"}
          </h3>

          <div className="my-2 flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <span
                key={star}
                className={`text-xl ${
                  star <= Math.round(averageRating)
                    ? "text-yellow-400"
                    : "text-gray-300 dark:text-gray-600"
                }`}
              >
                ★
              </span>
            ))}
          </div>

          <p className="text-sm text-gray-500 dark:text-gray-400">
            Based on {reviews.length}{" "}
            {reviews.length === 1 ? "review" : "reviews"}
          </p>
        </div>

        {/* Rating Breakdown */}
        <div className="flex flex-col justify-center gap-3">
          {[5, 4, 3, 2, 1].map((value) => {
            const count = ratingCount(value);
            const percentage = reviews.length
              ? (count / reviews.length) * 100
              : 0;

            return (
              <div key={value} className="flex items-center gap-3">
                <span className="w-8 text-sm font-medium text-gray-700 dark:text-gray-300">
                  {value} ★
                </span>

                <div className="h-2 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                  <div
                    className="h-full rounded-full bg-yellow-400 transition-all"
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                <span className="w-7 text-right text-xs text-gray-500 dark:text-gray-400">
                  {count}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Write Review */}
      <form
        onSubmit={submitReview}
        className="mt-10 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-[#111827]"
      >
        <h3 className="mb-6 text-lg font-bold text-[#282C3F] dark:text-white">
          Write a Review
        </h3>

        {/* Rating */}
        <div className="mb-6">
          <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
            Your Rating
          </label>

          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} out of 5`}
                className={`text-3xl transition ${
                  star <= rating
                    ? "text-yellow-400"
                    : "text-gray-300 dark:text-gray-600"
                }`}
              >
                ★
              </button>
            ))}
          </div>
        </div>

        {/* Review Title */}
        <div className="mb-5">
          <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
            Review Title
          </label>

          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Summarize your experience"
            required
            className={inputClass}
          />
        </div>

        {/* Review Comment */}
        <div className="mb-6">
          <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300">
            Your Review
          </label>

          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="What did you like or dislike about this product?"
            rows={5}
            required
            className={`${inputClass} resize-none`}
          />
        </div>

        <button
          type="submit"
          className="rounded-lg bg-[#FF3F6C] px-7 py-3 text-sm font-semibold text-white transition hover:bg-[#e8325d]"
        >
          Submit Review
        </button>
      </form>

      {/* Review List */}
      <div className="mt-10">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <h3 className="text-xl font-bold text-[#282C3F] dark:text-white">
            All Reviews ({reviews.length})
          </h3>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-[#282C3F] outline-none focus:border-[#FF3F6C] dark:border-gray-700 dark:bg-[#1F2937] dark:text-white"
          >
            <option value="newest">Newest First</option>
            <option value="highest">Highest Rating</option>
            <option value="lowest">Lowest Rating</option>
          </select>
        </div>

        {sortedReviews.length === 0 ? (
          <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 px-5 py-12 text-center dark:border-gray-700 dark:bg-[#111827]">
            <div className="mb-3 text-4xl">✍️</div>

            <h4 className="font-semibold text-[#282C3F] dark:text-white">
              No Reviews Yet
            </h4>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Be the first to share your experience with this product.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {sortedReviews.map((review) => (
              <div
                key={review.id}
                className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-[#111827]"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="mb-2 flex gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <span
                          key={star}
                          className={
                            star <= review.rating
                              ? "text-yellow-400"
                              : "text-gray-300 dark:text-gray-600"
                          }
                        >
                          ★
                        </span>
                      ))}
                    </div>

                    <h4 className="font-bold text-[#282C3F] dark:text-white">
                      {review.title}
                    </h4>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteReview(review.id)}
                    className="text-sm font-medium text-red-500 transition hover:text-red-600"
                  >
                    Delete
                  </button>
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-gray-600 dark:text-gray-300">
                  {review.comment}
                </p>

                <p className="mt-4 text-xs text-gray-400 dark:text-gray-500">
                  {new Date(review.date).toLocaleDateString("en-IN", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
