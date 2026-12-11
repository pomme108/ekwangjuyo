import { Link } from 'react-router-dom'
import { useLayoutEffect, useRef } from 'react'
import { BrandBreadcrumb } from './BrandCommon'
import { RollingText } from '../../components/layout/RollingText';

const assets = {
  hero: 'brand-hero.png', heritage: ['heritage-01.png', 'heritage-03.png', 'heritage-02.png', 'heritage-04.png',],
  research: ['research-main.png'],
  processCaption: 'bowl.png',
  process: ['research-01.png', 'research-02.png', 'research-03.png', 'research-04.png', 'research-05.png'],
  design: [
    {
      image: 'design-05.png',
      title: '구슬잔',
      description: '삼국시대 방울잔의 재해석',
      link: '/brand/journal/3'
    },
    {
      image: 'design-01.png',
      title: '한결',
      description: '삼베의 결을 담다',
      link: '/brand/journal/2'
    },
    {
      image: 'design-03.png',
      title: '월백',
      description: '은은한 백자의 표정',
      link: '/brand/journal/wolbaek'
    },
    {
      image: 'design-02.png',
      title: '미각',
      description: '선과 면의 아름다움',
      link: '/brand/journal/4'
    },
    {
      image: 'design-04.png',
      title: '백합',
      description: '자연에서 얻은 곡선',
      link: '/brand/journal/5'
    },
  ],
  closing: ['closing-01.png', 'closing-02.png', 'closing-03.png'],
}
const history = [
  {
    period: '1963 - 1988',
    image: 'timeline-01.png',
    events: [
      { year: '1963', description: '광주요 설립' },
      { year: '1988', description: '2대 경영 승계' }
    ],
  },
  {
    period: '1997 – 2007',
    image: 'timeline-02.png',
    events: [
      { year: '1997', description: '한식 만찬 시작' },
      { year: '1998', description: '아름다운 우리 식탁전' },
      { year: '2003', description: '한식당 가온 개점, 화요 출시' },
      { year: '2007', description: '미국 나파밸리 한식 만찬' },
    ],
  },
  {
    period: '2010 – 2017',
    image: 'timeline-03.png',
    events: [
      { year: '2010', description: '월백 시리즈 소개' },
      { year: '2016', description: '한결 시리즈 출시' },
      { year: '2017', description: '한결 굿디자인 선정' },
    ],
  },
  {
    period: '2020 – 2025',
    image: 'timeline-04.png',
    events: [
      { year: '2020', description: '수광리 등요제 시작' },
      { year: '2020', description: '브랜드 홍보관 개관' },
      { year: '2023', description: '창립 60주년 기념전 "본질"' },
      { year: '2025', description: '복합문화공간 수경재 공개' },
    ],
  },
]

const processOrder = [
  '첫 번째',
  '두 번째',
  '세 번째',
  '네 번째',
  '마지막',
]

const steps = [
  ['반죽', '흙에서 불순물을 걸러내고 곱게 다듬습니다. 수분을 고르게 맞춰 도자기를 빚기 좋은 상태로 반죽합니다.'],
  ['성형', '준비한 흙을 빚어 그릇의 형태를 만듭니다. 두께를 고르게 맞추고 굽과 가장자리를 다듬습니다.'],
  ['초벌 소성', '형태를 잡은 그릇을 충분히 말린 뒤 가마에서 처음으로 굽습니다.흙이 단단해지고 표면에 유약을 입히기 좋은 상태가 됩니다.'],
  ['시유', '초벌한 그릇의 표면에 유약을 고르게 입힙니다. 가마 바닥에 붙지 않도록 굽에 묻은 유약을 닦아냅니다.'],
  ['재벌 소성', '유약을 입힌 그릇을 가마에 넣고 높은 온도에서 다시 굽습니다. 유약이 녹아 표면을 감싸며 도자기 고유의 색과 질감이 드러납니다.'],
]




