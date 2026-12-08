const journal = '/images/brand/journal/'
const news = '/images/brand/news/'

export const journalDetails = [
  {
    id: 'wolbaek',
    category: 'DESIGN',
    title: '월백, 달빛을 닮은 흰 그릇',
    subtitle: '순백과 은은한 반무광의 감각',
    layout: 'editorial',

    sections: [
      {
        images: [journal + 'wolbaek-01.png'],
        size: 'square',
        title: '01. 완벽하지 않은 표면에서 발견한 아름다움',
        paragraphs: [
          '2010년 소개된 월백은 유약이 충분히 녹지 않았던 과거의 소성 결과를 디자인의 새로운 가능성으로 바라본 시리즈입니다. 은은한 표면은 빛을 부드럽게 받아들이며, 담긴 음식의 색과 형태를 자연스럽게 살려줍니다.',
          '달항아리를 떠올리게 하는 둥근 조형과 흰빛의 여운은 한국 백자의 미감을 일상의 식기로 경험하게 합니다.',
        ],
      },
      {
        images: [
          journal + 'wolbaek-02.png',
          journal + 'wolbaek-03.png',
        ],
        size: 'square',
        title: '02. 백자의 미감, 오늘의 식탁으로',
        paragraphs: [
          '흰 그릇은 식탁에 놓인 음식의 색을 살리고 다른 기물과 자연스럽게 어우러집니다. 월백의 절제된 형태와 은은한 표면은 매일의 식사에서도 도자의 감각을 발견하도록 제안합니다.',
        ],
      },
    ],

    productLink: {
      label: '월백 시리즈 제품 만나보기',
      to: '/products/collection/wolbaek',
    },
  },
]

