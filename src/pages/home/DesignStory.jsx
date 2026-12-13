import { useCallback, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Link } from 'react-router-dom'
import { RollingText } from '../../components/layout/RollingText'
import { StoryIntro, StoryTitle } from './StoryTitle'
import './scss/design-story.scss'

const designData = {
  classic: [
    {
      id: 1,
      name: '헤리티지 시리즈',
      title: '헤리티지 시리즈',
      description:
        '1970~80년대 광주요의 초기 작품을 현대적 감각으로 재해석한 프리미엄 도자기 시리즈입니다. 조선 왕실의 목단문과 전통 박지 기법을 통해 고전적인 아름다움과 품격을 전합니다.',
      image: 'heritage.png',
    },
    {
      id: 2,
      name: '목부용문 시리즈',
      description:
        '간절한 꿈과 소망의 실현을 상징하는 목부용 꽃문양을 담은 광주요의 대표 시리즈입니다. 전통 박지 기법으로 꽃잎과 잎을 섬세하게 표현하여 분청사기 특유의 질감과 우아함을 전합니다.',
      image: 'mokbuyong.jpg',
    },
    {
      id: 3,
      name: '목단문 시리즈',
      title: '전통의 아름다움을 일상으로',
      description:
        '부귀영화와 가정의 화목, 행복을 상징하는 전통 왕실의 모란꽃 문양을 담은 시리즈입니다. 광주요만의 분청토와 장인의 정교한 수작업을 통해 깊이 있는 색감과 고전적인 아름다움을 전합니다.',
      image: 'mokdan.jpg',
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
    },
    {
      id: 6,
      name: '진사',
      title: '흙과 불이 빚어낸 붉은빛의 미학',
      description:
        '가마 속 산화와 환원 반응을 통해 깊고 다채로운 붉은빛을 구현한 도자기 시리즈입니다. 불의 작용으로 자연스럽게 변화하는 색감이 기물마다 고유한 아름다움을 선사합니다.',
      image: 'jinsa-plate.png',
    },
    {
      id: 7,
      name: '십장생문 3단 합',
      hideRelatedProducts: true,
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
    name: "헤리티지 목단(현) 소리잔 8.5cm",
    productId: 8020,
    image: 'sori-cup.jpg',
    price: '200,000원',
  },
  {
    name: "헤리티지 목단 현玄 커피잔 2조 세트 (4p)+\n오동나무 케이스 (잔 8.8cm·받침 13.2cm)",
    productId: 6780,
    image: 'coffee-set.jpg',
    price: '640,000원',
    soldOut: true,
  },
  {
    name: "헤리티지 목단 현玄 디저트접시 17cm+오동나무 케이스",
    productId: 6785,
    image: 'dessert-plate-17.jpg',
    price: '250,000원',
  },
  {
    name: "헤리티지 목단 현玄 디저트접시 22cm+오동나무\n케이스",
    productId: 6783,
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
        name: "분청 목부용문 커피포트 18.5cm",
        productId: 6734,
        image: '6734.webp', topCrop: 23,
        price: '312,000원',
      },
      {
        name: "분청 목부용문 쟁첩 1조 11cm",
        productId: 6790,
        image: '6790.webp', topCrop: 28,
        price: '170,000원',
      },
      {
        name: "분청 목부용문 국그릇 12.7cm",
        productId: 6791,
        image: '6791.webp', topCrop: 29,
        price: '117,000원',
      },
      {
        name: "분청 목부용문 원형접시 17cm",
        productId: 7070,
        image: '7070.webp', topCrop: 16,
        price: '123,000원',
      },
    ],
  },
  3: {
    slug: 'mokdan',
    products: [
      {
        name: "백자 음각 목단문 소리잔 8.5cm",
        productId: 8016,
        image: '8016.webp', topCrop: 25,
        price: '150,000원',
      },
      {
        name: "백자 음각 목단문 완형 밥그릇 1조 12cm",
        productId: 6788,
        image: '6788.webp', topCrop: 28,
        price: '235,000원',
      },
      {
        name: "백자 음각 목단문 완형 국그릇 13cm",
        productId: 6796,
        image: '6796.webp', topCrop: 32,
        price: '134,000원',
      },
      {
        name: "백자 음각 목단문 원형접시 22cm",
        productId: 6793,
        image: '6793.webp', topCrop: 28,
        price: '201,000원',
      },
    ],
  },
  4: {
    slug: 'zodiac',
    products: [
      {
        name: "청자 음각 목단문 십이지신 양 합 1조 15cm",
        productId: 8010,
        image: '8010.webp', topCrop: 29,
        price: '490,000원',
      },
      {
        name: "청자 음각 목단문 십이지신 토끼 합 1조 15.7cm",
        productId: 7791,
        image: '7791.webp', topCrop: 29,
        price: '490,000원',
      },
      {
        name: "청자 음각 목단문 십이지신 용 합 1조 15cm",
        productId: 7996,
        image: '7996.webp', topCrop: 27,
        price: '490,000원',
      },
      {
        name: '청자 음각 목단문 십이지신 호랑이 합 1조 15.7cm',
        productId: 8002,
        image: '8002.webp', topCrop: 28,
        price: '490,000원',
      },
    ],
  },
  5: {
    slug: 'wonho',
    products: [
      {
        name: "월백 원호 20cm",
        productId: 8477,
        image: '8477.webp', topCrop: 25,
        price: '450,000원',
      },
      {
        name: "월백 원호 30cm",
        productId: 8478,
        image: '8478.webp', topCrop: 18,
        price: '1,400,000원',
      },
      {
        name: "작은 원호 (+목부용 담화 종이꽃) 높이 9.9cm",
        productId: 8814,
        image: '8814.webp', topCrop: 21,
        price: '45,000원',
        soldOut: true,
      },
      {
        name: "박미란 작가 컬래버 옻칠 미니 원호_나무 높이 14.3cm",
        productId: 8012,
        image: '8012.webp', topCrop: 25,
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
        productId: 8485,
        image: '8485.webp', topCrop: 27,
        price: '79,000원',
      },
      {
        name: "진사 한 쪽 접이 물잔 6cm (안녕인사동점 단독 스페셜 에디션)",
        productId: 8486,
        image: '8486.webp', topCrop: 24,
        price: '49,000원',
      },
    ],
  },
  7: {
    slug: 'sipjangsaeng',
    products: [
      {
        name: '십장생문 3단 합',
        productId: 8677,
        image: '8677.webp', topCrop: 19,
        price: '800,000원',
        soldOut: true,
      },
    ],
  },
  8: {
    slug: 'wolbaek',
    products: [
      { name: '월백 달형 국그릇 14cm', productId: 8102, image: '8102.jpg', topCrop: 37, price: '28,800원' },
      { name: '월백 달형 면기 17cm', productId: 8829, image: '8829.jpg', topCrop: 29, price: '47,000원', hasColorSwatches: true },
      { name: '월백 배형 볼 11cm', productId: 8092, image: '8092.jpg', topCrop: 36, price: '33,300원' },
      { name: '월백 달형 종지 8cm', productId: 8070, image: '8070.jpg', topCrop: 33, price: '17,100원' },
    ],
  },
  9: {
    slug: 'hangyeol',
    products: [
      { name: '한결 비정형 볼 22cm', productId: 8569, image: '8569.jpg', topCrop: 32, price: '99,000원' },
      { name: '한결 원형 굽 접시 21cm', productId: 8484, image: '8484.jpg', topCrop: 27, price: '120,000원' },
      { name: '한결 삼단 나눔접시 30cm', productId: 8397, image: '8397.jpg', topCrop: 37, price: '46,000원' },
      { name: "한결 머그 380ml 8.4cm", productId: 8610, image: '8610.jpg', topCrop: 17, price: '35,000원', hasColorSwatches: true },
    ],
  },
  10: {
    slug: 'baekhap',
    products: [
      { name: '백합 오목 접시 23cm', productId: 8254, image: '8254.jpg', topCrop: 30, price: '57,000원', hasColorSwatches: true },
      { name: '백합 직사각 접시 28cm', productId: 8249, image: '8249.jpg', topCrop: 32, price: '55,000원', hasColorSwatches: true },
      { name: "백합 고배형 볼 12.2cm", productId: 8262, image: '8262.jpg', topCrop: 29, price: '37,000원' },
      { name: '백합 종지 9cm', productId: 8250, image: '8250.jpg', topCrop: 36, price: '16,000원', hasColorSwatches: true },
    ],
  },
  11: {
    slug: 'migak',
    products: [
      { name: "미각 소리잔 8.5cm", productId: 8481, image: '8481.jpg', topCrop: 24, price: '35,000원' },
      { name: "미각 설빛 12각 평반 30.1cm", productId: 7824, image: '7824.jpg', topCrop: 14, price: '145,000원' },
      { name: "미각 설빛 볼 17cm(면그릇)", productId: 7819, image: '7819.jpg', topCrop: 28, price: '43,000원' },
      { name: "미각 설빛 종지 9cm", productId: 7815, image: '7815.jpg', topCrop: 34, price: '16,000원' },
    ],
  },
  12: {
    slug: 'migak-color',
    products: [
      { name: "미각 색 일자 머그 380ml 7.9cm", productId: 8636, image: '8636.jpg', topCrop: 19, price: '28,000원', hasColorSwatches: true },
      { name: '미각 색 참외형 접시 19cm', productId: 8647, image: '8647-light-sand.png', topCrop: 31, price: '33,000원' },
      { name: '미각 색 직사각 접시 30cm', productId: 8639, image: '/images/product/plate/8639-1.jpg', topCrop: 36, price: '56,000원', hasColorSwatches: true },
      { name: '미각 색 종지 9cm', productId: 8650, image: '/images/product/sauce-dish/8650-1.jpg', topCrop: 33, price: '16,000원', hasColorSwatches: true },
    ],
  },
  13: {
    slug: 'dam',
    products: [
      { name: "담 시리즈 소리잔 8.5cm", productId: 8140, image: '8140.jpg', topCrop: 26, price: '19,550원', hasColorSwatches: true },
      { name: "담 시리즈 낮은 머그 300ML 9.2cm", productId: 8609, image: '/images/product/cup-mug/8609-1.jpg', topCrop: 33, price: '18,700원', hasColorSwatches: true },
      { name: '담 시리즈 원형 턱 접시 20cm', productId: 8292, image: '/images/product/plate/8292-1.jpg', topCrop: 32, price: '26,350원', hasColorSwatches: true },
      { name: "담 시리즈 손잡이 볼 13cm", productId: 8613, image: '8613-dam-gray.jpg', topCrop: 28, price: '20,400원' },
    ],
  },
  14: {
    slug: 'su',
    products: [
      { name: '수 시리즈 국그릇 14cm', productId: 8441, image: '8441.jpg', topCrop: 31, price: '20,000원' },
      { name: '수 시리즈 원형 접시 17cm', productId: 8432, image: '8432.jpg', topCrop: 34, price: '17,000원' },
      { name: '수 시리즈 직사각 접시 24cm', productId: 8427, image: '8427.jpg', topCrop: 35, price: '27,000원' },
      { name: "수 시리즈 물잔 215ml 7.4cm", productId: 8438, image: '8438.jpg', topCrop: 29, price: '12,000원' },
    ],
  },
  15: {
    slug: 'seon',
    products: [
      { name: '선 시리즈 긴 육각 접시 28cm', productId: 8664, image: '8664.jpg', topCrop: 28, price: '36,800원', hasColorSwatches: true },
      { name: '선 시리즈 오목 접시 24cm', productId: 8667, image: '8667.jpg', topCrop: 28, price: '45,600원', hasColorSwatches: true },
      { name: '선 시리즈 면기 17cm', productId: 8671, image: '8671.jpg', topCrop: 27, price: '32,800원', hasColorSwatches: true },
      { name: '선 시리즈 다과 볼 10cm', productId: 8665, image: '8665.jpg', topCrop: 26, price: '16,800원', hasColorSwatches: true },
    ],
  },
  16: {
    slug: 'yeonhwa',
    products: [
      { name: '연화 오목 접시 17cm', productId: 8416, image: '8416.jpg', topCrop: 31, price: '55,000원', hasColorSwatches: true },
      { name: '연화 접시 21cm', productId: 8412, image: '8412.jpg', topCrop: 18, price: '65,000원', hasColorSwatches: true },
      { name: '연화 볼 16cm', productId: 8419, image: '8419.jpg', topCrop: 28, price: '165,000원' },
      { name: '연화 오목 접시 13cm', productId: 8417, image: '8417.jpg', topCrop: 32, price: '39,000원' },
    ],
  },
  17: {
    slug: 'hwajomun',
    products: [
      { name: "화조문 화형 볼 15cm", productId: 5533, image: '5533.jpg', topCrop: 27, price: '102,000원' },
      { name: "화조문 화형 볼 20cm", productId: 5534, image: '5534.jpg', topCrop: 26, price: '129,000원' },
      { name: "화조문 화형 볼 25cm", productId: 5535, image: '5535.jpg', topCrop: 21, price: '172,000원' },
    ],
  },
  18: {
    slug: 'jeobi',
    products: [
      { name: "청자 한 쪽 접이 물잔 6.5cm", productId: 8162, image: '8162.jpg', topCrop: 25, price: '36,000원' },
      { name: '청자 두 쪽 접이 밥그릇 11cm', productId: 8160, image: '8160.jpg', topCrop: 31, price: '40,500원' },
      { name: '청자 네 쪽 접이 면기 19cm', productId: 8161, image: '8161.jpg', topCrop: 28, price: '108,000원' },
      { name: '청자 네 쪽 접이 접시 24cm', productId: 8863, image: '8863.jpg', topCrop: 29, price: '117,000원' },
    ],
  },
  19: {
    slug: 'hwadam',
    products: [
      { name: "호리형 화병 소 높이 11cm", productId: 8154, image: '8154-white.jpg', topCrop: 24, price: '20,000원', soldOut: true },
      { name: "호리형 화병 대 높이 19cm", productId: 8155, image: '8155.jpg', topCrop: 16, price: '85,000원', soldOut: true, hasColorSwatches: true },
    ],
  },
  20: {
    slug: 'gwiyal',
    products: [
      { name: "귀얄 소리잔 8.5cm", productId: 8309, image: '8309.jpg', topCrop: 26, price: '38,000원' },
      { name: "귀얄 일자 머그 240ml 7.5cm", productId: 8307, image: '8307.jpg', topCrop: 22, price: '29,000원' },
      { name: '귀얄 원형 평 접시 17cm', productId: 8311, image: '8311.jpg', topCrop: 15, price: '39,000원' },
      { name: '귀얄 원형 평 접시 22cm', productId: 8310, image: '8310.jpg', topCrop: 13, price: '58,000원' },
    ],
  },
  21: {
    slug: 'collaboration',
    products: [
      { name: '목부용 담화 원형 턱 접시 2P (15cm, 20cm)', productId: 8803, image: '8803.png', topCrop: 17, price: '61,200원' },
      { name: "목부용 담화 소리잔 2P 8.5cm", productId: 8802, image: '8802.png', topCrop: 26, price: '56,100원' },
      { name: '목부용 담화 원형 턱 접시 25cm', productId: 8804, image: '8804.jpg', topCrop: 9, price: '49,300원', soldOut: true },
    ],
  },

}

