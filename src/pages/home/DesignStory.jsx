import { useEffect, useRef, useState } from 'react'
import { RollingText } from './RollingText'
import { StoryTitle } from './StoryTitle'
import './scss/design-story.scss'

const designData = {
  classic: [
    {
      id: 1,
      name: '헤리티지 시리즈',
      title: '접어 만든 선, 부드러운 곡선',
      description:
        '1970~80년대 광주요의 초기 작품을 현대적 감각으로 재해석한 프리미엄 도자기 시리즈입니다. 조선 왕실의 목단문과 전통 박지 기법을 통해 고전적인 아름다움과 품격을 전합니다.',
      image: 'heritage.png',
      photos: ['heritage.png', 'heritage-hwang.png', 'heritage-ivory.png'],
    },
    {
      id: 2,
      name: '목부용문 시리즈',
      title: '섬세한 꽃문양에 담긴 아름다움',
      description:
        '간절한 꿈과 소망의 실현을 상징하는 목부용 꽃문양을 담은 광주요의 대표 시리즈입니다. 전통 박지 기법으로 꽃잎과 잎을 섬세하게 표현하여 분청사기 특유의 질감과 우아함을 전합니다.',
      image: 'mokbuyong.jpg',
      photos: ['mokbuyong.jpg', 'mokbuyong-teacup.png', 'mokbuyong-round-plate.png'],
    },
    {
      id: 3,
      name: '목단문 시리즈',
      title: '전통의 아름다움을 일상으로',
      description:
        '부귀영화와 가정의 화목, 행복을 상징하는 전통 왕실의 모란꽃 문양을 담은 시리즈입니다. 광주요만의 분청토와 장인의 정교한 수작업을 통해 깊이 있는 색감과 고전적인 아름다움을 전합니다.',
      image: 'mokdan.jpg',
      photos: ['mokdan.jpg', 'mokdan-bab.png', 'mokdan-jan.png'],
    },
    {
      id: 4,
      name: '십이지진 시리즈',
      title: '청자에 새긴 열두 수호신',
      description:
        '매년 새해를 기념해 십이지신을 모티프로 제작하는 한정판 청자 시리즈입니다. 고려청자의 은은한 비색과 정교한 목단문을 통해 전통의 아름다움과 소장 가치를 전합니다.',
      image: 'zodiac-sheep.png',
    },
    {
      id: 5,
      name: '원호',
      title: '달의 곡선에 담은 균형의 미학',
      description:
        '달항아리의 둥글고 부드러운 곡선을 대칭적이고 균형 잡힌 형태로 재해석한 도자기입니다. 28일간의 정교한 수작업과 광주요만의 흙과 유약을 통해 한국 전통 백자의 아름다움을 전합니다.',
      image: 'wonho-white.png',
      photos: ['wonho-white.png'],
    },
    {
      id: 6,
      name: '진사',
      title: '흙과 불이 빚어낸 붉은빛의 미학',
      description:
        '가마 속 산화와 환원 반응을 통해 깊고 다채로운 붉은빛을 구현한 도자기 시리즈입니다. 불의 작용으로 자연스럽게 변화하는 색감이 기물마다 고유한 아름다움을 선사합니다.',
      image: 'jinsa-plate.png',
      photos: ['jinsa-plate.png', 'jinsa-cup.png'],
    },
    {
      id: 7,
      name: '십장생문 3단 합',
      title: '장수와 복을 담은 세 겹의 아름다움',
      description:
        '건강과 장수를 상징하는 한국 전통 십장생 문양을 담은 도자기입니다. 세 단으로 쌓아 올린 합의 형태로 전통의 아름다움과 실용성을 함께 전합니다.',
      image: 'sipjangsaeng.png',
    },
  ],

  modern: [
    {
      id: 8,
      name: '월백',
      title: '달빛을 닮은 백자의 여백',
      description: '달형 밥그릇의 은은한 흰빛과 둥근 몸체가 부드럽게 어우러집니다.',
      image: 'wolbaek-products/wolbaek-bowl.png',
    },
    {
      id: 9,
      name: '한결',
      title: '길게 뻗은 선, 깊게 담는 곡선',
      description: '배를 닮은 볼의 양끝이 부드럽게 올라가고 가운데는 넉넉하게 깊어집니다.',
      image: 'hangyeol-products/boat-bowl.png',
    },
    {
      id: 10,
      name: '백합',
      title: '담백한 빛으로 즐기는 커피 한 잔',
      description: '밝은 머그 표면에 세로로 이어지는 결이 단정한 몸체와 둥근 손잡이를 돋보이게 합니다.',
      image: 'baekhap-products/mug.png',
    },
    {
      id: 11,
      name: '미각',
      title: '참외의 굴곡을 담은 접시',
      description: '밝은 설빛 표면 위로 참외형 접시의 얕은 골과 둥근 윤곽이 드러납니다.',
      image: 'migak-products/seolbit-melon-plate.png',
    },
    {
      id: 12,
      name: '미각 색',
      title: '부드러운 굴곡에 담긴 색',
      description: '베이지색 면기의 잔잔한 색감이 몸체를 따라 이어지는 굴곡을 부드럽게 드러냅니다.',
      image: 'migak-color-products/noodle-bowl-beige.png',
    },
    {
      id: 13,
      name: '담 시리즈',
      title: '잔을 받치는 단정한 굽',
      description: '회갈색 소리잔의 둥근 몸체와 흙빛 굽이 만나 차분한 인상을 줍니다.',
      image: 'dam-products/sori-cup.png',
    },
    {
      id: 14,
      name: '수 시리즈',
      title: '한 끼를 담는 둥근 곡선',
      description: '은은한 빛과 매끈한 표면이 둥근 밥그릇의 부드러운 곡선을 돋보이게 합니다.',
      image: 'su-products/rice-bowl.png',
    },
    {
      id: 15,
      name: '선 시리즈',
      title: '테두리를 따라 이어지는 원',
      description: '넓은 테두리와 완만하게 오목한 안쪽이 원형 접시에 단정한 깊이를 더합니다.',
      image: 'seon-products/round-plate.png',
    },
    {
      id: 16,
      name: '연화',
      title: '나뭇잎을 닮은 접시',
      description: '나뭇잎처럼 한쪽 끝이 살짝 올라가고, 접시 안쪽에는 잎맥을 닮은 결이 드러납니다.',
      image: 'yeonhwa-products/leaf-plate.png',
    },
    {
      id: 17,
      name: '화조문',
      title: '꽃잎의 윤곽을 따라',
      description: '꽃잎을 닮은 가장자리가 화형 볼의 넓고 오목한 안쪽을 둘러쌉니다.',
      image: 'hwajomun-products/flower-bowl.png',
    },
    {
      id: 18,
      name: '접이',
      title: '한 번의 접힘이 만든 물잔',
      description: '물잔 한쪽의 접힌 선을 따라 안쪽의 청자빛과 바깥의 흙빛이 대비됩니다.',
      image: 'jeobi-products/celadon-folded-cup.png',
    },
    {
      id: 19,
      name: '화담',
      title: '한 줄기를 위한 고요한 곡선',
      description: '좁고 긴 목에서 둥근 몸체로 이어지는 호리형 화병입니다.',
      image: 'hwadam-products/bottle-vase.png',
    },
    {
      id: 20,
      name: '귀얄',
      title: '붓이 지나간 자리에 남은 결',
      description: '소리잔의 밝은 바탕 위로 굵은 검은 붓자국이 흐르며 표면의 결을 드러냅니다.',
      image: 'gwiyal-products/sori-cup.png',
    },
    {
      id: 21,
      name: '컬래버레이션',
      title: '접시 위에 펼쳐진 목부용',
      description: '목부용 담화 원형 턱 접시에는 옅은 꽃잎과 여러 색의 선이 겹쳐져 있습니다.',
      image: 'collaboration-products/mokbuyong-damhwa-plate.png',
    },
  ],
}

