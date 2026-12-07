import React from "react";
import { Link } from "react-router-dom";
import "./RetreatsPage.css";

// Full example data with all categories from previous replies
export const retreatCategories = [
  {
    name: "Detox Retreats",
    id: "detox",
    retreats: [
      {
        id: "detox1",
        title: "Bali Cleanse & Yoga",
        dates: "Oct 10–17, 2027",
        location: "Ubud, Bali",
        cover:
          "https://images.pexels.com/photos/8190669/pexels-photo-8190669.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Detox, Yoga, Nutrition",
        price: "$2,500",
      },
      {
        id: "detox2",
        title: "Andes Detox Retreat",
        dates: "Jul 20–27, 2027",
        location: "Sacred Valley, Peru",
        cover:
          "https://images.pexels.com/photos/18430361/pexels-photo-18430361.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Mountain, Cleanse, Hiking",
        price: "$3,000",
      },
      {
        id: "detox3",
        title: "Ibiza Juice & Yoga",
        dates: "May 17–21, 2027",
        location: "Ibiza, Spain",
        cover:
          "https://images.pexels.com/photos/5928626/pexels-photo-5928626.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Juice, Yoga, Beach",
        price: "$2,800",
      },
    ],
  },
  {
    name: "Silent Retreats",
    id: "silent",
    retreats: [
      {
        id: "silent1",
        title: "Silence in the Sierra",
        dates: "Jan 15–19, 2027",
        location: "California, USA",
        cover:
          "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80",
        highlight: "Meditation, Mindfulness, Silence",
        price: "$1,200",
      },
      {
        id: "silent2",
        title: "Zen Mountain Silence",
        dates: "Jan 25–29, 2027",
        location: "Nagano, Japan",
        cover:
          "https://images.pexels.com/photos/35205669/pexels-photo-35205669.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Zen, Silence, Nature",
        price: "$2,100",
      },
      {
        id: "silent3",
        title: "Silent Forest Meditation",
        dates: "July 12–16, 2027",
        location: "Black Forest, Germany",
        cover:
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=80",
        highlight: "Forest, Meditation, Silence",
        price: "$1,600",
      },
    ],
  },
  {
    name: "Luxury Retreats",
    id: "luxury",
    retreats: [
      {
        id: "luxury1",
        title: "Maldives Mindful Escape",
        dates: "Feb 13–20, 2027",
        location: "Maldives",
        cover:
          "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
        highlight: "Luxury, Spa, Ocean",
        price: "$7,800",
      },
      {
        id: "luxury2",
        title: "Santorini Wellness Oasis",
        dates: "Jun 3–10, 2026",
        location: "Santorini, Greece",
        cover:
          "https://images.pexels.com/photos/1010656/pexels-photo-1010656.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Luxury, Sea, Yoga",
        price: "$6,500",
      },
      {
        id: "luxury3",
        title: "Swiss Alps Luxury Reset",
        dates: "Dec 1–8, 2025",
        location: "Zermatt, Switzerland",
        cover:
          "https://images.pexels.com/photos/18430361/pexels-photo-18430361.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Detox, Alps, Spa",
        price: "$9,200",
      },
    ],
  },
  {
    name: "Writing Retreats",
    id: "writing",
    retreats: [
      {
        id: "writing1",
        title: "Writers' Haven Tuscany",
        dates: "May 1–7, 2027",
        location: "Tuscany, Italy",
        cover:
          "https://images.pexels.com/photos/11086353/pexels-photo-11086353.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Writing, Coaching, Inspiration",
        price: "$2,900",
      },
      {
        id: "writing2",
        title: "Celtic Words Retreat",
        dates: "Mar 10–17, 2027",
        location: "County Kerry, Ireland",
        cover:
          "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1000&q=80",
        highlight: "Writing, History, Nature",
        price: "$2,600",
      },
      {
        id: "writing3",
        title: "Provence Creative Writing",
        dates: "Sep 10–17, 2027",
        location: "Provence, France",
        cover:
          "https://images.pexels.com/photos/11086353/pexels-photo-11086353.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Writing, Lavender, Retreat",
        price: "$3,200",
      },
    ],
  },
  {
    name: "Women's Retreats",
    id: "women",
    retreats: [
      {
        id: "women1",
        title: "Goddess Gathering Sedona",
        dates: "Mar 22–26, 2027",
        location: "Sedona, AZ",
        cover:
          "https://images.pexels.com/photos/2647471/pexels-photo-2647471.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Empowerment, Sisterhood, Healing",
        price: "$2,200",
      },
      {
        id: "women2",
        title: "Sacred Feminine Bali",
        dates: "Apr 15–22, 2027",
        location: "Ubud, Bali",
        cover:
          "https://images.pexels.com/photos/31196616/pexels-photo-31196616.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Yoga, Sisterhood, Nature",
        price: "$2,700",
      },
      {
        id: "women3",
        title: "Wild Woman Retreat",
        dates: "Aug 1–7, 2027",
        location: "Rocky Mountains, USA",
        cover:
          "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1000&q=80",
        highlight: "Wilderness, Empowerment, Nature",
        price: "$2,300",
      },
    ],
  },
  {
    name: "Men's Retreats",
    id: "men",
    retreats: [
      {
        id: "men1",
        title: "Mountain Men Renewal",
        dates: "Apr 12–18, 2027",
        location: "Rocky Mountains, USA",
        cover:
          "https://images.pexels.com/photos/18430361/pexels-photo-18430361.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Brotherhood, Strength, Nature",
        price: "$1,800",
      },
      {
        id: "men2",
        title: "Wild Roots Brotherhood",
        dates: "Sep 1–7, 2027",
        location: "British Columbia, Canada",
        cover:
          "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1000&q=80",
        highlight: "Breathwork, Forest, Connection",
        price: "$2,200",
      },
      {
        id: "men3",
        title: "Desert Men's Circle",
        dates: "May 15–20, 2027",
        location: "Joshua Tree, CA",
        cover:
          "https://images.pexels.com/photos/27911678/pexels-photo-27911678.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Men's Work, Nature, Mindfulness",
        price: "$2,000",
      },
    ],
  },
  {
    name: "Astrology Retreats",
    id: "astrology",
    retreats: [
      {
        id: "astro1",
        title: "Star Wisdom in Santorini",
        dates: "Sep 15–20, 2027",
        location: "Santorini, Greece",
        cover:
          "https://images.pexels.com/photos/27911678/pexels-photo-27911678.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Astrology, Myth, Self-Discovery",
        price: "$2,800",
      },
      {
        id: "astro2",
        title: "Zodiac Soul Retreat",
        dates: "Jun 10–15, 2027",
        location: "Sedona, AZ",
        cover:
          "https://images.pexels.com/photos/14667209/pexels-photo-14667209.jpeg?auto=compress&cs=tinysrgb&w=1000",
        highlight: "Astrology, Meditation, Healing",
        price: "$2,400",
      },
      {
        id: "astro3",
        title: "Celestial Pathways",
        dates: "Jul 20–25, 2027",
        location: "Big Sur, CA",
        cover:
          "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1000&q=80",
        highlight: "Astrology, Stars, Nature",
        price: "$2,650",
      },
    ],
  },
];

