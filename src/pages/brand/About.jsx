import { useState } from 'react'
import { Link } from 'react-router-dom'
import './scss/brand.scss'

// 레이아웃 확인용 기존 이미지. 최종 사진 확보 후 경로만 교체하세요.
const assets = {
  hero: 'brand-hero.png', heritage: ['heritage-01.png', 'heritage-02.png', 'heritage-03.png', 'heritage-04.png',],
  research: ['bowl.png', 'research-main.png'],
  process: [['research-01.png'], ['research-02.png', 'research-03.png'], ['research-04.png'], ['hangyeol-2016.png'], ['research-05.png']],
  design: ['design-01.png', 'design-02.png', 'design-03.png', 'design-04.png', 'design-05.png'],
  closing: ['closing-01.png', 'closing-02.png', 'closing-03.png'],
}
const history = [
  ['1963 – 1988', '광주요의 시작', '전통 도자의 아름다움을 이어가는 출발점.', 'timeline-01.png'],
  ['1997 – 2007', '생활 속의 도자', '일상의 쓰임으로 확장되는 도자 문화.', 'timeline-02.png'],
  ['2010 – 2017', '새로운 디자인', '월백, 뉴 클래식, 한결과 미각.', 'timeline-03.png'],
  ['2020 – 2025', '오늘의 광주요', '백합, 접이, 그리고 새롭게 다듬은 한결.', 'timeline-04.png'],
]
const steps = [
  ['반죽', '흙을 고르게 다듬고 그릇의 기초를 준비합니다.'],
  ['성형', '흙에 형태를 더해 그릇의 곡선과 균형을 만듭니다.'],
  ['초벌 소성', '형태를 안정시키기 위해 첫 번째 소성을 진행합니다.'],
  ['시유', '그릇의 표면에 유약을 입힙니다.'],
  ['재벌 소성', '가마에서 소성을 거쳐 그릇을 완성합니다.'],
]
function Photo({ name, alt = '', className = '' }) {
  return <img className={`about-photo ${className}`} src={`/images/brand/about/${name}`} alt={alt} loading="lazy" />
}
export const About = () => {
  const [historyIndex, setHistoryIndex] = useState(0)
  const ordered = history.map((_, i) => history[(historyIndex + i) % history.length])
  return (
    <main className="about-page">
      <section className="about-hero" aria-labelledby="about-title">
        <img src={`/images/brand/about/${assets.hero}`} alt="" />
        <div className="about-hero__text">
          <h1 id="about-title">삶의 깊이를 더하는 우리의 도자기</h1>
          <p>전통의 아름다움을 오늘의 일상에 전합니다.</p>
        </div>
      </section>
      <div className="about-inner about-breadcrumb" aria-label="현재 위치">
        <Link to="/">홈</Link> / 브랜드 / 브랜드 소개
      </div>
      <section className="about-section about-inner about-heritage">
        <div className="about-split">
          <h2>꺼진 가마에 다시 불을 지피다</h2>
          <div>
            <p>1963년 시작된 광주요는 한국 도자의 아름다움을 오늘의 쓰임에 맞게 이어갑니다.</p>
            <p>장인의 손길과 현대적인 감각을 담아 매일의 식탁에서 오래 함께할 그릇을 만듭니다.</p>
          </div>
        </div>
        <div className="about-heritage__gallery">
          {assets.heritage.map((name, i) => <Photo key={i} name={name} />)}
        </div>
      </section>
      <section className="about-section about-history">
        <div className="about-inner">
          <div className="about-history__heading">
            <div>
              <h2>시간이 쌓여 광주요가 되다</h2>
              <p>광주요가 걸어온 시간</p>
            </div>
          </div>
          <div className="about-history__track">
            {ordered.map(([year, title, description, name]) =>
              <article className="about-history__item" key={year}>
                <Photo name={name} />
                <div>
                  <h3>{year}</h3>
                  <strong>{title}</strong>
                  <p>{description}</p>
                </div>
              </article>)}
          </div>
        </div>
      </section>
      <section className="about-section about-inner about-research">
        <h2>전통을 연구하고 오늘의 쓰임을 빚다.</h2>
        <p>흙과 유약, 형태와 쓰임을 연구하며 일상에 어울리는 도자를 만듭니다.</p>
        <div className="about-research__gallery">
          {assets.research.map((name, i) =>
            <Photo name={name} key={i} />)}
        </div>
        <div className="about-process">
          <header><span>CRAFT PROCESS</span>
            <h2>하나의 그릇이 완성되기까지</h2>
          </header>
          {steps.map(([title, description], i) =>
            <article className="about-process__row" key={title}>
              <div className="about-process__photos">
                {assets.process[i].map((name, j) =>
                  <Photo name={name} key={j} />)}
              </div>
              <div className="about-process__copy">
                <span>PROCESS</span>
                <h3>{String(i + 1).padStart(2, '0')}. {title}</h3><p>{description}</p>
              </div>
            </article>)}
        </div>
      </section>
      <section className="about-section about-design">
        <div className="about-inner">
          <h2>전통을 연구하고 오늘의 쓰임을 빚다.</h2>
          <p>한국 도자의 아름다움을 현대적인 감각으로 풀어낸 광주요의 디자인.</p>
          <div className="about-design__grid">
            {assets.design.map((name, i) => 
            <figure key={name}><Photo name={name} />
            <figcaption>{['구슬', '한결', '접이', '백합', '소리'][i]}
              </figcaption></figure>)}
              </div>
              </div>
              </section>
      <section className="about-section about-inner about-closing">
        <h2>오늘의 광주요, 내일의 전통</h2>
        <div className="about-closing__gallery">
          {assets.closing.map(name => <Photo key={name} name={name} />)}
          </div>
          <div className="about-closing__copy">
            <h3>전통의 아름다움이 일상이 되도록</h3>
            <p>매일의 식탁에서 오래 함께할 그릇을 만듭니다.</p>
            </div>
            <nav className="about-next" aria-label="브랜드 콘텐츠">
              <Link to="/brand/journal">JOURNAL 
              <span>→</span>
              <small>광주요의 이야기를 만나보세요.</small>
              </Link>
              <Link to="/brand/news">NEWS 
              <span>→</span>
              <small>광주요의 새로운 소식을 만나보세요.</small>
              </Link>
              </nav>
              </section>
    </main>
  )
}
