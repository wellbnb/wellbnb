import React from "react";
import { Link, useParams } from "react-router-dom";
import NotFoundPage from "./NotFoundPage";
import { retreatCategories } from "./RetreatsPage";

export default function RetreatCategoryPage() {
  const { categoryId } = useParams();
  const category = retreatCategories.find((item) => item.id === categoryId);

  if (!category) {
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
      <div style={{ maxWidth: 1000, margin: "0 auto" }}>
        <Link to="/retreats" style={{ color: "#fff" }}>
          &larr; All retreats
        </Link>
        <h1 style={{ textAlign: "center", margin: "24px 0 32px" }}>
          {category.name}
        </h1>
        <p style={{ textAlign: "center", fontSize: 13, marginBottom: 24 }}>
          Images are for inspiration and do not depict the retreat venues.
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
            gap: 16,
          }}
        >
          {category.retreats.map((retreat) => (
            <Link
              key={retreat.id}
              to={`/retreats/category/${category.id}/${retreat.id}`}
              style={{
                background: "rgba(61,35,62,0.92)",
                border: "1.5px solid #fff",
                borderRadius: 14,
                overflow: "hidden",
                color: "inherit",
                textDecoration: "none",
              }}
            >
              <img
                src={retreat.cover}
                alt=""
                style={{ display: "block", width: "100%", height: 180, objectFit: "cover" }}
              />
              <div style={{ padding: 16 }}>
                <div>{retreat.dates}</div>
                <h2 style={{ margin: "8px 0", fontSize: 20 }}>{retreat.title}</h2>
                <div>{retreat.location}</div>
                <p>{retreat.highlight}</p>
                <strong>{retreat.price}</strong>
                <div style={{ marginTop: 16, textDecoration: "underline" }}>View details</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}