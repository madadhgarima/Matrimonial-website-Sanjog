import React from 'react';
import Hero from './components/Hero.jsx';
import WhyChooseUs from './components/WhyChooseUs.jsx';

/**
 * Home Component
 * Coordinates the homepage sections (Hero banner and WhyChooseUs).
 * Navbar is rendered by MainLayout.
 */
function Home() {
  return (
    <div className="sanjog-homepage">
      <Hero />
      <WhyChooseUs />
    </div>
  );
}

export default Home;
