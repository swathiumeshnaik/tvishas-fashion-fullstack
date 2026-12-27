import { useMemo, useState } from 'react';
import { whatsAppLink } from '../lib/shop.js';
import { TESTIMONIALS } from '../data/testimonials.js';
import data from '../data/products.json';

function Stars({ value }) {
  return (
    <span className="stars" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(n => (
        <span key={n} className={n <= value ? 'star on' : 'star'} aria-hidden="true">★</span>
      ))}
    </span>
  );
}

export function Testimonials() {
  if (!TESTIMONIALS.length) {
    return (
      <div className="reviews-empty">
        <p className="reviews-empty-stars" aria-hidden="true">★ ★ ★ ★ ★</p>
        <h3>No reviews shared here yet</h3>
        <p>
          Bought a handmade piece from Tvisha's Fashion? Yours could be the first
          review here. Reviews are published only with the customer's permission,
          after Tvisha's approves them — nothing is posted automatically.
        </p>
        <a className="btn ghost" href="#/reviews">Leave the first review</a>
      </div>
    );
  }
  return (
    <div className="testimonial-grid">
      {TESTIMONIALS.map((t, i) => (
        <figure className="testimonial" key={i}>
          <Stars value={t.rating} />
          <blockquote>{t.review}</blockquote>
          <figcaption>
            <b>{t.name}</b>
            {t.product && <span>{t.product}</span>}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export function ReviewForm() {
  const [name, setName] = useState('');
  const [product, setProduct] = useState('');
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [review, setReview] = useState('');
  const [share, setShare] = useState(false);
  const [error, setError] = useState('');

  const productNames = useMemo(() => {
    const titles = [...data.products.map(p => p.title), ...data.chini.map(p => p.title)];
    return [...new Set(titles)].sort((a, b) => a.localeCompare(b));
  }, []);

  function submit(e) {
    e.preventDefault();
    if (!name.trim() || !product.trim() || !rating || !review.trim()) {
      setError('Please add your name, the product, a star rating and your review.');
      return;
    }
    setError('');
    const lines = [
      "Hi Tvisha's! I'd like to leave a review for Tvisha's Fashion.",
      `Name: ${name.trim()}`,
      `Product: ${product.trim()}`,
      `Rating: ${'★'.repeat(rating)}${'☆'.repeat(5 - rating)} (${rating}/5)`,
      `Review: "${review.trim()}"`,
      `You may share my review on the website: ${share ? 'Yes' : 'No'}`,
      'Sharing this for your approval before publishing. I can also send a photo of my piece here.',
    ];
    const msg=lines.join('\n'); window.open(whatsAppLink(msg),'_blank','noopener,noreferrer');
  }

  return (
    <form className="review-form" onSubmit={submit} noValidate>
      <h3>Leave a review</h3>
      <p className="review-form-note">
        Your review opens in WhatsApp to <b>+91 821 753 2531</b> — just tap send.
        Tvisha's reads and approves every review before it appears here.
      </p>
      <div className="field">
        <label htmlFor="reviewName">Your name</label>
        <input id="reviewName" type="text" value={name} onChange={e => setName(e.target.value)}
          placeholder="e.g. Priya" autoComplete="name" required />
      </div>
      <div className="field">
        <label htmlFor="reviewProduct">Product you bought</label>
        <input id="reviewProduct" type="text" value={product} onChange={e => setProduct(e.target.value)}
          placeholder="Start typing, or write your own" list="reviewProducts" required />
        <datalist id="reviewProducts">
          {productNames.map(t => <option key={t} value={t} />)}
        </datalist>
      </div>
      <div className="field">
        <label id="reviewRatingLabel">Your rating</label>
        <div className="rating-input" role="radiogroup" aria-labelledby="reviewRatingLabel"
          onMouseLeave={() => setHover(0)}>
          {[1, 2, 3, 4, 5].map(n => (
            <button key={n} type="button" role="radio" aria-checked={rating === n}
              aria-label={`${n} star${n > 1 ? 's' : ''}`}
              className={(hover || rating) >= n ? 'star-btn on' : 'star-btn'}
              onMouseEnter={() => setHover(n)} onFocus={() => setHover(n)}
              onBlur={() => setHover(0)} onClick={() => setRating(n)}>★</button>
          ))}
          <span className="rating-text">{rating ? `${rating} / 5` : 'Tap to rate'}</span>
        </div>
      </div>
      <div className="field">
        <label htmlFor="reviewText">Your review</label>
        <textarea id="reviewText" value={review} onChange={e => setReview(e.target.value)}
          placeholder="How was the quality, fit, colours, packing, delivery…?" required />
      </div>
      <label className="review-consent">
        <input type="checkbox" checked={share} onChange={e => setShare(e.target.checked)} />
        <span>Tvisha's may share my review (with my first name) on this website and Instagram.</span>
      </label>
      {error && <p className="review-error" role="alert">{error}</p>}
      <button className="btn green review-submit" type="submit">Send review on WhatsApp</button>
    </form>
  );
}

export function ReviewsSection() {
  return (
    <section className="section soft" id="reviews">
      <div className="wrap">
        <div className="section-head">
          <div>
            <p className="eyebrow">Reviews</p>
            <h2>Reviews &amp; <em>testimonials</em></h2>
            <p className="lede">
              Real words from real customers — shared with permission, approved by Tvisha's.
            </p>
          </div>
          <a className="view-all" href="#/reviews">All reviews →</a>
        </div>
        <div className="reviews-layout">
          <Testimonials />
          <ReviewForm />
        </div>
      </div>
    </section>
  );
}