export const newsDetails = [
  {
    id: 'popup',
    productLink: { label: '담 시리즈 만나보기', to: '/products/collection/dam' },
    category: 'POP-UP · COLLABORATION',
    title: '결, 그리고 쓰임',
    subtitle: '광주요와 세 도예 작가의 만남',
    date: '2026.10.30 보도',

    sections: [
      {
        images: [news + 'popup-01.png'],
        size: 'landscape',
        title: '광주요 담 시리즈와 새로운 조형의 만남',
        paragraphs: [
          '신세계백화점 강남점 9층에서 열린 팝업은 광주요의 담 시리즈와 박이름·오선주·이여령 작가의 작품을 함께 소개했습니다. 도자기의 전통적인 형태와 현대 작가들의 서로 다른 감각을 비교하며 일상 속 공예의 가능성을 살펴보는 자리였습니다.',
        ],
      },
      {
        heading: '세 작가, 세 가지 감각',
        images: [
          news + 'popup-02.png',
          news + 'popup-03.png',
          news + 'popup-04.png',
        ],
        size: 'artist',
        captions: [
          {
            title: '박이름',
            description: '직접 배합한 흙과 익숙한 사물의 새로운 쓰임',
          },
          {
            title: '오선주',
            description: '일상에서 얻은 색감과 부드러운 표면 질감',
          },
          {
            title: '이여령',
            description: '이중 구조를 통한 볼륨과 유연한 실루엣',
          },
        ],
      },
    ],

    event: {
      title: '행사 정보',
      items: [
        ['장소', '신세계백화점 강남점 9층 팝업존'],
        ['구분', '팝업스토어 · 작가 협업'],
      ],
    },
  },

  {
    id: 'deus',
    productLink: { label: '관련 잔 시리즈 만나보기', to: '/products/cup-series' },
    category: 'COLLABORATION',
    title: '데우스와 광주요, 시작을 알리는 소리',
    subtitle: 'A Small Sound for Luck on the Road.',
    date: '2026.04.20 출시',

    sections: [
      {
        images: [news + 'deus-01.png'],
        size: 'portrait',
        caption: '데우스 × 광주요 협업 보도자료 이미지',
        title: '전통 도자와 자유로운 감각의 만남',
        paragraphs: [
          '데우스 엑스 마키나 코리아와 광주요가 소리잔을 새롭게 해석했습니다. 한국 전통 잔의 곡선과 여백에 데우스의 그래픽을 더한 한정판으로, 소리와 조형의 경험을 함께 제안합니다.',
        ],
      },
      {
        images: [news + 'deus-02.png'],
        size: 'wide',
        caption: '데우스 × 광주요 협업 보도자료 이미지',
        title: '일상에 작은 행운을 전하는 잔',
        paragraphs: [
          '소리잔은 움직일 때 맑은 소리를 내는 기물입니다. 데우스는 이 소리를 새로운 출발의 상징으로 해석했습니다.',
          '협업 제품은 2026년 4월 20일 출시되었습니다.',
        ],
      },
    ],

    source: '데우스코리아 공식 제품 소개 · 한국섬유신문 2026.04.15',
  },

  {
    id: 'hangyeol',
    category: 'PRODUCT · COLLABORATION',
    title: '한결, 자연의 결을 담은 식탁',
    subtitle: '광주요 × 뿌리온더플레이트',
    date: '2024.11 / 한결 출시 기념 협업',

    sections: [
      {
        images: [news + 'hangyeol-01.png'],
        size: 'portrait',
        title: '삼베의 결에서 시작된 한결',
        paragraphs: [
          '한결은 한국 전통 직물 삼베의 고유한 아름다움을 식기에 담았습니다. 가로와 세로로 교차하는 섬세한 결은 옷감에 스치는 듯한 감촉을 전하며, 자연과 조화를 이루는 건강하고 균형 잡힌 식탁을 제안합니다.',
        ],
      },
      {
        images: [
          news + 'hangyeol-02.png',
          news + 'hangyeol-03.png',
          news + 'hangyeol-04.png',
        ],
        size: 'portrait-grid',
        title: '자연의 풍미를 담아내는 특별한 협업',
        paragraphs: [
          '한결 출시를 기념해 식물성 재료의 풍미를 살린 건강하고 맛있는 요리를 연구하는 크리에이티브 푸드 스튜디오 뿌리온더플레이트와 협업했습니다. 자연의 결을 담은 그릇과 식물성 요리가 만나 여유와 건강이 깃든 식탁을 완성합니다.',
        ],
      },
      {
        images: [
          news + 'hangyeol-05.png',
          news + 'hangyeol-06.png',
        ],
        size: 'square',
        title: '한결과 함께하는 슬로우 라이프',
        paragraphs: [
          '출시 당시에는 삼베주머니와 뿌리온더플레이트의 스페셜 레시피카드를 특별 구매 혜택으로 선보였습니다.',
          '일상 속 작은 여유와 자연을 가까이하는 식사 시간을 제안합니다.',
        ],
      },
    ],

    collection: {
      image: news + 'hangyeol-07.png',
      title: '한결 시리즈',
      description: '삼베의 섬세한 결을 담은 일상의 식기.',
      to: '/products/collection/hangyeol',
    },

    source: '광주요 한결 출시 및 협업 소개 자료',
  },

  {
    id: 'blackwhite',
    category: 'MEDIA',
    title: '흑백요리사 속 광주요 담 시리즈',
    subtitle: '요리의 색과 이야기를 담아내는 한국 도자.',
    date: '2024.10 보도',

    sections: [
      {
        images: [news + 'blackwhite-01.png'],
        size: 'portrait',
        title: '요리의 마지막 순간을 함께한 그릇',
        paragraphs: [
          '넷플릭스 예능 《흑백요리사: 요리 계급 전쟁》에서 광주요의 담 시리즈가 협찬 식기로 사용되었습니다.',
          '완성된 요리를 심사위원에게 전달하는 장면에서 음식이 지닌 색과 형태를 돋보이게 했습니다.',
        ],
      },
      {
        images: [news + 'blackwhite-02.png'],
        size: 'wide',
        title: '담백한 형태가 전하는 여백',
        paragraphs: [
          '한국의 사발 형태와 물레의 결을 살린 담 시리즈는 요리를 담는 그릇의 기본적인 역할에 집중합니다.',
          '절제된 디자인으로 일상 식탁에서도 음식과 자연스럽게 어우러집니다.',
        ],
      },
    ],

    collection: {
      image: news + 'blackwhite-03.png',
      title: '담 시리즈',
      description: '음식의 색과 형태를 살리는 절제된 디자인.',
      to: '/products/collection/dam',
    },

    source: '월간도예 2024.11.04',
  },
]