const heritageProducts = [
  {
    name: '헤리티지 목단(현) 소리잔',
    image: 'sori-cup.jpg',
    price: '200,000원',
  },
  {
    name: '헤리티지 목단 현玄 커피잔 2조 세트 (4p)+\n오동나무 케이스',
    image: 'coffee-set.jpg',
    price: '640,000원',
    soldOut: true,
  },
  {
    name: '헤리티지 목단 현玄 디저트접시 17+오동나무 케이스',
    image: 'dessert-plate-17.jpg',
    price: '250,000원',
  },
  {
    name: '헤리티지 목단 현玄 디저트접시 22+오동나무 케이스',
    image: 'dessert-plate-22.jpg',
    price: '300,000원',
  },
]

const seriesCatalogs = {
  1: { slug: 'heritage', products: heritageProducts },
  2: {
    slug: 'mokbuyong',
    products: [
      {
        name: '분청 목부용문 커피포트',
        image: '6734.webp',
        price: '312,000원',
      },
      {
        name: '분청 목부용문 쟁첩 1조',
        image: '6790.webp',
        price: '170,000원',
      },
      {
        name: '분청 목부용문 국그릇',
        image: '6791.webp',
        price: '117,000원',
      },
      {
        name: '분청 목부용문 원형접시 17',
        image: '7070.webp',
        price: '123,000원',
      },
    ],
  },
  3: {
    slug: 'mokdan',
    products: [
      {
        name: '백자 음각 목단문 소리잔',
        image: '8016.webp',
        price: '150,000원',
      },
      {
        name: '백자 음각 목단문 완형 밥그릇 1조',
        image: '6788.webp',
        price: '235,000원',
      },
      {
        name: '백자 음각 목단문 완형 국그릇',
        image: '6796.webp',
        price: '134,000원',
      },
      {
        name: '백자 음각 목단문 원형접시 22',
        image: '6793.webp',
        price: '201,000원',
      },
    ],
  },
  4: {
    slug: 'zodiac',
    products: [
      {
        name: '청자 음각 목단문 십이지신 양 합 1조',
        image: '8010.webp',
        price: '490,000원',
      },
      {
        name: '청자 음각 목단문 십이지신 토끼 합 1조',
        image: '7791.webp',
        price: '490,000원',
      },
      {
        name: '청자 음각 목단문 십이지신 용 합 1조',
        image: '7996.webp',
        price: '490,000원',
      },
      {
        name: '청자 음각 목단문 십이지신 호랑이 합 1조',
        image: '8002.webp',
        price: '490,000원',
      },
    ],
  },
  5: {
    slug: 'wonho',
    products: [
      {
        name: "월백 원호 20cm",
        image: '8477.webp',
        price: '450,000원',
      },
      {
        name: "월백 원호 30cm",
        image: '8478.webp',
        price: '1,400,000원',
      },
      {
        name: "작은 원호 (+목부용 담화 종이꽃)",
        image: '8814.webp',
        price: '45,000원',
        soldOut: true,
      },
      {
        name: "박미란 작가 컬래버 옻칠 미니 원호_나무",
        image: '8012.webp',
        price: '가격 문의',
        soldOut: true,
      },
    ],
  },
  6: {
    slug: 'jinsa',
    products: [
      {
        name: '진사 반달 접시 16cm (안녕인사동점 단독 스페셜 에디션)',
        image: '8485.webp',
        price: '79,000원',
      },
      {
        name: '진사 한 쪽 접이 물잔 (안녕인사동점 단독 스페셜 에디션)',
        image: '8486.webp',
        price: '49,000원',
      },
    ],
  },
  8: {
    slug: 'wolbaek',
    products: [
      { name: '월백 달형 국그릇 14cm', image: '8102.jpg', price: '28,800원' },
      { name: '월백 달형 면기 17cm', image: '8829.jpg', price: '47,000원', hasColorSwatches: true },
      { name: '월백 배형 볼 11cm', image: '8092.jpg', price: '33,300원' },
      { name: '월백 달형 종지 8cm', image: '8070.jpg', price: '17,100원' },
    ],
  },
  9: {
    slug: 'hangyeol',
    products: [
      { name: '한결 비정형 볼 22cm', image: '8569.jpg', price: '99,000원' },
      { name: '한결 원형 굽 접시 21cm', image: '8484.jpg', price: '120,000원' },
      { name: '한결 삼단 나눔접시 30cm', image: '8397.jpg', price: '46,000원' },
      { name: '한결 머그 380ml', image: '8610.jpg', price: '35,000원', hasColorSwatches: true },
    ],
  },
  10: {
    slug: 'baekhap',
    products: [
      { name: '백합 오목 접시 23cm', image: '8254.jpg', price: '57,000원', hasColorSwatches: true },
      { name: '백합 직사각 접시 28cm', image: '8249.jpg', price: '55,000원', hasColorSwatches: true },
      { name: '백합 고배형 볼', image: '8262.jpg', price: '37,000원' },
      { name: '백합 종지 9cm', image: '8250.jpg', price: '16,000원', hasColorSwatches: true },
    ],
  },
  11: {
    slug: 'migak',
    products: [
      { name: '미각 소리잔', image: '8481.jpg', price: '35,000원' },
      { name: '미각 설빛 12각 평반', image: '7824.jpg', price: '145,000원' },
      { name: '미각 설빛 볼 17(면그릇)', image: '7819.jpg', price: '43,000원' },
      { name: '미각 설빛 종지 9', image: '7815.jpg', price: '16,000원' },
    ],
  },
  12: {
    slug: 'migak-color',
    products: [
      { name: '미각 색 일자 머그 380ml', image: '8636.jpg', price: '28,000원', hasColorSwatches: true },
      { name: '미각 색 참외형 접시 19cm', image: '8647.jpg', price: '33,000원', hasColorSwatches: true },
      { name: '미각 색 직사각 접시 30cm', image: '8639.jpg', price: '56,000원', hasColorSwatches: true },
      { name: '미각 색 종지 9cm', image: '8650.jpg', price: '16,000원', hasColorSwatches: true },
    ],
  },
  13: {
    slug: 'dam',
    products: [
      { name: '담 시리즈 소리잔', image: '8140.jpg', price: '19,550원', hasColorSwatches: true },
      { name: '담 시리즈 낮은 머그 300ML', image: '8609.jpg', price: '18,700원', hasColorSwatches: true },
      { name: '담 시리즈 원형 턱 접시 20cm', image: '8292.jpg', price: '26,350원', hasColorSwatches: true },
      { name: '담 시리즈 손잡이 볼', image: '8613.jpg', price: '20,400원', hasColorSwatches: true },
    ],
  },
  14: {
    slug: 'su',
    products: [
      { name: '수 시리즈 국그릇 14cm', image: '8441.jpg', price: '20,000원' },
      { name: '수 시리즈 원형 접시 17cm', image: '8432.jpg', price: '17,000원' },
      { name: '수 시리즈 직사각 접시 24cm', image: '8427.jpg', price: '27,000원' },
      { name: '수 시리즈 물잔 215ml', image: '8438.jpg', price: '12,000원' },
    ],
  },
  15: {
    slug: 'seon',
    products: [
      { name: '선 시리즈 긴 육각 접시 28cm', image: '8664.jpg', price: '36,800원', hasColorSwatches: true },
      { name: '선 시리즈 오목 접시 24cm', image: '8667.jpg', price: '45,600원', hasColorSwatches: true },
      { name: '선 시리즈 면기 17cm', image: '8671.jpg', price: '32,800원', hasColorSwatches: true },
      { name: '선 시리즈 다과 볼 10cm', image: '8665.jpg', price: '16,800원', hasColorSwatches: true },
    ],
  },
  16: {
    slug: 'yeonhwa',
    products: [
      { name: '연화 오목 접시 17cm', image: '8416.jpg', price: '55,000원', hasColorSwatches: true },
      { name: '연화 접시 21cm', image: '8412.jpg', price: '65,000원', hasColorSwatches: true },
      { name: '연화 볼 16cm', image: '8419.jpg', price: '165,000원' },
      { name: '연화 오목 접시 13cm', image: '8417.jpg', price: '39,000원' },
    ],
  },
  17: {
    slug: 'hwajomun',
    products: [
      { name: '화조문 화형 볼 15', image: '5533.jpg', price: '102,000원' },
      { name: '화조문 화형 볼 20', image: '5534.jpg', price: '129,000원' },
      { name: '화조문 화형 볼 25', image: '5535.jpg', price: '172,000원' },
    ],
  },
  18: {
    slug: 'jeobi',
    products: [
      { name: '청자 한 쪽 접이 물잔', image: '8162.jpg', price: '36,000원' },
      { name: '청자 두 쪽 접이 밥그릇 11cm', image: '8160.jpg', price: '40,500원' },
      { name: '청자 네 쪽 접이 면기 19cm', image: '8161.jpg', price: '108,000원' },
      { name: '청자 네 쪽 접이 접시 24cm', image: '8863.jpg', price: '117,000원' },
    ],
  },
  19: {
    slug: 'hwadam',
    products: [
      { name: '호리형 화병 소', image: '8154.jpg', price: '20,000원', soldOut: true },
      { name: '호리형 화병 대', image: '8155.jpg', price: '85,000원', soldOut: true, hasColorSwatches: true },
    ],
  },
  20: {
    slug: 'gwiyal',
    products: [
      { name: '귀얄 소리잔', image: '8309.jpg', price: '38,000원' },
      { name: '귀얄 일자 머그 240ml', image: '8307.jpg', price: '29,000원' },
      { name: '귀얄 원형 평 접시 17cm', image: '8311.jpg', price: '39,000원' },
      { name: '귀얄 원형 평 접시 22cm', image: '8310.jpg', price: '58,000원' },
    ],
  },
  21: {
    slug: 'collaboration',
    products: [
      { name: '목부용 담화 원형 턱 접시 2P (15cm, 20cm)', image: '8803.png', price: '61,200원' },
      { name: '목부용 담화 소리잔 2P', image: '8802.png', price: '56,100원' },
      { name: '목부용 담화 원형 턱 접시 25cm', image: '8804.jpg', price: '49,300원', soldOut: true },
    ],
  },

}