function Photo({ name, alt = '', className = '' }) {
  return <img className={`about-photo ${className}`} src={`/images/brand/about/${name}`} alt={alt} loading="lazy" />
}
export const About = () => {
  const aboutRef = useRef(null)

  useLayoutEffect(() => {
    const root = aboutRef.current
    if (!root || !('IntersectionObserver' in window) ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const targets = root.querySelectorAll([
      '.about-heritage .about-split', '.about-heritage__gallery',
      '.about-history__heading', '.about-history__track',
      '.about-research > h2', '.about-process__header h2',
      '.about-process__row', '.about-design > .brand-inner > h2',
      '.about-closing > h2', '.about-closing__copy',
    ].join(', '))

    const makeObserver = (bottom) => new IntersectionObserver((entries, observer) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return
        target.classList.add('motion-visible')
        observer.unobserve(target)
      })
    }, { threshold: 0, rootMargin: `0px 0px -${bottom}px 0px` })

    const earlyObserver = makeObserver(Math.round(window.innerHeight * .08))
    const observer = makeObserver(Math.round(window.innerHeight * .22))

    targets.forEach(target => {
      target.classList.add('motion-ready')
      const early = target.closest('.about-heritage')
      ;(early ? earlyObserver : observer).observe(target)
    })

    return () => {
      earlyObserver.disconnect()
      observer.disconnect()
      targets.forEach(target => target.classList.remove('motion-ready', 'motion-visible'))
    }
  }, [])

  return (
    <main className="about-page" ref={aboutRef}>
      <section className="about-hero" aria-labelledby="about-title">
        <img src={`/images/brand/about/${assets.hero}`} alt="" />
        <div className="about-hero__text">
          <h1 id="about-title">60년 동안 지켜온 우리의 도자기</h1>
          <p>1963년 시작된 광주요는 전통 도자문화를 현대적으로 재해석하며 <br />
            한국의 맛과 멋을 세계에 전합니다.</p>
        </div>
      </section>
      <BrandBreadcrumb title="브랜드 소개" className="brand-inner" />
      <section className="about-section brand-inner about-heritage">
        <div className="about-split">
          <h2>꺼진 가마에 다시 불을 지피다</h2>
          <div>
            <p>1963년, 조소수 선생은 조선 왕실의 도자기를 빚던 광주관요의 맥을 잇고자 광주요를 설립했습니다.</p>
            <p>전통 도자의 아름다움을 되살려 우리의 일상과 함께하는 도자문화를 만들어갑니다.</p>
          </div>
        </div>
        <div className="about-heritage__gallery">
          {assets.heritage.map((name, i) => <Photo key={i} name={name} />)}
        </div>
      </section>
      <section className="about-section about-history">
        <div className="brand-inner">
          <div className="about-history__heading">
            <div>
              <h2>시간이 쌓여 광주요가 되다</h2>
              <p>광주요의 연표를 살펴보세요.</p>
            </div>
          </div>
          <div className="about-history__track" tabIndex={0} role="region" aria-label="광주요 연혁, 모바일에서 좌우로 스크롤">
            {history.map(({ period, image, events }) => (
              <article
                className="about-history__item"
                key={period}
              >
                <div className="about-history__photo">
                  <Photo name={image} />
                </div>

                <div className="about-history__point">
                  <span />
                </div>

                <div className="about-history__content">
                  <h3>{period}</h3>

                  <ul className="about-history__events">
                    {events.map(({ year, description }, i) => (
                      <li key={`${year}-${i}`}>
                        <span className="about-history__year">
                          {year}
                        </span>

                        <p className="about-history__description">
                          {description}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="about-section brand-inner about-research">
        <h2>전통을 연구하고 오늘의 쓰임을 빚다.</h2>
        <p>흙과 유약, 형태와 쓰임을 연구하며 일상에 어울리는 도자를 만듭니다.</p>
        <div className="about-research__gallery">
          {assets.research.map((name, i) => (
            <Photo name={name} key={i} />))}
        </div>
        <div className="about-process">
          <header className="about-process__header">
            <div className="about-process__caption-image">
              <img
                src={`/images/brand/about/${assets.processCaption}`}
                alt=""
                loading="lazy"
              />
            </div>
            <h2>하나의 그릇이 완성되기까지</h2>
          </header>
          {steps.map(([title, description], i) => (
            <article className="about-process__row" key={title}>
              <div className="about-process__photos">
                <Photo name={assets.process[i]} />
              </div>

              <div className="about-process__copy">
                <div className="about-process__heading">
                  <span>{processOrder[i]} 과정</span>
                  <h3>{String(i + 1).padStart(2, '0')}. {title}</h3>
                </div>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="about-section about-design">
        <div className="brand-inner">
          <h2>전통을 연구하고 오늘의 쓰임을 빚다.</h2>
          <p>흙의 물성부터 유약의 색감, 섬세한 표면의 질감까지. 전통 제작 기법에 현대 기술을 더해 오늘의 쓰임에 어울리는 도자기를 연구합니다.</p>

          <div className="about-design__grid" tabIndex={0} role="region" aria-label="광주요 디자인 컬렉션, 모바일에서 좌우로 스크롤">
            {assets.design.map(({ image, title, description, link }, i) => (
              <article
                className={`about-design__card ${i === 0 ? 'about-design__card--featured' : ''}`}
                key={title}
              >
                <Link to={link} className="about-design__link">
                  <div className="about-design__image">
                    <Photo name={image} alt={title} />
                  </div>

                  <div className="about-design__caption">
                    <div className="about-design__text">
                      <strong>{title}</strong>
                      <p>{description}</p>
                    </div>

                    <span className="about-design__arrow" aria-hidden="true">
                      ↗
                    </span>
                  </div>
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="about-section brand-inner about-closing">
        <h2>오늘의 광주요, 내일의 전통</h2>
        <div className="about-closing__gallery">
          {assets.closing.map(name => <Photo key={name} name={name} />)}
        </div>
        <div className="about-closing__copy">
          <h3>전통의 아름다움이 일상이 되도록</h3>
          <p>전통의 가치를 오늘의 일상으로 이어가며 새로운 도자문화를 만들어갑니다.</p>
        </div>
        <nav className="about-next" aria-label="브랜드 콘텐츠">
          <Link to="/brand/journal">
            <div className="about-next__content">
              <div className="about-next__heading"><RollingText>매거진</RollingText><span className="about-next__arrow" aria-hidden="true">→</span></div>
              <small>그릇에 담긴 의미를 읽는 시간</small>
            </div>
          </Link>
          <Link to="/brand/news">
            <div className="about-next__content">
              <div className="about-next__heading"><RollingText>뉴스</RollingText><span className="about-next__arrow" aria-hidden="true">→</span></div>
              <small>광주요가 만들어가는 새로운 만남</small>
            </div>
          </Link>
        </nav>
      </section>
    </main>
  )
}