const THUMBNAILS_PER_PAGE = 2
const MOBILE_SERIES_QUERY = '(width < 744px)'
const SERIES_SWIPE_THRESHOLD = 40
const SERIES_SLIDE_STEP = 0.56

const wrapSeriesIndex = (index, count) => count > 0 ? ((index % count) + count) % count : 0

const getSeriesSwipeDirection = (start, end) => {
  const distanceX = end.x - start.x
  const distanceY = end.y - start.y
  return Math.abs(distanceX) > SERIES_SWIPE_THRESHOLD && Math.abs(distanceX) > Math.abs(distanceY)
    ? distanceX < 0 ? 1 : -1
    : 0
}

const clearSeriesDrag = (element) => {
  if (!element) return
  delete element.dataset.dragging
  delete element.dataset.motion
  element.style.removeProperty('--series-track-offset')
  element.style.removeProperty('--series-transition-duration')
}

export const DesignStory = () => {
  const [activeTab, setActiveTab] = useState('classic')
  const [activeIndex, setActiveIndex] = useState(0)
  const mainImageRef = useRef(null)
  const selectionRequestRef = useRef(0)
  const pendingIndexRef = useRef(null)
  const decodedImagesRef = useRef(new Map())
  const swipeStartRef = useRef(null)
  const carouselRef = useRef(null)
  const [interactedTabs, setInteractedTabs] = useState({ classic: false, modern: false })
  const [guideInView, setGuideInView] = useState(false)
  const mobileAnimatingRef = useRef(false)
  const mobileStepRef = useRef(0)
  const mobileQueueRef = useRef([])
  const queuedFrameRef = useRef(null)

  const items = designData[activeTab]
  const activeItem = items[activeIndex]
  const mobileSlides = [-2, -1, 0, 1, 2].map(slot => ({
    slot,
    item: items[wrapSeriesIndex(activeIndex + slot, items.length)],
  }))
  const previewImage = (item) => item.id === 3
    ? '/images/main/design-story-mobile/mokdan-mobile-cutout.png'
    : item.id === 7
    ? '/images/main/design-story-mobile/previous.png'
    : item.id === 2
      ? '/images/main/design-story-mobile/next.png'
      : '/images/main/' + item.image
  const catalog = activeItem?.hideRelatedProducts ? undefined : seriesCatalogs[activeItem?.id]

  const markMobileInteraction = useCallback(() => {
    setInteractedTabs(current => current[activeTab] ? current : { ...current, [activeTab]: true })
  }, [activeTab])

  const moveMobileSeries = useCallback((direction) => {
    markMobileInteraction()
    const stepDirection = Math.sign(direction)
    if (mobileAnimatingRef.current) {
      if (stepDirection) {
        const queue = mobileQueueRef.current
        if (queue[queue.length - 1] === -stepDirection) queue.pop()
        else if (queue.length < 3) queue.push(stepDirection)
      }
      return
    }
    const carousel = carouselRef.current
    const step = (carousel?.clientWidth ?? 0) * SERIES_SLIDE_STEP
    const current = Number.parseFloat(carousel?.style.getPropertyValue('--series-track-offset')) || 0
    const target = -stepDirection * step
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!carousel || reducedMotion || Math.abs(target - current) < 0.5) {
      if (stepDirection) flushSync(() => setActiveIndex(index => wrapSeriesIndex(index + stepDirection, items.length)))
      clearSeriesDrag(carousel)
      return
    }
    mobileAnimatingRef.current = true
    mobileStepRef.current = stepDirection
    const duration = Math.max(160, Math.min(420, 420 * Math.abs(target - current) / step))
    delete carousel.dataset.dragging
    carousel.dataset.motion = 'sliding'
    carousel.style.setProperty('--series-transition-duration', duration + 'ms')
    carousel.style.setProperty('--series-track-offset', target + 'px')
  }, [items.length, markMobileInteraction])

  const finishMobileSlide = useCallback((event) => {
    if (event.target !== event.currentTarget || event.propertyName !== 'transform' || !mobileAnimatingRef.current) return
    const direction = mobileStepRef.current
    mobileAnimatingRef.current = false
    mobileStepRef.current = 0
    // Re-index the same keyed dishes and reset the track in one paint: no loop jump or image replacement.
    if (direction) flushSync(() => setActiveIndex(index => wrapSeriesIndex(index + direction, items.length)))
    clearSeriesDrag(carouselRef.current)
    const next = mobileQueueRef.current.shift()
    if (next) {
      queuedFrameRef.current = requestAnimationFrame(() => {
        queuedFrameRef.current = requestAnimationFrame(() => {
          queuedFrameRef.current = null
          moveMobileSeries(next)
        })
      })
    }
  }, [items.length, moveMobileSeries])

  useEffect(() => {
    const query = window.matchMedia(MOBILE_SERIES_QUERY)
    const carousel = carouselRef.current
    const reset = () => {
      selectionRequestRef.current += 1
      pendingIndexRef.current = null
      mobileAnimatingRef.current = false
      mobileStepRef.current = 0
      mobileQueueRef.current = []
      swipeStartRef.current = null
      if (queuedFrameRef.current !== null) cancelAnimationFrame(queuedFrameRef.current)
      queuedFrameRef.current = null
      clearSeriesDrag(carousel)
    }
    query.addEventListener('change', reset)
    return () => {
      query.removeEventListener('change', reset)
      reset()
    }
  }, [])

  // The guide only animates its own image; visibility never advances the series.
  useEffect(() => {
    const carousel = carouselRef.current
    if (!carousel || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(([entry]) => {
      setGuideInView(entry.intersectionRatio >= 0.35)
    }, { threshold: [0, 0.35] })
    observer.observe(carousel)
    return () => observer.disconnect()
  }, [])

  // Horizontal wheel/trackpad input changes the mobile series; vertical scrolling stays native.
  useEffect(() => {
    const carousel = carouselRef.current
    if (!carousel) return
    let distance = 0
    let lastInput = -Infinity
    const handleWheel = (event) => {
      if (!window.matchMedia(MOBILE_SERIES_QUERY).matches || event.ctrlKey) return
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) {
        distance = 0
        return
      }
      event.preventDefault()
      markMobileInteraction()
      const now = performance.now()
      if (now - lastInput > 180) distance = 0
      lastInput = now
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? carousel.clientWidth : 1
      distance += event.deltaX * unit
      if (Math.abs(distance) <= SERIES_SWIPE_THRESHOLD) return
      moveMobileSeries(distance > 0 ? 1 : -1)
      distance = 0
    }
    carousel.addEventListener('wheel', handleWheel, { passive: false })
    return () => carousel.removeEventListener('wheel', handleWheel)
  }, [markMobileInteraction, moveMobileSeries])

  // 카테고리 변경
  const handleTabChange = (tab) => {
    selectionRequestRef.current += 1
    pendingIndexRef.current = null
    setActiveTab(tab)
    setActiveIndex(0)
    mobileAnimatingRef.current = false
    mobileStepRef.current = 0
    mobileQueueRef.current = []
    if (queuedFrameRef.current !== null) cancelAnimationFrame(queuedFrameRef.current)
    queuedFrameRef.current = null
    swipeStartRef.current = null
    clearSeriesDrag(carouselRef.current)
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

  const visibleThumbnails = otherItems.slice(0, THUMBNAILS_PER_PAGE)

  const selectSeries = async (nextIndex) => {
    const index = typeof nextIndex === 'function'
      ? nextIndex(pendingIndexRef.current ?? activeIndex)
      : nextIndex
    const item = items[index]
    if (!item) return
    const request = ++selectionRequestRef.current
    pendingIndexRef.current = index
    const source = window.matchMedia(MOBILE_SERIES_QUERY).matches
      ? previewImage(item)
      : item.id === 2 && window.matchMedia('(width > 1024px)').matches
        ? '/images/main/mokbuyong-enhanced.png'
        : '/images/main/' + item.image
    let loaded = decodedImagesRef.current.get(source)
    if (!loaded) {
      const image = new Image()
      image.src = source
      loaded = image.decode().then(() => image).catch(error => {
        decodedImagesRef.current.delete(source)
        throw error
      })
      decodedImagesRef.current.set(source, loaded)
    }
    try { await loaded }
    catch {
      if (request === selectionRequestRef.current) pendingIndexRef.current = null
      return
    }
    if (request !== selectionRequestRef.current) return
    const update = async () => {
      if (request !== selectionRequestRef.current) return
      flushSync(() => setActiveIndex(index))
      pendingIndexRef.current = null
      await mainImageRef.current?.decode().catch(() => {})
    }
    if (
      !document.startViewTransition ||
      !CSS.supports('selector(:active-view-transition-type(design-story-slide))') ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      await update()
      return
    }
    const transition = document.startViewTransition({ types: ['design-story-slide'], update })
    // A newer navigation may skip this transition; its decoded image is still committed safely.
    transition.ready.catch(() => {})
  }

  const moveSeries = (direction) => {
    if (window.matchMedia(MOBILE_SERIES_QUERY).matches) {
      moveMobileSeries(direction)
      return
    }
    selectSeries((index) => (index + direction + items.length) % items.length)
  }

  return (
    <section className="design-story" data-active-tab={activeTab}>

      {/* 상단 타이틀 */}
      <StoryIntro className="design-story__header">

        <StoryTitle>Design Story</StoryTitle>

        <h3 className="design-story__heading">
          식탁 위로 이어지는 미감
        </h3>

        <p className="design-story__description">
          광주요는 한국의 미학을 계승하며 아름다움과 쓰임을 담은 그릇을 만듭니다.<br />{' '}
          감각적인 디자인으로 일상의 품격을 높이고, 우리 식탁의 맛과 멋을 전합니다.
        </p>

      </StoryIntro>

      <div className="design-story__inner">

        {/* 클래식 / 모던 탭 */}
        <div className="design-story__tabs">

          <button
            type="button"
            className={`design-story__tab ${
              activeTab === 'classic' ? 'is-active' : ''
            }`}
            aria-pressed={activeTab === 'classic'}
            onClick={() => handleTabChange('classic')}
          >
            클래식
          </button>

          <button
            type="button"
            className={`design-story__tab ${
              activeTab === 'modern' ? 'is-active' : ''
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
              ref={carouselRef}
              className="design-story__main-image"
              data-swipe-guide={guideInView && !interactedTabs[activeTab]}
              onPointerDown={(event) => {
                if (mobileAnimatingRef.current || !window.matchMedia(MOBILE_SERIES_QUERY).matches || event.button !== 0 || event.isPrimary === false || event.target.closest('button')) return
                swipeStartRef.current = { x: event.clientX, y: event.clientY, pointerId: event.pointerId }
                event.currentTarget.setPointerCapture(event.pointerId)
              }}
              onPointerMove={(event) => {
                const start = swipeStartRef.current
                if (!start || start.pointerId !== event.pointerId) return
                const distanceX = event.clientX - start.x
                const distanceY = event.clientY - start.y
                if (Math.abs(distanceX) <= 8 || Math.abs(distanceX) <= Math.abs(distanceY)) return
                markMobileInteraction()
                const limit = event.currentTarget.clientWidth * SERIES_SLIDE_STEP
                const offset = Math.max(-limit, Math.min(limit, distanceX))
                event.currentTarget.dataset.dragging = 'true'
                event.currentTarget.style.setProperty('--series-track-offset', offset + 'px')
              }}
              onPointerCancel={(event) => {
                swipeStartRef.current = null
                if (event.currentTarget.dataset.dragging === 'true') moveMobileSeries(0)
                else if (!mobileAnimatingRef.current) clearSeriesDrag(event.currentTarget)
              }}
              onLostPointerCapture={(event) => {
                if (!swipeStartRef.current) return
                swipeStartRef.current = null
                if (event.currentTarget.dataset.dragging === 'true') moveMobileSeries(0)
                else if (!mobileAnimatingRef.current) clearSeriesDrag(event.currentTarget)
              }}
              onPointerUp={(event) => {
                const start = swipeStartRef.current
                swipeStartRef.current = null
                if (!start || start.pointerId !== event.pointerId) return
                const direction = getSeriesSwipeDirection(start, { x: event.clientX, y: event.clientY })
                if (direction) moveSeries(direction)
                else if (event.currentTarget.dataset.dragging === 'true') moveMobileSeries(0)
                else clearSeriesDrag(event.currentTarget)
              }}
            >
              <div className="design-story__mobile-carousel">
                <div className="design-story__mobile-track" onTransitionEnd={finishMobileSlide} aria-hidden="true">
                  {mobileSlides.map(({ item, slot }) => (
                    <div key={item.id} className={`design-story__mobile-slide design-story__image-layer${item.id === 1 ? ' design-story__image-layer--heritage' : ''}`} data-series-id={item.id} style={{ '--series-slot': slot }}>
                      <img src={previewImage(item)} alt="" draggable={false} />
                    </div>
                  ))}
                </div>
                {!interactedTabs[activeTab] && (
                  <img key={activeTab} className="design-story__swipe-hint" src="/images/main/design-story-mobile/swipe.svg" alt="" aria-hidden="true" />
                )}
                <button type="button" className="design-story__mobile-arrow design-story__mobile-arrow--previous" onClick={() => moveSeries(-1)} aria-label="이전 시리즈">
                  <img src="/images/main/design-story-mobile/arrow.svg" alt="" />
                </button>
                <button type="button" className="design-story__mobile-arrow design-story__mobile-arrow--next" onClick={() => moveSeries(1)} aria-label="다음 시리즈">
                  <img src="/images/main/design-story-mobile/arrow.svg" alt="" />
                </button>
              </div>
              <div data-series-id={activeItem.id} className={`design-story__image-layer${activeItem.image === 'heritage.png' ? ' design-story__image-layer--heritage' : ''}`}>
                <picture>
                  <source media="(width < 744px)" srcSet={previewImage(activeItem)} />
                  {activeItem.id === 2 && <source media="(width > 1024px)" srcSet="/images/main/mokbuyong-enhanced.png" />}
                  <img ref={mainImageRef} src={`/images/main/${activeItem.image}`} alt={activeItem.name} />
                </picture>
              </div>
            </div>

            {/* 오른쪽 콘텐츠 */}
            <div className="design-story__detail">

              <div className="design-story__text" aria-live="polite" aria-atomic="true">

                <h4 className="design-story__subtitle">
                  {String(activeIndex + 1).padStart(2, '0')}.
                  {' '}{activeItem.name}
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

                    <span className="design-story__product-label">
                      {String(item.index + 1).padStart(2, '0')}.
                      {item.name}
                    </span>

                  </button>
                ))}

                {items.length > 1 && (
                  <>
                  <button
                    type="button"
                    className="design-story__next design-story__previous"
                    onClick={() => moveSeries(-1)}
                    aria-label="이전 시리즈"
                  >
                    <picture>
                      <source media="(min-width: 1440px)" srcSet="/images/main/design-story-arrow.svg" />
                      <img src="/images/icon/design-next.svg" alt="" />
                    </picture>
                  </button>
                  <button
                    type="button"
                    className="design-story__next"
                    onClick={() => moveSeries(1)}
                    aria-label="다음 시리즈"
                  >
                    <picture>
                      <source media="(min-width: 1440px)" srcSet="/images/main/design-story-arrow.svg" />
                      <img src="/images/icon/design-next.svg" alt="" />
                    </picture>
                  </button>
                  </>
                )}

              </div>

              {catalog && (
                <Link
                  className="design-story__more"
                  to={`/products/collection/${catalog.slug}`}
                >
                  <RollingText>더보기</RollingText>
                  <picture>
                    {activeItem.id === 1 && <source media="(min-width: 1440px)" srcSet="/images/main/design-story-plus.svg" />}
                    <source media="(width < 744px)" srcSet="/images/main/design-story-mobile/plus.svg" />
                    <img src="/images/icon/review-plus.svg" alt="" width={16} height={16} />
                  </picture>
                </Link>
              )}

            </div>

          </div>
        ) : (
          <div className="design-story__empty">
            등록된 시리즈가 없습니다.
          </div>
        )}

      </div>

      {/* 선택한 시리즈 상품 목록 */}
      {catalog && (
        <ul
          id={`design-story-${catalog.slug}-catalog`}
          className="design-story__heritage-catalog"
          aria-label={`${activeItem.name} 상품`}
        >
          {catalog.products.map(({ productId, name, image, price, soldOut, hasColorSwatches, topCrop }) => (
            <li
              key={image}
              className="design-story__catalog-item"
            >
              <Link className="design-story__catalog-link" to={`/products/detail/${productId}`}>
                <div
                  className="design-story__catalog-image"
                  style={topCrop === undefined ? undefined : { '--catalog-image-top-crop': `-${topCrop}%` }}
                >
                  <img
                    src={image.startsWith('/') ? image : `/images/main/${catalog.slug}-products/${image}`}
                    data-color-swatches={hasColorSwatches || undefined}
                    alt=""
                    width={500}
                    height={500}
                    loading="lazy"
                  />
                </div>

                <p className="design-story__catalog-name">
                  {catalog.slug === 'heritage' && productId === 6780 ? (
                    <>
                      <span className="design-story__desktop-copy">{name}</span>
                      <span className="design-story__mobile-copy">{'헤리티지 목단 현玄 커피잔 2조 세트 (4p)+오동나무\n케이스 (잔 8.8cm·받침 13.2cm)'}</span>
                    </>
                  ) : name}
                </p>
              </Link>

              <p className="design-story__catalog-price">
                {price}
              </p>

              {(soldOut || catalog.slug === 'heritage') && (
                <div className="design-story__catalog-badges">
                  {soldOut && <span className="design-story__catalog-status">일시품절</span>}
                  {catalog.slug === 'heritage' && <span className="design-story__catalog-colors">+4Colors</span>}
                </div>
              )}

            </li>
          ))}
        </ul>
      )}

    </section>
  )
}