// 추가 journal 상세 콘텐츠
journalDetails.push(...[
  {
    "id": "surface",
    "category": "CRAFT",
    "title": "흙에서 피어난 우리의 빛깔",
    "subtitle": "흙과 유약, 불이 빚어낸 자연의 색",
    "sections": [
      {
        "images": [
          journal + "surface-01.png"
        ],
        "size": "square",
        "title": "01. 자연에서 시작되는 도자의 색",
        "paragraphs": [
          "도자기의 색은 흙이 지닌 고유한 성질과 유약, 가마 속 온도가 만나 완성됩니다. 자연에서 얻은 재료는 불을 통과하며 저마다의 깊이와 표정을 만들어냅니다.",
          "은은한 흰빛부터 차분한 녹빛까지, 자연을 닮은 색은 한국 도자가 지닌 편안한 아름다움을 전합니다."
        ]
      },
      {
        "images": [
          journal + "surface-02.png",
          journal + "surface-03.png",
          journal + "surface-04.png"
        ],
        "size": "square",
        "title": "02. 같은 형태, 서로 다른 표정",
        "paragraphs": [
          "같은 형태의 그릇도 유약의 흐름과 소성 환경에 따라 조금씩 다른 표면을 갖습니다. 미세한 색의 차이와 자연스러운 질감은 도자기를 사용하는 순간마다 새로운 감각을 발견하게 합니다."
        ]
      }
    ],
    "layout": "editorial",
    "productLink": {
      "label": "광주요 브랜드 이야기 만나보기",
      "to": "/brand/about"
    }
  },
  {
    "id": "living",
    "category": "LIVING",
    "title": "한 잔에 깃든 우리의 풍류",
    "subtitle": "잔을 채우고 마음을 나누는 시간",
    "sections": [
      {
        "images": [
          journal + "living-01.png"
        ],
        "size": "square",
        "title": "01. 마음을 나누는 그릇",
        "paragraphs": [
          "우리의 음주 문화에는 술을 마시는 행위를 넘어 서로의 안부를 묻고 마음을 나누는 정서가 담겨 있습니다. 술을 따르는 주병과 손에 쥐는 작은 잔은 함께하는 시간을 더욱 특별하게 만들어줍니다."
        ]
      },
      {
        "images": [
          journal + "living-02.png",
          journal + "living-03.png"
        ],
        "size": "square",
        "title": "02. 오늘의 일상으로 이어지는 풍류",
        "paragraphs": [
          "손에 닿는 도자의 감촉과 잔이 부딪히는 맑은 소리, 천천히 술을 따르는 순간. 작은 기물들이 만들어내는 감각은 평범한 일상에 여유를 더합니다.",
          "전통 주기의 아름다움을 오늘의 생활 속에서 경험해 보세요."
        ]
      }
    ],
    "layout": "editorial",
    "productLink": {
      "label": "다기·주기 만나보기",
      "to": "/products/tea-set"
    }
  },
  {
    "id": 1,
    "category": "DESIGN",
    "title": "소리잔, 한 잔에 담긴 울림",
    "subtitle": "손끝에서 시작되는 맑고 청아한 소리",
    "sections": [
      {
        "images": [
          journal + "sorijan-01.png"
        ],
        "size": "square",
        "title": "01. 전통의 마상배에서 시작된 이야기",
        "paragraphs": [
          "광주요 소리잔은 전통 기물인 마상배에서 영감을 받아 탄생했습니다. 잔의 내부에 작은 도자기 구슬을 담아 움직일 때마다 맑은 울림이 전해지도록 디자인했습니다.",
          "전통 잔의 조형에 소리라는 감각을 더해 보는 즐거움과 사용하는 즐거움을 함께 선사합니다."
        ]
      },
      {
        "images": [
          journal + "sorijan-02.png",
          journal + "sorijan-03.png"
        ],
        "size": "square",
        "title": "02. 소리와 함께 즐기는 일상의 순간",
        "paragraphs": [
          "술뿐만 아니라 차와 음료, 작은 디저트를 담는 그릇으로도 활용할 수 있는 소리잔. 잔을 들고 내려놓는 작은 움직임에도 은은한 소리가 더해집니다.",
          "일상 속 익숙한 행위를 새로운 감각으로 경험하게 하는 광주요의 디자인입니다."
        ]
      }
    ],
    "layout": "editorial",
    "productLink": {
      "label": "미 시리즈 소리잔 만나보기",
      "to": "/products/detail/8134"
    }
  },
  {
    "id": 2,
    "category": "DESIGN",
    "title": "한결, 삼베의 결을 담다",
    "subtitle": "전통 직물의 섬세한 감각을 오늘의 식탁으로",
    "sections": [
      {
        "images": [
          journal + "hangyeol-01.png"
        ],
        "size": "square",
        "title": "01. 직물에서 발견한 새로운 질감",
        "paragraphs": [
          "한결 시리즈는 한국의 전통 직물인 삼베에서 디자인의 영감을 얻었습니다. 안동 삼베의 촘촘하고 섬세한 조직을 도자기 표면에 옮겨 직물과 도자가 만나는 새로운 감각을 완성했습니다."
        ]
      },
      {
        "images": [
          journal + "hangyeol-02.png",
          journal + "hangyeol-03.png"
        ],
        "size": "square",
        "title": "02. 손끝으로 느끼는 자연의 결",
        "paragraphs": [
          "절제된 형태 위에 자리한 삼베의 질감은 한결에 담백하면서도 따뜻한 인상을 더합니다. 음식을 담는 순간뿐만 아니라 그릇을 손에 쥐고 사용하는 과정에서도 도자의 아름다움을 느낄 수 있습니다."
        ]
      }
    ],
    "layout": "editorial",
    "productLink": {
      "label": "한결 시리즈 만나보기",
      "to": "/products/collection/hangyeol"
    }
  },
  {
    "id": 3,
    "category": "DESIGN",
    "title": "구슬잔, 작은 구슬의 즐거움",
    "subtitle": "일상에 더해지는 작은 감각의 발견",
    "sections": [
      {
        "images": [
          journal + "bead-01.png"
        ],
        "size": "square",
        "title": "01. 작은 움직임이 만드는 즐거움",
        "paragraphs": [
          "구슬잔은 도자기 구슬이 움직이며 만들어내는 청아한 소리를 통해 기물을 사용하는 즐거움을 전합니다. 눈으로 감상하는 색과 형태, 손에 닿는 감촉에 소리의 경험을 더했습니다."
        ]
      },
      {
        "images": [
          journal + "bead-02.png",
          journal + "bead-03.png"
        ],
        "size": "square",
        "title": "02. 취향에 따라 완성하는 나만의 시간",
        "paragraphs": [
          "차분한 색부터 밝고 경쾌한 색까지, 서로 다른 구슬잔을 조합하면 식탁 위에 작은 변화가 생깁니다. 한 모금의 음료를 즐기는 순간부터 소중한 사람과 잔을 나누는 시간까지, 일상 속 소소한 즐거움을 발견해 보세요."
        ]
      },
      {
        images: [],
        layout: 'default',
        title: '03. 함께하는 순간을 채우는 작은 울림',
        paragraphs: [
          '서로 다른 빛깔의 구슬잔을 고르고 음료를 나누는 시간. 잔의 움직임에서 전해지는 작은 울림은 함께하는 순간에 특별한 감각을 더합니다.',
          '일상의 식탁부터 소중한 사람을 위한 선물까지, 구슬잔은 평범한 순간을 기분 좋은 기억으로 바꾸어 줍니다.',
        ],
      },
    ],
    "layout": "editorial",
    "productLink": {
      "label": "미 시리즈 구슬잔 2P 만나보기",
      "to": "/products/detail/8169"
    }
  },
  {
    "id": 4,
    "category": "DESIGN",
    "title": "미각, 선과 면의 아름다움",
    "subtitle": "절제된 조형이 만들어내는 깊이",
    "sections": [
      {
        "images": [
          journal + "migak-01.png"
        ],
        "size": "square",
        "title": "01. 단정한 선이 만드는 조형",
        "paragraphs": [
          "미각 시리즈는 도자기의 형태를 이루는 선과 면의 관계에 주목합니다. 단정하게 이어지는 윤곽과 빛에 따라 달라지는 표면은 간결한 조형 속에서도 풍부한 표정을 보여줍니다."
        ]
      },
      {
        "images": [
          journal + "migak-02.png",
          journal + "migak-03.png"
        ],
        "size": "square",
        "title": "02. 음식의 아름다움을 살리는 여백",
        "paragraphs": [
          "담백한 디자인은 음식의 색과 형태가 자연스럽게 드러나도록 돕습니다. 서로 다른 형태의 기물을 함께 배치하면 정돈된 식탁 위에 조형적인 리듬이 만들어집니다."
        ]
      }
    ],
    "layout": "editorial",
    "productLink": {
      "label": "미각 시리즈 만나보기",
      "to": "/products/collection/migak"
    }
  },
  {
    "id": 5,
    "category": "DESIGN",
    "title": "백합, 자연에서 얻은 곡선",
    "subtitle": "부드러운 곡선에 담긴 자연의 아름다움",
    "sections": [
      {
        "images": [
          journal + "lily-01.png"
        ],
        "size": "square",
        "title": "01. 백합 조개의 섬세한 형태",
        "paragraphs": [
          "백합 시리즈의 조개껍데기를 연상시키는 섬세한 조형은 단정한 도자기 위에 은은한 리듬을 만들어냅니다. 자연에서 발견한 아름다움을 일상의 기물로 옮겨낸 듯한 디자인입니다."
        ]
      },
      {
        "images": [
          journal + "lily-02.png",
          journal + "lily-03.png"
        ],
        "size": "square",
        "title": "02. 식탁 위에 피어나는 부드러운 감각",
        "paragraphs": [
          "부드럽게 이어지는 곡선과 섬세한 표면은 음식과 자연스럽게 어우러집니다. 같은 색의 그릇을 함께 놓아도 형태와 빛의 변화가 식탁에 풍성함을 더합니다."
        ]
      }
    ],
    "layout": "editorial",
    "productLink": {
      "label": "백합 시리즈 만나보기",
      "to": "/products/collection/baekhap"
    }
  },
  {
    "id": 6,
    "category": "CRAFT",
    "title": "흙과 손, 불이 만드는 깊이",
    "subtitle": "하나의 그릇이 완성되기까지",
    "sections": [
      {
        "images": [
          journal + "craft-01.png"
        ],
        "size": "square",
        "title": "01. 흙에 형태를 부여하는 손길",
        "paragraphs": [
          "도자기의 시작은 흙을 준비하고 형태를 만드는 일에서 출발합니다. 장인은 재료의 성질을 살피며 그릇의 두께와 균형, 곡선을 섬세하게 다듬습니다."
        ]
      },
      {
        "images": [
          journal + "craft-02.png",
          journal + "craft-03.png",
          journal + "craft-04.png"
        ],
        "size": "square",
        "title": "02. 불을 지나 완성되는 아름다움",
        "paragraphs": [
          "성형을 마친 기물은 건조와 소성, 시유 등의 과정을 거치며 단단한 도자기로 완성됩니다. 흙과 유약은 높은 온도 속에서 새로운 색과 질감을 드러냅니다.",
          "완성된 그릇에는 오랜 시간 축적된 기술과 정성이 담겨 있습니다."
        ]
      }
    ],
    "layout": "editorial",
    "productLink": {
      "label": "광주요 브랜드 이야기 만나보기",
      "to": "/brand/about"
    }
  },
  {
    "id": 7,
    "category": "CRAFT",
    "title": "오름가마에 남은 시간",
    "subtitle": "불의 기억을 간직한 전통 장작가마",
    "sections": [
      {
        "images": [
          journal + "kiln-01.png"
        ],
        "size": "square",
        "title": "01. 시간을 이어온 우리의 가마",
        "paragraphs": [
          "이천 수광리 오름가마는 경사를 따라 여러 칸의 가마가 이어진 전통 장작가마입니다. 가마에 남겨진 흔적은 오랜 시간 이어져 온 도자 제작의 역사를 전합니다."
        ]
      },
      {
        "images": [
          journal + "kiln-02.png",
          journal + "kiln-03.png"
        ],
        "size": "square",
        "title": "02. 오늘도 이어지는 불의 기록",
        "paragraphs": [
          "광주요는 수광리 등요제를 통해 전통 장작가마의 소성 방식을 이어가고 있습니다. 흙과 불이 만나 만들어내는 색과 질감은 전통 도자의 아름다움을 새롭게 발견하게 합니다."
        ]
      }
    ],
    "layout": "editorial",
    "productLink": {
      "label": "광주요 브랜드 이야기 만나보기",
      "to": "/brand/about"
    }
  },
  {
    "id": 8,
    "category": "LIVING",
    "title": "그릇으로 완성하는 우리 식탁",
    "subtitle": "일상의 식사에 더하는 자연스러운 아름다움",
    "sections": [
      {
        "images": [
          journal + "table-01.png"
        ],
        "size": "square",
        "title": "01. 음식과 그릇이 어우러지는 순간",
        "paragraphs": [
          "그릇은 음식을 담는 도구이자 식탁의 분위기를 완성하는 중요한 요소입니다. 음식의 색과 질감에 어울리는 기물을 선택하는 것만으로도 일상의 식사가 한층 풍성해집니다."
        ]
      },
      {
        "images": [
          journal + "table-02.png",
          journal + "table-03.png",
          journal + "table-04.png"
        ],
        "size": "square",
        "title": "02. 나만의 취향을 담은 식탁",
        "paragraphs": [
          "모든 그릇을 같은 시리즈로 맞추기보다 색과 질감이 어울리는 기물을 자유롭게 조합해 보세요. 혼자 즐기는 간단한 식사부터 소중한 사람과 함께하는 특별한 자리까지, 자신의 생활 방식에 맞는 식탁을 만들어가는 즐거움을 제안합니다."
        ]
      }
    ],
    "layout": "editorial",
    "productLink": {
      "label": "그릇세트 만나보기",
      "to": "/products/dinnerware-set"
    }
  },
  {
    "id": 9,
    "category": "DESIGN",
    "title": "산수화, 식탁 위에 펼쳐진 풍경",
    "subtitle": "산과 능선의 아름다움을 담은 그릇",
    "sections": [
      {
        "images": [
          journal + "landscape-01.png"
        ],
        "size": "square",
        "title": "01. 이천의 풍경에서 발견한 형태",
        "paragraphs": [
          "광주요와 도예가 샘정이 함께 선보인 산수화 시리즈는 경기도 이천의 산 지형에서 영감을 받았습니다. 자연스럽게 이어지는 비정형의 곡선은 산의 능선을 연상시킵니다."
        ]
      },
      {
        "images": [
          journal + "landscape-02.png",
          journal + "landscape-03.png"
        ],
        "size": "square",
        "title": "02. 한 폭의 산수화가 되는 식탁",
        "paragraphs": [
          "크기가 서로 다른 기물을 겹쳐 놓으면 산의 높낮이를 표현하는 등고선과 같은 형태가 만들어집니다. 유려한 곡선과 차분한 색감은 음식과 조화를 이루며 식탁 위에 하나의 풍경을 완성합니다."
        ]
      }
    ],
    "layout": "editorial",
    "productLink": {
      "label": "광주요 제품 만나보기",
      "to": "/products"
    }
  }
])


