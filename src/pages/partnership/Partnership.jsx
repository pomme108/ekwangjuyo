import { useEffect, useRef } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { partners } from './data';
import DetailContent from './DetailContent';
import './partnership.scss';

const groups = [
  { key: 'dining', label: '다이닝솔루션' },
  { key: 'custom', label: '커스텀' },
  { key: 'gift-box', label: '기프트 박스' },
  { key: 'collaboration', label: '컬래버레이션' },
];

function PartnershipLayout({ children }) {
  return <div className="pt-design-viewport"><div className="pt-design-frame">{children}</div></div>;
}

function PartnerCard({ partner }) {
  const title = partner.title.replaceAll('_', ' ');
  return (
    <Link
      className="pt-card"
      to={`/partnership/${partner.id}`}
      draggable={false}
    >
      <div className="pt-card-image">
        <img src={`/images/partnership/cards/${partner.id}.png`} alt="" loading="lazy" draggable={false} />
      </div>
      <strong data-pt-reveal>{title}</strong>
      {partner.year && <span data-pt-reveal>{partner.year}</span>}
    </Link>
  );
}

function PartnershipContact() {
  return (
    <PartnershipLayout><main className="pt-page pt-contact-page">
      <section className="pt-contact-hero">
        <div className="pt-contact-shell">
          <div>
            <p className="pt-contact-eyebrow">PARTNERSHIP</p>
            <h1>함께하는 가치를<br />아는 광주요</h1>
            <p>전통과 현대, 일상과 예술을 잇는 새로운 만남</p>
            <p>광주요는 다양한 파트너와의 협업을 통해<br />새로운 경험을 만들어 갑니다.</p>
            <p>기업 선물에서 호텔·레스토랑, 아티스트와의 협업까지<br />경계를 넘는 만남 속에서 새로운 가치가 피어납니다.</p>
          </div>
          <img src="/images/partnership/contact/contact-ceramic.webp" alt="겹쳐 쌓은 광주요 백색 식기" />
        </div>
      </section>
      <section className="pt-contact-body">
        <h2>새로운 협업을 기다립니다</h2>
        <div className="pt-contact-shell">
          <img src="/images/partnership/contact/contact-gobae.webp" alt="나란히 놓인 광주요 고배 세 점" loading="lazy" />
          <div>
            <h3>B2B 문의 / 연락처</h3>
            <p>프로젝트에 담고 싶은 이야기를 들려주세요.<br />광주요와 함께 새로운 가능성을 만들어 갑니다.</p>
            <dl>
              <div><dt>전화</dt><dd>02. 3440. 8697 (8672)</dd></div>
              <div><dt>이메일</dt><dd><a href="mailto:gk.b2b@hwayogroup.com">gk.b2b@hwayogroup.com</a></dd></div>
            </dl>
          </div>
        </div>
      </section>
    </main></PartnershipLayout>
  );
}