export default function RetreatsPage() {
  return (
    <main className="retreats-page">
      <div className="retreats-container">
        <header className="retreats-intro">
          <p className="retreats-eyebrow">A little space for yourself</p>
          <h1>Find your retreat</h1>
          <p>
            Step away from the everyday and explore experiences designed to
            nourish, inspire, and connect.
          </p>
        </header>
        <p className="retreats-image-note">Images are for inspiration and do not depict the retreat venues.</p>
        {retreatCategories.map((cat) => (
          <section key={cat.id} className="retreats-section">
            <div className="retreats-section-heading">
              <h2>{cat.name}</h2>
              <Link to={`/retreats/category/${cat.id}`}>
                Explore category <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
            <div className="retreats-grid">
              {cat.retreats.slice(0, 3).map((r) => (
                <Link
                  key={r.id}
                  to={`/retreats/category/${cat.id}/${r.id}`}
                  className="retreat-card"
                >
                  <div className="retreat-card-image">
                    <img src={r.cover} alt="" loading="lazy" />
                    <span>{r.location}</span>
                  </div>
                  <div className="retreat-card-content">
                    <p className="retreat-card-date">{r.dates}</p>
                    <h3>{r.title}</h3>
                    <p className="retreat-card-highlight">{r.highlight}</p>
                    <div className="retreat-card-footer">
                      <strong>{r.price}</strong>
                      <span>View details <span aria-hidden="true">&rarr;</span></span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
