import { brandData } from './brand-data';
import './brand-content.scss';

export default function BrandContent({ partner }) {
  const d = brandData[partner.id];

  if (!d) return null;

  const [logo, hero, ...gallery] = d.images;

  return (
    <section
      className="pt-brand-content"
      aria-label={d.heading}
    >
      <h2 className="pt-brand-label">상세정보</h2>

      <div className="pt-brand-logo">
        <img src={logo} alt={partner.title} />
      </div>

      <div className="pt-brand-intro">
        <div className="pt-brand-copy">
          <h2>{d.heading}</h2>
          <p>{d.intro.replace(/\s*\n\s*/g, ' ')}</p>
        </div>

        <img
          className="pt-brand-photo"
          src={hero}
          alt={partner.title}
        />
      </div>

      <div className="pt-brand-collab">
        <h2>{d.collabTitle}</h2>
        <p>{d.collab.replace(/\s*\n\s*/g, ' ')}</p>
      </div>

      <div className="pt-brand-gallery">
        {gallery.map((src, i) => (
          <img
            key={src}
            src={src}
            alt={`${partner.title} ${i + 1}`}
            loading="lazy"
          />
        ))}
      </div>
    </section>
  );
}