export function Partnership({ initialContact = false }) {
  const { pathname } = useLocation();
  const [search] = useSearchParams();
  const requested = search.get('category');
  const active = requested === 'all' || groups.some(group => group.key === requested) ? requested : 'all';
  const groupIndex = groups.findIndex(group => group.key === active);
  // Figma 전체 탭의 브랜드 배치 순서 (1페이지 20개, 2페이지 19개).
  const allOrder = [
    '18', '19', '20', '22', '23', '1', '2', '3', '4', '21', '24', '25', '26', '29', '30', '5', '27', '31', '28', '32',
    '33', '6', '7', '8', '34', '35', '36', '9', '37', '38', '10', '39', '11', '12', '13', '14', '15', '16', '17'
  ];
  const orderedPartners = allOrder.map(id => partners.find(partner => partner.id === id));
  const pages = [orderedPartners.slice(0, 20), orderedPartners.slice(20)];
  const requestedPage = Number(search.get('page'));
  const page = Number.isInteger(requestedPage) && requestedPage >= 1 && requestedPage <= pages.length
    ? requestedPage : 1;
  const items = groupIndex === -1 ? pages[page - 1] : partners.filter(p => p.group === groupIndex);
  const mainRef = useRef(null);
  const listRef = useRef(null);
  const previousPage = useRef(page);

  const pageLink = number => ({ pathname, search: `?category=all&page=${number}` });
  const tabs = [{ key: 'all', label: '전체' }, ...groups];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (active === 'all' && page !== previousPage.current) {
      listRef.current?.scrollIntoView({ block: 'start' });
    }
    previousPage.current = page;
  }, [active, page]);

  useEffect(() => {
    const main = mainRef.current;
    if (!main || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const visibleRatio = 0.6;
    const targets = main.querySelectorAll('[data-pt-reveal]:not(.pt-text-revealed)');
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (!isIntersecting || intersectionRatio < visibleRatio) continue;
        target.classList.remove('pt-text-pending');
        target.classList.add('pt-text-revealed');
        observer.unobserve(target);
      }
    }, { rootMargin: '0px 0px -48px 0px', threshold: visibleRatio });

    targets.forEach(text => {
      text.classList.add('pt-text-pending');
      observer.observe(text);
    });

    return () => {
      observer.disconnect();
      targets.forEach(text => text.classList.remove('pt-text-pending'));
    };
  }, [active, initialContact, page]);

  if (initialContact) return <PartnershipContact />;

  return (
    <PartnershipLayout><main ref={mainRef} className="pt-page pt-main-page">
      <section className="pt-hero">
        <img src="/images/partnership/figma-main.webp" alt="" fetchPriority="high" />
        <div>
          <h1 data-pt-reveal>새로운 만남, 새로운 쓰임</h1>
          <p data-pt-reveal>다양한 분야와의 창의적인 협업을 통해 전통의 가치를<br className="pt-hero-break" />
            현대적으로 재해석하고 일상의 풍요로움을 더합니다.</p>
        </div>
      </section>

      <div className="pt-content">
        <nav className="pt-breadcrumb" aria-label="현재 위치" data-pt-reveal>
          <Link to="/">홈</Link><span aria-hidden="true">/</span><Link to="/partnership">파트너십</Link><span aria-hidden="true">/</span><span>특별한 만남</span>
        </nav>
        <header className="pt-heading" data-pt-reveal>
          <h2>광주요와 함께한 특별한 만남</h2>
          <nav className="pt-tabs" aria-label="파트너십 카테고리">
            {tabs.map(({ key, label }) => (
              <Link
                key={key}
                aria-current={active === key ? 'page' : undefined}
                to={{ pathname, search: `?category=${key}` }}
              >
                {label}
              </Link>
            ))}
          </nav>
        </header>

        <section ref={listRef} className="pt-brand-list" aria-label={groupIndex === -1 ? '전체 브랜드' : groups[groupIndex].label}>
          <div className="pt-card-grid">
            {items.map(partner => <PartnerCard key={partner.id} partner={partner} />)}
          </div>
          {groupIndex === -1 && (
            <nav className="pt-pagination" aria-label="브랜드 목록 페이지">
              {page > 1
                ? <Link to={pageLink(page - 1)} aria-label="이전 페이지">‹</Link>
                : <span aria-disabled="true" aria-label="이전 페이지">‹</span>}
              {pages.map((_, i) => (
                <Link key={i} to={pageLink(i + 1)} aria-current={page === i + 1 ? 'page' : undefined} aria-label={`${i + 1}페이지`}>
                  {i + 1}
                </Link>
              ))}
              {page < pages.length
                ? <Link to={pageLink(page + 1)} aria-label="다음 페이지">›</Link>
                : <span aria-disabled="true" aria-label="다음 페이지">›</span>}
            </nav>
          )}
        </section>

      </div>
    </main></PartnershipLayout>
  );
}

export function PartnershipDetail() {
  const { id } = useParams();
  const partner = partners.find(p => p.id === id);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  if (!partner) {
    return <main className="pt-content"><Link to="/partnership">파트너십 목록으로</Link></main>;
  }
  return <PartnershipLayout><DetailContent key={id} partner={partner} /></PartnershipLayout>;
}
