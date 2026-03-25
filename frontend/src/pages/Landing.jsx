import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

function Landing() {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const images = ["/images/image1.jpg", "/images/image2.jpg"];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % images.length);
    }, 15000);
    return () => clearInterval(interval);
  }, [images.length]);

  return (
    <div className="page-container">
      {/* HERO SECTION */}
      <motion.section 
        className="hero" 
        style={{ textAlign: 'center', margin: '80px auto 100px', maxWidth: '1000px' }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <div style={{ display: 'inline-block', padding: '8px 16px', borderRadius: '20px', background: 'rgba(255, 107, 74, 0.15)', border: '1px solid rgba(255, 107, 74, 0.3)', color: 'var(--primary-mid)', fontWeight: '600', marginBottom: '24px' }}>
          Ancient Wisdom meets Modern AI
        </div>
        
        <h1 className="hero-title">
          Find Inner Peace with <span className="text-gradient">EmoGita</span>
        </h1>
        
        <p className="font-serif" style={{ fontSize: '1.4rem', color: 'var(--text-muted)', maxWidth: '750px', margin: '0 auto 40px', lineHeight: '1.6' }}>
          Speak your mind. Let our dual-engine AI understand your true feelings, and receive empathetic, real-time guidance grounded in the timeless philosophy of the Bhagavad Gita.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px' }}>
          <Link to="/register" className="btn-primary" style={{ padding: '18px 40px', fontSize: '1.15rem' }}>
            Start Your Journey
          </Link>
          <Link to="/login" className="btn-secondary" style={{ padding: '18px 40px', fontSize: '1.15rem' }}>
            Sign In
          </Link>
        </div>
      </motion.section>

      {/* HOW IT WORKS */}
      <motion.section 
        style={{ marginTop: '140px', textAlign: 'center' }}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
      >
        <h2 className="text-gradient section-title">How Reality Unfolds</h2>
        <p style={{ maxWidth: '600px', margin: '0 auto 60px', fontSize: '1.1rem' }}>
          We map your expressions to the deep knowledge of the Gita in 4 seamless steps.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '30px', textAlign: 'left' }}>
          {[
            { 
              step: "01", 
              title: "Free Expression", 
              desc: "Press record and speak naturally about whatever troubles or excites you. No typing needed." 
            },
            { 
              step: "02", 
              title: "Dual Analysis", 
              desc: "Our engine analyzes both the semantic meaning of your words and the acoustic tone of your voice." 
            },
            { 
              step: "03", 
              title: "Emotional Fusion", 
              desc: "A custom neural network calculates a unified Positivity Index and maps your exact emotional state." 
            },
            { 
              step: "04", 
              title: "Timeless Wisdom", 
              desc: "Receive the perfect verse from the Bhagavad Gita, explained empathetically for your specific situation." 
            }
          ].map((item, idx) => (
            <motion.div 
              key={idx}
              className="glass-card hoverable-card" 
              style={{ padding: '40px 30px', position: 'relative', overflow: 'hidden' }}
              whileHover={{ y: -8 }}
            >
              <div style={{ position: 'absolute', top: '-15px', right: '-10px', fontSize: '6rem', fontWeight: '800', color: 'rgba(255, 255, 255, 0.03)', zIndex: 0 }}>
                {item.step}
              </div>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ width: '40px', height: '4px', background: 'var(--primary-mid)', marginBottom: '20px', borderRadius: '4px' }}></div>
                <h3 style={{ fontSize: '1.4rem', color: 'var(--text-main)', marginBottom: '16px' }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: '1rem', lineHeight: '1.6' }}>{item.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* WHY EMOGITA */}
      <motion.section 
        style={{ marginTop: '160px', textAlign: 'center' }}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
      >
        <h2 className="text-gradient-secondary section-title">The EmoGita Difference</h2>
        <p style={{ maxWidth: '600px', margin: '0 auto 60px', fontSize: '1.1rem' }}>
          Moving beyond random quotes to provide genuine emotional architecture.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '30px' }}>
          {[
            {
                title: "Precision Context",
                desc: "We don't just search the Gita for keywords. We map your emotion vector to localized spiritual themes.",
                icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>
            },
            {
                title: "Vocal Nuance",
                desc: "Text alone hides the truth. By analyzing pitch, speed, and tone, we uncover what you're truly feeling.",
                icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
            },
            {
                title: "Progress Tracking",
                desc: "Watch your chronological Positivity Index evolve over time via our elegant dashboard analytics.",
                icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
            }
          ].map((item, idx) => (
            <div key={idx} className="glass-card hoverable-card" style={{ padding: '40px 30px', textAlign: 'left', display: 'flex', gap: '20px' }}>
                <div style={{ flexShrink: 0, width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(255, 107, 74, 0.15)', color: 'var(--primary-end)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ width: '24px', height: '24px' }}>{item.icon}</div>
                </div>
                <div>
                    <h3 style={{ fontSize: '1.3rem', marginBottom: '12px' }}>{item.title}</h3>
                    <p style={{ margin: 0, fontSize: '0.95rem' }}>{item.desc}</p>
                </div>
            </div>
          ))}
        </div>
      </motion.section>

      {/* TIMELESS WISDOM (PLACEHOLDER SECTION) */}
      <motion.section 
        style={{ marginTop: '160px', textAlign: 'center' }}
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
      >
        <h2 className="text-gradient section-title">Rooted in Eternal Truth</h2>
        <p style={{ maxWidth: '600px', margin: '0 auto 60px', fontSize: '1.1rem' }}>
          Discover the profound synergy between your emotional landscape and the verses of the Bhagavad Gita.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px', alignItems: 'center', maxWidth: '1000px', margin: '0 auto' }}>
          {/* Image Carousel */}
          <div className="glass-card" style={{ padding: '0', overflow: 'hidden', height: '400px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(255, 107, 74, 0.05)', position: 'relative' }}>
             {images.map((src, idx) => (
               <img
                 key={src}
                 src={src}
                 alt="Bhagavad Gita"
                 style={{
                   position: 'absolute',
                   maxWidth: '100%',
                   maxHeight: '100%',
                   objectFit: 'contain',
                   opacity: idx === currentImageIndex ? 1 : 0,
                   transition: 'opacity 1s ease-in-out'
                 }}
               />
             ))}
          </div>
          
          {/* Sloka Placeholder */}
          <div className="glass-card" style={{ padding: '40px', textAlign: 'left' }}>
            <div style={{ fontSize: '3rem', color: 'rgba(255, 107, 74, 0.2)', marginBottom: '20px', lineHeight: '1' }}>"</div>
            <p className="font-serif" style={{ fontSize: '1.4rem', color: 'var(--text-main)', fontStyle: 'italic', marginBottom: '24px', lineHeight: '1.6' }}>
              karmany-evadhikaras te ma phaleshu kadachana<br/>
              ma karma-phala-hetur bhur ma te sango ’stvakarmani
            </p>
            <p style={{ color: 'var(--text-muted)', fontSize: '1rem', marginBottom: '16px' }}>
              "You have a right to perform your prescribed duty, but you are not entitled to the fruits of action. Never consider yourself the cause of the results of your activities, and never be attached to not doing your duty."
            </p>
            <p style={{ fontWeight: '700', color: 'var(--primary-mid)' }}>— Bhagavad Gita 2.47</p>
          </div>
        </div>
      </motion.section>

      {/* FINAL CTA */}
      <motion.section 
        style={{ marginTop: '160px', marginBottom: '100px' }}
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
      >
        <div className="glass-card" style={{ 
          textAlign: 'center', 
          maxWidth: '1000px', 
          margin: '0 auto',
          padding: '80px 40px', 
          background: 'radial-gradient(circle at center, rgba(255, 107, 74, 0.1) 0%, rgba(250, 248, 245, 0) 70%)',
          border: '1px solid rgba(255, 107, 74, 0.2)'
        }}>
          <h2 className="font-serif text-gradient cta-title">Embark on the Path to Clarity</h2>
          <p style={{ maxWidth: '650px', margin: '0 auto 40px', fontSize: '1.2rem', color: 'var(--text-muted)' }}>
            Join today to begin tracking your emotional journey and uncovering ancient answers to modern problems.
          </p>

          <Link to="/register" className="btn-primary" style={{ padding: '18px 48px', fontSize: '1.2rem', borderRadius: '50px' }}>
            Enter EmoGita
          </Link>
        </div>
      </motion.section>

    </div>
  );
}

export default Landing;
