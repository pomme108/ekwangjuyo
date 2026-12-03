import { brandData } from './brand-data';
import './brand-content.scss';

const koanSeries = [
  ['헤리티지 목단', '목단 완(碗) · 현(玄) 부분문', 'https://ekwangjuyo.com/category/헤리티지/1114/'],
  ['목부용문', '분청 박지 목부용문 3단 합 몸체', 'https://ekwangjuyo.com/category/목부용문/1115/'],
];

function BrandPhoto({ src, alt, onZoom }) {
  return (
    <button className="pt-brand-photo" type="button" onClick={() => onZoom({ src, alt })} aria-label={`${alt} 확대`}>
      <img src={src} alt={alt} loading="lazy" />
    </button>
  );
}

export default function BrandContent({ partner, onZoom }) {
  const d = brandData[partner.id];
  const [interior, first, second, third] = d.photos;
  const label = partner.title.replaceAll('_', ' ');
  const showSeries = partner.id === '1';
  const groups = [[first, second], [third]];

  return (
    <>
      <section className="pt-brand-intro" aria-labelledby="pt-brand-title">
        <div className="pt-brand-copy">
          <h1 id="pt-brand-title">{d.heading}</h1>
          <p>{d.intro.map((copy, i) => <span key={i} className={`pt-brand-text pt-brand-text-${i}`}>{copy}</span>)}</p>
        </div>
        <figure>
          <BrandPhoto src={interior} alt={d.caption || `${label} 소개 사진`} onZoom={onZoom} />
          {d.caption && <figcaption>{d.caption}</figcaption>}
        </figure>
      </section>

      <section className="pt-brand-collab" aria-labelledby="pt-collab-title">
        <h2 id="pt-collab-title">{d.collabTitle}</h2>
        <p>{d.collab}</p>
        <div className="pt-brand-gallery">
          {groups.map((group, index) => (
            <figure key={group[0]}>
              <div className={`pt-brand-pictures pt-brand-pictures-${group.length}`}>
                {group.map((src, photoIndex) => (
                  <BrandPhoto key={src} src={src} alt={`${label} 협업 사진 ${index ? 3 : photoIndex + 1}`} onZoom={onZoom} />
                ))}
              </div>
              {showSeries && (
                <figcaption className="pt-brand-series">
                  <strong>{koanSeries[index][0]}</strong>
                  <span>{koanSeries[index][1]}</span>
                  <a href={koanSeries[index][2]}>{koanSeries[index][0]} 제품 만나보기 →</a>
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </section>
    </>
  );
}