const THUMBNAILS_PER_PAGE = 2

export const DesignStory = () => {
  const [activeTab, setActiveTab] = useState('classic')
  const [activeIndex, setActiveIndex] = useState(0)
  const [thumbnailPage, setThumbnailPage] = useState(0)
  const [photoIndex, setPhotoIndex] = useState(0)
  const [isAutomatic, setIsAutomatic] = useState(false)

  const imageRef = useRef(null)

  const items = designData[activeTab]
  const activeItem = items[activeIndex]
  const catalog = seriesCatalogs[activeItem?.id]
  const photoCount = activeItem?.photos?.length ?? 0
  const activePhoto = activeItem?.photos?.[photoIndex] ?? activeItem?.image

  // 메인 이미지 자동 전환
  useEffect(() => {
    const image = imageRef.current

    if (!image || photoCount < 2) return

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let isVisible = false
    let timer

    const scheduleNext = () => {
      window.clearTimeout(timer)

      if (!isVisible || motion.matches || document.hidden) return

      timer = window.setTimeout(() => {
        setIsAutomatic(true)
        setPhotoIndex((index) => (index + 1) % photoCount)
      }, 3000)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting
        scheduleNext()
      },
      {
        threshold: 0.25,
      }
    )

    observer.observe(image)
    motion.addEventListener('change', scheduleNext)
    document.addEventListener('visibilitychange', scheduleNext)

    return () => {
      window.clearTimeout(timer)
      observer.disconnect()
      motion.removeEventListener('change', scheduleNext)
      document.removeEventListener('visibilitychange', scheduleNext)
    }
  }, [photoIndex, activeTab, activeIndex, photoCount])

  // 카테고리 변경
  const handleTabChange = (tab) => {
    setIsAutomatic(false)
    setActiveTab(tab)
    setActiveIndex(0)
    setThumbnailPage(0)
    setPhotoIndex(0)
  }

  // 시리즈 선택
  const selectSeries = (index) => {
    setIsAutomatic(false)
    setActiveIndex(index)
    setThumbnailPage(0)
    setPhotoIndex(0)
  }

  // 선택한 시리즈 다음 번호부터 순환하는 썸네일 목록
  const indexedItems = items.map((item, index) => ({
    ...item,
    index,
  }))

  const otherItems = [
    ...indexedItems.slice(activeIndex + 1),
    ...indexedItems.slice(0, activeIndex),
  ]

  const thumbnailPageCount = Math.ceil(
    otherItems.length / THUMBNAILS_PER_PAGE
  )

  const firstThumbnail = thumbnailPage * THUMBNAILS_PER_PAGE

  const visibleThumbnails = otherItems.slice(
    firstThumbnail,
    firstThumbnail + THUMBNAILS_PER_PAGE
  )

  const handleNextThumbnails = () => {
    setThumbnailPage((page) => (page + 1) % thumbnailPageCount)
  }

  return (
    <section className="design-story">

      {/* 상단 타이틀 */}
      <div className="design-story__header">

        <StoryTitle>Design Story</StoryTitle>

        <h3 className="design-story__heading">
          식탁 위로 이어지는 미감
        </h3>

        <p className="design-story__description">
          광주요는 한국의 미학을 계승하며
          아름다움과 쓰임을 담은 그릇을 만듭니다.<br />
          감각적인 디자인으로 일상의 품격을 높이고,
          우리 식탁의 맛과 멋을 전합니다.
        </p>

      </div>

      <div className="design-story__inner">

        {/* 클래식 / 모던 탭 */}
        <div className="design-story__tabs">

          <button
            type="button"
            className={`design-story__tab ${activeTab === 'classic' ? 'is-active' : ''
              }`}
            aria-pressed={activeTab === 'classic'}
            onClick={() => handleTabChange('classic')}
          >
            클래식
          </button>

          <button
            type="button"
            className={`design-story__tab ${activeTab === 'modern' ? 'is-active' : ''
              }`}
            aria-pressed={activeTab === 'modern'}
            onClick={() => handleTabChange('modern')}
          >
            모던
          </button>

        </div>

        {activeItem ? (
          <div className="design-story__content">

            {/* 왼쪽 메인 이미지 */}
            <div
              ref={imageRef}
              className="design-story__main-image"
              data-transition={isAutomatic ? 'auto' : 'manual'}
            >
              {items.flatMap((item) =>
                (item.photos ?? [item.image]).map((photo) => {
                  const isActive =
                    item.id === activeItem.id &&
                    photo === activePhoto

                  return (
                    <div
                      key={`${item.id}-${photo}`}
                      className={`design-story__image-layer ${photo === 'heritage.png'
                        ? 'design-story__image-layer--heritage'
                        : ''
                        } ${isActive ? 'is-active' : ''}`}
                      aria-hidden={!isActive}
                    >
                      <img
                        src={`/images/main/${photo}`}
                        alt={item.name}
                      />
                    </div>
                  )
                })
              )}
            </div>

            {/* 오른쪽 콘텐츠 */}
            <div className="design-story__detail">

              <div className="design-story__text">

                <p className="design-story__series">
                  {String(activeIndex + 1).padStart(2, '0')}.
                  {' '}{activeItem.name}
                </p>

                <h4 className="design-story__subtitle">
                  {activeItem.title}
                </h4>

                <p className="design-story__summary">
                  {activeItem.description}
                </p>

              </div>

              {/* 다른 시리즈 보기 */}
              <div className="design-story__products">

                {visibleThumbnails.map((item) => (
                  <button
                    type="button"
                    key={item.id}
                    className="design-story__product"
                    onClick={() => selectSeries(item.index)}
                  >
                    <img
                      src={`/images/main/${item.image}`}
                      alt={item.name}
                    />

                    <span>
                      {String(item.index + 1).padStart(2, '0')}.
                      {item.name} 보기
                    </span>

                  </button>
                ))}

                {thumbnailPageCount > 1 && (
                  <button
                    type="button"
                    className="design-story__next"
                    onClick={handleNextThumbnails}
                    aria-label="다음 썸네일 목록"
                  >
                    <img
                      src="/images/icon/design-next.svg"
                      alt=""
                    />
                  </button>
                )}

              </div>

            </div>

          </div>
        ) : (
          <div className="design-story__empty">
            등록된 시리즈가 없습니다.
          </div>
        )}

        {/* 선택한 시리즈 상품 더보기 버튼 */}
        {catalog && (
          <a
            className="design-story__more"
            href={`#design-story-${catalog.slug}-catalog`}
          >
            <RollingText>더보기</RollingText>

            <img
              src="/images/icon/review-plus.svg"
              alt=""
              width={16}
              height={16}
            />
          </a>
        )}

      </div>

      {/* 선택한 시리즈 상품 목록 */}
      {catalog && (
        <ul
          id={`design-story-${catalog.slug}-catalog`}
          className="design-story__heritage-catalog"
          aria-label={`${activeItem.name} 상품`}
        >
          {catalog.products.map(({ name, image, price, soldOut, hasColorSwatches }) => (
            <li
              key={image}
              className="design-story__catalog-item"
            >
              <img
                src={`/images/main/${catalog.slug}-products/${image}`}
                data-color-swatches={hasColorSwatches || undefined}
                alt=""
                width={500}
                height={500}
                loading="lazy"
              />

              <p className="design-story__catalog-name">
                {name}
              </p>

              <p className="design-story__catalog-price">
                {price}
              </p>

              {soldOut && (
                <span className="design-story__catalog-status">
                  일시품절
                </span>
              )}

            </li>
          ))}
        </ul>
      )}

    </section>
  )
}