// 추가 news 상세 콘텐츠
newsDetails.push(...[
  {
    "id": "pangyo",
    "category": "STORE",
    "title": "광주요 크래프트, 공예의 가치를 만나는 공간",
    "subtitle": "현대백화점 판교점에서 만나는 새로운 광주요",
    "sections": [
      {
        "images": [
          news + "pangyo-01.png"
        ],
        "size": "landscape",
        "title": "공예와 일상이 만나는 새로운 공간",
        "paragraphs": [
          "광주요는 현대백화점 판교점에 공예 특화 매장인 광주요 크래프트를 열었습니다. 다양한 작가와 함께한 수공예 작품을 소개하는 공간입니다."
        ]
      },
      {
        "images": [
          news + "pangyo-02.png",
          news + "pangyo-03.png"
        ],
        "size": "square",
        "title": "전통의 상징을 담은 공간 디자인",
        "paragraphs": [
          "오름가마와 포도문을 공간에 반영해 브랜드의 역사와 공예의 가치를 전합니다."
        ]
      },
      {
        "images": [
          news + "pangyo-04.png"
        ],
        "size": "wide",
        "title": "판교점에서 만나는 특별한 기물",
        "paragraphs": [
          "매장 전용 한정 수공예품을 선보이며 도자를 가까이에서 경험하는 기회를 마련했습니다."
        ]
      }
    ],
    "date": "2026.10.02 보도",
    "source": "서울신문 · 한국일보 2026.10.02",
    "event": {
      "title": "매장 정보",
      "items": [
        [
          "장소",
          "현대백화점 판교점"
        ],
        [
          "구분",
          "공예 특화 매장 · 작가 협업"
        ],
        [
          "오픈 기념 행사",
          "2026.10.31 종료"
        ]
      ]
    }
  },
  {
    id: 'festival',
    category: 'FESTIVAL',
    title: '2026 광주요 도자축제에 초대합니다',
    subtitle: '도자의 아름다움을 발견하고 일상의 즐거움을 나누는 시간',
    date: '2026.04.10 개최 안내',

    sections: [
      {
        images: [news + 'festival-01.png'],
        size: 'wide',
        title: '도자와 함께하는 특별한 봄',
        paragraphs: [
          '다가오는 4월 23일부터 27일까지, 광주요 도자축제가 열립니다. 다양한 도자 제품과 체험 프로그램을 통해 우리 도자의 아름다움을 가까이에서 만나보세요.',
          '광주요 이천센터점과 한남점, 주요 백화점 매장에서 함께 진행되는 이번 축제에 여러분을 초대합니다.',
        ],
      },
      {
        images: [
          news + 'festival-02.png',
          news + 'festival-03.png',
          news + 'festival-04.png',
        ],
        size: 'original',
        title: '특별한 혜택과 다채로운 경험',
        paragraphs: [
          '다가오는 가정의 달을 맞아 광주요의 인기 시리즈와 선물용 세트, 단종 예정 제품을 특별한 혜택으로 선보입니다.',
          '이천센터점에서는 도자기 만들기와 소리잔 드로잉 등 직접 참여할 수 있는 프로그램도 마련됩니다. 나만의 그릇을 완성하며 도자와 함께하는 특별한 시간을 경험해 보세요.',
        ],
      },
    ],

    event: {
      title: '행사 정보',
      items: [
        ['기간', '2026.04.23 ~ 04.27'],
        ['장소', '광주요 이천센터점, 한남점 및 일부 백화점 매장'],
        ['내용', '도자기 판매 · 원데이 클래스 · 체험 이벤트'],
        ['신청', '원데이 클래스 사전 예약'],
      ],
    },

    source: '디지털타임스 2026.04.10',
  },
  {
    "id": "arari",
    "category": "STORE",
    "title": "북촌 한옥마을 ‘아라리’ 신규 오픈",
    "subtitle": "전통 한옥에서 만나는 한식 디저트와 도자",
    "sections": [
      {
        "images": [
          news + "arari-01.png",
          news + "arari-02.png",
        ],
        "size": "portrait-grid",
        "title": "수경재에서 만나는 새로운 광주요",
        "paragraphs": [
          "광주요 그룹은 북촌의 한옥 공간 수경재에 한식 디저트 브랜드 아라리와 광주요 북촌점을 선보였습니다. 전통의 미감을 현대적인 감각으로 풀어낸 공간입니다."
        ]
      },
      {
        "images": [
          news + "arari-03.png",
          news + "arari-04.png",
          news + "arari-05.png"
        ],
        "size": "original",
        "title": "계절의 맛을 담은 한식 디저트",
        "paragraphs": [
          "아라리는 작은 일에서 기쁨을 느끼는 마음을 뜻하는 이름입니다. 홍시, 유자, 오미자 등 계절 식재료를 활용한 차와 디저트를 통해 한식의 감각을 일상으로 전합니다."
        ]
      },
      {
        "images": [
          news + "arari-06.png",
          news + "arari-07.png"
        ],
        "size": "original",
        "title": "도자와 취향을 만나는 북촌점",
        "paragraphs": [
          "광주요 북촌점은 대표 도자기와 전통주잔 컬렉션, 북촌 한정 패키지를 소개합니다. 전용 상품과 맞춤형 포장 서비스도 만나볼 수 있습니다."
        ]
      }
    ],
    "date": "2025.05.22 보도",
    "source": "아이즈매거진 · 허유림 2025.05.22",
    "event": {
      "title": "공간 정보",
      "items": [
        [
          "장소",
          "서울 종로구 가회동 31-65 수경재"
        ],
        [
          "구분",
          "한식 디저트 공간 · 플래그십 스토어"
        ]
      ]
    }
  },
  {
    id: 'festival-2022',
    category: 'FESTIVAL',
    title: '2022 수광리 등요제, 다시 피어나는 불의 기억',
    subtitle: '전통 장작가마에서 이어가는 우리 도자의 아름다움',
    date: '2022.05.19 개최 안내',

    sections: [
      {
        images: [news + 'kiln-festival-01.png'],
        size: 'landscape',
        title: '전통의 불을 다시 지피다',
        paragraphs: [
          '광주요는 이천 수광리 오름가마에서 전통 도자의 가치를 이어가는 2022 수광리 등요제를 개최합니다.',
          '오랜 시간 이어져 온 장작가마의 소성 방식을 통해 우리 도자문화의 깊이를 되새기는 자리를 마련합니다.',
        ],
      },
      {
        images: [
          news + 'kiln-festival-02.png',
          news + 'kiln-festival-03.png',
          news + 'kiln-festival-04.png',
        ],
        size: 'portrait-grid',
        title: '일곱 작가가 빚어내는 분청의 아름다움',
        paragraphs: [
          '올해 등요제는 분청화기를 주제로 곽경태, 김대용, 샘정, 윤준호, 이재원, 정영유, 허상욱 작가와 함께합니다.',
          '전통적인 제작 방식과 현대 작가들의 감각이 만나 새로운 조형의 가능성을 선보일 예정입니다. 오름가마에서 완성될 작품들은 7월 분청화기전을 통해 만나보실 수 있습니다.',
        ],
      },
    ],

    event: {
      title: '행사 정보 및 주요 일정',
      items: [
        ['장소', '광주요 이천센터점 수광리 오름가마'],
        ['주제', '분청화기展'],
        ['05.20', '재임 · 가마에 기물 넣기'],
        ['05.27', '다례제 및 소성 시작'],
        ['06.03', '요출 · 완성된 기물 꺼내기'],
        ['전시 기간', '2022.07.06 ~ 07.29'],
        ['전시 장소', '광주요 이천센터점 2층 전시관'],
      ],
    },

    source: '뉴스핌 2022.05.19',
  },
  {
    "id": "bts",
    "category": "COLLABORATION",
    "title": "BTS 홍매화 시리즈",
    "subtitle": "매화 문양으로 만나는 새로운 도자",
    "sections": [
      {
        "images": [
          news + "bts-01.png"
        ],
        "size": "portrait",
        "title": "전통 문양과 새로운 감각의 만남",
        "paragraphs": [
          "BTS 홍매화 시리즈는 매화 문양과 분홍색을 활용한 도자 컬렉션입니다. 전통적인 장식과 현대적인 색감이 어우러집니다."
        ]
      },
      {
        "images": [
          news + "bts-02.png",
          news + "bts-03.png"
        ],
        "size": "square",
        "title": "일상에서 만나는 홍매화",
        "paragraphs": [
          "머그, 평접시, 소리잔과 1인 면기 세트 등 다양한 기물로 구성되어 일상 속에서 컬렉션을 즐길 수 있습니다."
        ]
      }
    ],
    "date": "2019 출시 보도 기준",
    "source": "에너지경제신문, BTS 홍매화 시리즈 출시 보도 (2019년)",
    "productLink": {
      "label": "광주요 제품 만나보기",
      "to": "/products"
    }
  }
])

