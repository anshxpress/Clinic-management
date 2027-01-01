import React, { useEffect, useState } from "react";
import { useFetch } from "../utils/useFetch";
import { usePostPutDelete } from "../utils/usePostPutDelete";

interface Feedback {
  fId: number;
  rating: number;
  message: string;
}

const Rating: React.FC = () => {
    const [selectedStars, setSelectedStars] = useState(0);
    const [message, setMessage] = useState("");
    const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);

    // GET feedbacks
    const {
        data,
        loading,
        error,
    } = useFetch<Feedback[]>("/feedback/getfeedbacks");

    useEffect(() => {
        if (data) {
            setFeedbacks(data);
        }
    }, [data]);

    // POST feedback
    const { execute: createFeedback, loading: posting } =
        usePostPutDelete("post", "/feedback/createFeedback");

    const handleSubmit = async () => {
        if (!selectedStars || !message.trim()) return;

        const tempFeedback: Feedback = {
            fId: Date.now(),
            rating: selectedStars,
            message,
        };

        setFeedbacks((prev) => [tempFeedback, ...prev]);
        setSelectedStars(0);
        setMessage("");

        try {
            await createFeedback({
                rating: selectedStars,
                message,
            });
        } catch (err) {
            console.error(err);

            setFeedbacks((prev) => prev.filter((f) => f.fId !== tempFeedback.fId));

            alert("Failed to submit review");
        }
    };

    const total = feedbacks.length;

    const average =
        total === 0
        ? 0
        : (
            feedbacks.reduce(
                (sum, f) => sum + Number(f.rating),
                0
            ) / total
            ).toFixed(1);

    const distribution = [5, 4, 3, 2, 1].map((star) => ({
        star,
        count: feedbacks.filter(
            (f) => Number(f.rating) === star
        ).length
    }));

    const getBarColor = (star: number) => {
        switch (star) {
        case 5:
            return "bg-success";
        case 4:
            return "bg-info";
        case 3:
            return "bg-warning";
        case 2:
            return "bg-orange";
        case 1:
            return "bg-danger";
        default:
            return "bg-secondary";
        }
    };

    if (loading) return <p className="text-center">Loading ratings...</p>;
    if (error) return <p className="text-danger">Failed to load ratings</p>;

    return (
        <section className="rating pt_100 xs_pt_70 pb_100 xs_pb_70">
            <div className="container">
                <div className="rating-box">
                    <div className="row g-4">
                        {/* LEFT SIDE */}
                        <div className="col-md-6">
                            <h4>Rate this Doctor</h4>

                        <div className="d-flex align-items-center gap-3">
                            <h1>{average}</h1>
                            <div>
                            <div style={{ color: "#ffc107", fontSize: 20 }}>
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <span key={i}>
                                    {i <= Math.round(Number(average)) ? "★" : "☆"}
                                    </span>
                                ))}
                            </div>

                            <small className="text-muted">
                                {total} ratings & reviews
                            </small>
                            </div>
                        </div>

                        <div className="mt-4">
                            {distribution.map((item) => (
                            <div key={item.star} className="d-flex align-items-center mb-2">
                                <span style={{ width: 30 }}>{item.star}★</span>

                                <div className="progress flex-grow-1 mx-2" style={{ height: 8 }}>
                                <div
                                className={`progress-bar ${item.star !== 2 ? getBarColor(item.star) : ""}`}
                                style={{
                                    width: total > 0 ? `${(item.count / total) * 100}%` : "0%",
                                    backgroundColor: item.star === 2 ? "#fd7e14" : undefined,
                                }}
                                />

                                </div>

                                <span>{item.count}</span>
                            </div>
                            ))}
                        </div>
                    </div>

                    {/* RIGHT SIDE */}
                    <div className="col-md-6">
                        <div className="mb-3">
                            {[1, 2, 3, 4, 5].map((star) => (
                            <span
                                key={star}
                                onClick={() => setSelectedStars(star)}
                                style={{
                                cursor: "pointer",
                                fontSize: 55,
                                color: star <= selectedStars ? "#ffc107" : "#ccc",
                                }}
                            >
                                ★
                            </span>
                            ))}
                        </div>

                        <textarea
                            className="form-control mb-3"
                            rows={4}
                            placeholder="Write a review..."
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                        />

                        <button
                            className="btn btn-primary"
                            onClick={handleSubmit}
                            disabled={posting}
                        >
                            {posting ? "Submitting..." : "Submit Review"}
                        </button>
                    </div>
                </div>
                </div>
            </div>
        
        </section>
    );
};

export default Rating;