import React from "react";
import { Link, useParams } from "react-router-dom";
import NotFoundPage from "./NotFoundPage";
import { retreatCategories } from "./RetreatsPage";

export default function RetreatDetailPage() {
  const { categoryId, retreatId } = useParams();
  const category = retreatCategories.find((item) => item.id === categoryId);
  const retreat = category?.retreats.find((item) => item.id === retreatId);

  if (!category || !retreat) {
    return <NotFoundPage />;
  }

  return (
    <main
      style={{
        padding: "32px 14px",
        background: "#251529",
        minHeight: "100vh",
        color: "#fff",
        fontFamily: "'Montserrat', 'Inter', sans-serif",
      }}
    >
      <div style={{ maxWidth: 800, margin: "0 auto" }}>
        <Link to={`/retreats/category/${category.id}`} style={{ color: "#fff" }}>
          &larr; {category.name}
        </Link>
        <article
          style={{
            marginTop: 24,
            background: "rgba(61,35,62,0.92)",
            border: "1.5px solid #fff",
            borderRadius: 14,
            overflow: "hidden",
          }}
        >
          <img
            src={retreat.cover}
            alt=""
            style={{ display: "block", width: "100%", height: 280, objectFit: "cover" }}
          />
          <div style={{ padding: 24 }}>
            <p style={{ fontSize: 13 }}>Image is for inspiration and does not depict the retreat venue.</p>
            <h1>{retreat.title}</h1>
            <p>{retreat.location}</p>
            <p>{retreat.dates}</p>
            <p>{retreat.highlight}</p>
            <strong>{retreat.price}</strong>
          </div>
        </article>
      </div>
    </main>
  );
}