// 배너 및 카드 순서 정리
const journalOrder = ["surface", "wolbaek", "living", 1, 2, 3, 4, 5, 6, 7, 8, 9]
journalDetails.sort((a, b) => journalOrder.indexOf(a.id) - journalOrder.indexOf(b.id))

// 추가 뉴스 참고 원문
// https://www.seoul.co.kr/news/economy/2026/10/02/20261002500152
// https://www.thefirstmedia.net/news/articleView.html?idxno=197672
// https://www.eyesmag.com/posts/161398/gwangjuyo-bukchon
// https://www.newspim.com/news/view/20220519000552
// https://www.fnnews.com/news/202207040954575876
// https://m.ekn.kr/view.php?key=456298

const newsOrder = ["popup", "pangyo", "deus", "festival", "arari", "hangyeol", "blackwhite", "festival-2022", "bts"]
newsDetails.sort((a, b) => newsOrder.indexOf(a.id) - newsOrder.indexOf(b.id))


// ==========================================
// JOURNAL DETAIL LAYOUT
// ==========================================

const journalLayouts = {
  surface: [
    { size: 'landscape', layout: 'wide' },
    { size: 'portrait-grid', layout: 'wide' },
  ],

  living: [
    { size: 'portrait', layout: 'center' },
    { size: 'landscape', layout: 'default' },
  ],

  // 소리잔
  1: [
    { size: 'square', layout: 'split' },
    { size: 'portrait-grid', layout: 'split-reverse' },
  ],

  // 한결
  2: [
    { size: 'landscape', layout: 'wide' },
    { size: 'square', layout: 'split' },
  ],

  // 구슬잔
  3: [
    { size: 'mosaic', layout: 'wide' },
    { layout: 'default' },
    { layout: 'default' },
  ],

  // 미각
  4: [
    { size: 'portrait-grid', layout: 'wide' },
    { size: 'wide', layout: 'default' },
  ],

  // 백합
  5: [
    { size: 'portrait', layout: 'center' },
    { size: 'landscape', layout: 'narrow' },
  ],

  // 흙과 손, 불이 만드는 깊이
  6: [
    { size: 'landscape', layout: 'wide' },
    { size: 'portrait-grid', layout: 'wide' },
  ],

  // 오름가마
  7: [
    { size: 'landscape', layout: 'wide' },
    { size: 'portrait-grid', layout: 'split-reverse' },
  ],

  // 우리 식탁
  8: [
    { size: 'wide', layout: 'wide' },
    { size: 'mosaic', layout: 'wide' },
  ],

  // 산수화
  9: [
    { size: 'staggered', layout: 'wide' },
    { size: 'portrait', layout: 'split-reverse' },
  ],
}

journalDetails.forEach(item => {
  const layouts = journalLayouts[item.id]

  if (!layouts) return

  // 구슬잔: 이미지 3장을 하나의 비대칭 갤러리로 구성
  if (item.id === 3) {
    item.sections[0].images = [
      ...item.sections[0].images,
      ...item.sections[1].images,
    ]

    item.sections[1].images = []
  }

  // 미각, 산수화: 첫 번째 영역에 이미지 2장 배치
  if (item.id === 4 || item.id === 9) {
    item.sections[0].images = [
      ...item.sections[0].images,
      item.sections[1].images[0],
    ]

    item.sections[1].images =
      item.sections[1].images.slice(1)
  }

  item.sections = item.sections.map((section, i) => ({
    ...section,
    ...(layouts[i] ?? {}),
  }))
})