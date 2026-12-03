import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { BrandPhoto } from './BrandCommon'
import { journalDetails, newsDetails, } from './brandDetailData'
import './scss/brand.scss'

function DetailSection({ section }) {
    return (
        <section
            className={`
        brand-detail__section
        brand-detail__section--${section.layout ?? 'default'}
      `}
        >

            {section.heading && (
                <h2 className="brand-detail__section-heading">
                    {section.heading}
                </h2>
            )}

            {section.images?.length > 0 && (
                <div
                    className={`
            brand-detail__gallery
            brand-detail__gallery--${section.size}
            brand-detail__gallery--${section.images.length}
          `}
                >
                    {section.images.map((image, i) => (
                        <figure key={image}>
                            <div
                                className={`brand-detail__photo ${image.endsWith('pangyo-04.png')
                                        ? 'brand-detail__photo--square'
                                        : ''
                                    }`}
                            >
                                <BrandPhoto
                                    src={image}
                                    alt={
                                        section.captions?.[i]?.title ||
                                        section.title ||
                                        section.heading ||
                                        '광주요 브랜드 이미지'
                                    }
                                />
                            </div>

                            {section.captions?.[i] && (
                                <figcaption className="brand-detail__artist">
                                    <strong>
                                        {section.captions[i].title}
                                    </strong>
                                    <p>
                                        {section.captions[i].description}
                                    </p>
                                </figcaption>
                            )}
                        </figure>
                    ))}
                </div>
            )}

            {section.caption && (
                <p className="brand-detail__caption">
                    {section.caption}
                </p>
            )}

            {section.title && (
                <div className="brand-detail__copy">
                    <h2>{section.title}</h2>

                    {section.paragraphs?.map((text, i) => (
                        <p key={i}>{text}</p>
                    ))}
                </div>
            )}

        </section>
    )
}

export const BrandDetail = ({ type = 'journal' }) => {
    const { id } = useParams()

    const isNews = type === 'news'
    const items = isNews ? newsDetails : journalDetails
    const basePath = `/brand/${type}`

    const index = items.findIndex(
        item => String(item.id) === String(id)
    )

    const item = items[index]
    const prev = items[index - 1]
    const next = items[index + 1]

    useEffect(() => {
        window.scrollTo(0, 0)
    }, [id, type])

    if (!item) {
        return (
            <main className="brand-page brand-detail">
                <div className="brand-inner">
                    <div className="brand-detail__empty">
                        <h1>상세 콘텐츠 준비 중입니다.</h1>
                        <Link to={basePath}>목록으로 돌아가기 →</Link>
                    </div>
                </div>
            </main>
        )
    }

    return (
        <main
            className={`
        brand-page
        brand-detail
        ${isNews
                    ? 'brand-detail--news'
                    : 'brand-detail--journal'}
      `}
        >
            <article className="brand-inner">

                {/* 상세 페이지 타이틀 */}
                <header className="brand-detail__heading">
                    <p className="brand-detail__category">
                        {isNews ? 'NEWS' : 'JOURNAL'} / {item.category}
                    </p>

                    <h1>{item.title}</h1>

                    <p className="brand-detail__subtitle">
                        {item.subtitle}
                    </p>

                    {item.date && (
                        <p className="brand-detail__date">
                            {item.date}
                        </p>
                    )}
                </header>

                {/* 본문 */}
                <div className="brand-detail__body">
                    {item.sections.map((section, i) => (
                        <DetailSection
                            key={`${item.id}-${i}`}
                            section={section}
                        />
                    ))}

                    {/* 매거진 제품 연결 */}
                    {item.productLink && (
                        <div className="brand-detail__product-link">
                            <Link to={item.productLink.to}>
                                {item.productLink.label}
                                <span aria-hidden="true">→</span>
                            </Link>
                        </div>
                    )}

                    {/* 팝업 행사 정보 */}
                    {item.event && (
                        <div className="brand-detail__event">
                            <h3>{item.event.title}</h3>

                            <dl>
                                {item.event.items.map(([label, value]) => (
                                    <div key={label}>
                                        <dt>{label}</dt>
                                        <dd>{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    )}

                    {/* 관련 컬렉션 */}
                    {item.collection && (
                        <Link
                            to={item.collection.to}
                            className="brand-detail__collection"
                        >
                            <div className="brand-detail__collection-image">
                                <BrandPhoto
                                    key={item.collection.image}
                                    src={item.collection.image}
                                    alt={item.collection.title}
                                />
                            </div>

                            <div className="brand-detail__collection-copy">
                                <span>RELATED COLLECTION</span>
                                <h3>{item.collection.title}</h3>
                                <p>{item.collection.description}</p>
                                <strong>제품 만나보기 →</strong>
                            </div>
                        </Link>
                    )}
                </div>

                {/* 자료 출처 */}
                {item.source && (
                    <p className="brand-detail__source">
                        자료 출처 / {item.source}
                    </p>
                )}

                {/* 하단 이동 메뉴 */}
                <nav
                    className="brand-detail__navigation"
                    aria-label="상세 콘텐츠 이동"
                >
                    {prev ? (
                        <Link to={`${basePath}/${prev.id}`}>
                            ← 이전 소식
                        </Link>
                    ) : (
                        <span aria-disabled="true">← 이전 소식</span>
                    )}

                    <Link to={basePath}>
                        목록으로
                    </Link>

                    {next ? (
                        <Link to={`${basePath}/${next.id}`}>
                            다음 소식 →
                        </Link>
                    ) : (
                        <span aria-disabled="true">다음 소식 →</span>
                    )}
                </nav>

            </article>
        </main>
    )
}