const seonDinnerSetColors = [
  { name: '연백색', swatch: '#F3F2ED', image: '/images/product/gift/seon-dinner-set-12p/ivory.png' },
  { name: '연하늘색', swatch: '#E6EBE6', image: '/images/product/gift/seon-dinner-set-12p/sky-blue.png' },
  { name: '회청색', swatch: '#CECEC4', image: '/images/product/gift/seon-dinner-set-12p/gray-blue.png' },
]

const seonFourPersonSetColors = [
  { name: '믹스', swatch: 'linear-gradient(90deg, #F3F2ED 0 33%, #E6EBE6 33% 67%, #CECEC4 67% 100%)', image: '/images/product/gift/seon-dinner-set-20p/mixed.png' },
  ...seonDinnerSetColors.map(color => ({
    ...color,
    image: color.image.replace('seon-dinner-set-12p', 'seon-dinner-set-20p'),
  })),
]

const seonBowlSetColors = seonDinnerSetColors.map(color => ({
  ...color,
  image: color.image.replace('seon-dinner-set-12p', 'seon-bowl-set-4p'),
}))

const hangyeolFourPersonSetColors = [
  { name: '믹스', swatch: 'linear-gradient(90deg, #EBEBE0 50%, #D2D8D4 50%)', image: '/images/product/gift/hangyeol-dinner-set-21p/mixed.png' },
  { name: '설백', swatch: '#EBEBE0', image: '/images/product/gift/hangyeol-dinner-set-21p/seolbaek.png' },
  { name: '청백', swatch: '#D2D8D4', image: '/images/product/gift/hangyeol-dinner-set-21p/cheongbaek.png' },
]

const hangyeolDinnerSetColors = [
  { name: '설백', swatch: '#EBEBE0', image: '/images/product/gift/hangyeol-dinner-set-12p/seolbaek.png' },
  { name: '청백', swatch: '#D2D8D4', image: '/images/product/gift/hangyeol-dinner-set-12p/cheongbaek.png' },
]

const hangyeolBowlSetColors = [
  { name: '설백', swatch: '#EBEBE0', image: '/images/product/gift/hangyeol-bowl-set-4p/seolbaek.png' },
  { name: '청백', swatch: '#D2D8D4', image: '/images/product/gift/hangyeol-bowl-set-4p/cheongbaek.png' },
]

const baekhapDeepPlateColors = [
  { name: '백색', swatch: '#ECECEA', image: '/images/product/gift/baekhap-deep-plate-23cm-2p/white.png' },
  { name: '유백색', swatch: '#EAE4D4', image: '/images/product/gift/baekhap-deep-plate-23cm-2p/ivory.png' },
]

const baekhapBowlSetColors = baekhapDeepPlateColors.map(color => ({
  ...color,
  image: color.image.replace('baekhap-deep-plate-23cm-2p', 'baekhap-bowl-set-4p'),
}))

const yeonhwaDeepPlateColors = [
  { name: '설빛', swatch: '#F3F2ED', image: '/images/product/gift/yeonhwa-deep-plate-set-3p/seolbit.png' },
  { name: '홍시', swatch: '#AE5943', image: '/images/product/gift/yeonhwa-deep-plate-set-3p/hongsi.png' },
  { name: '먹빛', swatch: '#404049', image: '/images/product/gift/yeonhwa-deep-plate-set-3p/meokbit.png' },
]

const yeonhwaPlateColors = [
  { name: '흰빛', swatch: '#FDFDFD', image: '/images/product/gift/yeonhwa-plate-set-2p/white.png' },
  { name: '설빛', swatch: '#F3F2ED', image: '/images/product/gift/yeonhwa-plate-set-2p/ivory.png' },
  { name: '홍시', swatch: '#AE5943', image: '/images/product/gift/yeonhwa-plate-set-2p/persimmon.png' },
]

const baekhapMugColors = [
  { name: '백색', swatch: '#ECECEA', image: '/images/product/gift/baekhap-mug-330ml-2p/white.png' },
  { name: '유백색', swatch: '#EAE4D4', image: '/images/product/gift/baekhap-mug-330ml-2p/ivory.png' },
]

const damDinnerSetColors = [
  { name: '믹스', swatch: 'linear-gradient(90deg, #E7E7EB 0 33%, #807F7B 33% 67%, #A8AD93 67% 100%)', file: 'mixed' },
  { name: '담백색', swatch: '#E7E7EB', file: 'damwhite' },
  { name: '담회색', swatch: '#807F7B', file: 'damgray' },
  { name: '담녹색', swatch: '#A8AD93', file: 'damgreen' },
].map(({ name, swatch, file }) => ({
  name,
  swatch,
  image: '/images/product/gift/dam-dinner-set-20p/' + file + '.png',
}))

const yeoulCupColors = [
  { name: '미설 + 미솜 / 하늘색과 아이보리', swatch: 'linear-gradient(90deg, #D6E2E3 50%, #EDE5D1 50%)', file: 'mixed' },
  { name: '미설 / 하늘색', swatch: '#D6E2E3', file: 'miseol' },
  { name: '미솜 / 아이보리빛', swatch: '#EDE5D1', file: 'misom' },
].map(({ name, swatch, file }) => ({
  name,
  swatch,
  image: '/images/product/gift/yeoul-cup-2p/' + file + '.png',
}))

const miSeriesColors = folder => [
  { name: '미설 / 눈꽃빛', swatch: '#F8FAF9', file: 'miseol' },
  { name: '미솜 / 아이보리빛', swatch: '#EDE5D1', file: 'misom' },
  { name: '미송 / 솔빛', swatch: '#A7C9B2', file: 'misong' },
  { name: '미율 / 밤빛', swatch: '#482C20', file: 'miyul' },
].map(({ name, swatch, file }) => ({
  name,
  swatch,
  image: `/images/product/gift/${folder}/${file}.png`,
}))

const damDamsoTallMugColors = [
  { name: '믹스', swatch: 'linear-gradient(90deg, #E0DEDC 50%, #B5B2AB 50%)', image: '/images/product/gift/dam-damso-tall-mug-2p/mixed.png' },
  { name: '담백색', swatch: '#E0DEDC', image: '/images/product/gift/dam-damso-tall-mug-2p/damwhite.png' },
  { name: '담회색', swatch: '#B5B2AB', image: '/images/product/gift/dam-damso-tall-mug-2p/damgray.png' },
]

const damDamsoShortMugColors = [
  { name: '믹스', swatch: 'linear-gradient(90deg, #E0DEDC 50%, #C2C7B7 50%)', image: '/images/product/gift/dam-damso-short-mug-2p/mixed.png' },
  ...damDamsoTallMugColors.slice(1).map(color => ({
    ...color,
    image: color.image.replace('tall-mug', 'short-mug'),
  })),
]

const damSoriCupColors = [
  { name: '담회색', swatch: '#B9B5AF', image: '/images/product/gift/dam-sori-cup-2p/damgray.png' },
  { name: '담녹색', swatch: '#C7CBBE', image: '/images/product/gift/dam-sori-cup-2p/damgreen.png' },
]

const damTwoPersonSetColors = damDinnerSetColors.slice(1).map(color => ({
  ...color,
  image: color.image.replace('dam-dinner-set-20p', 'dam-dinner-set-12p'),
}))

export const giftProducts = [
  {"id":8477,"name":"월백 원호 20cm","price":450000,"image":"/images/product/gift/7.png","colors":4,"purposes":["명절"],"priceGroups":[4]},
  {"id":8478,"name":"월백 원호 30cm","price":1400000,"image":"/images/product/gift/8.png","colors":4,"purposes":["명절"],"priceGroups":[4]},
  {"id":8169,"colorVariants":miSeriesColors('bead-cup-2p'),"name":"미 시리즈 구슬잔 2P","price":34000,"image":"/images/product/gift/9.png","originalPrice":42000,"discount":19,"colors":4,"purposes":["집들이"],"priceGroups":[1]},
  {"id":8168,"name":"미 시리즈 구슬잔 4P","price":68000,"image":"/images/product/gift/10.png","originalPrice":84000,"discount":19,"purposes":["집들이"],"priceGroups":[2]},
  {"id":8133,"colorVariants":miSeriesColors('sori-cup-2p'),"name":"미 시리즈 소리잔 2P","price":35000,"image":"/images/product/gift/11.png","originalPrice":46000,"discount":24,"colors":4,"purposes":["결혼","집들이"],"priceGroups":[1]},
  {"id":8132,"name":"미 시리즈 소리잔 4P","price":70000,"image":"/images/product/gift/12.png","originalPrice":92000,"discount":24,"purposes":["집들이"],"priceGroups":[2]},
  {"id":8139,"colorVariants":damSoriCupColors,"name":"담 시리즈 소리잔 2P","price":35000,"image":"/images/product/gift/13.png","originalPrice":46000,"discount":24,"colors":2,"purposes":["집들이"],"priceGroups":[1]},
  {"id":8308,"name":"귀얄 소리잔 2P","price":76000,"image":"/images/product/gift/14.png","purposes":["집들이","명절"],"priceGroups":[2]},
  {"id":8058,"name":"월백 소리잔 2P","price":36000,"image":"/images/product/gift/15.png"},
  {"id":7830,"name":"[NEW] 미각 설백 복주머니형 2인 다관 세트 (6p)+패키지","price":145000,"image":"/images/product/gift/16.png","originalPrice":177000,"discount":18,"priceGroups":[3]},
  {"id":8422,"name":"미각 사과형 2인 다기 세트 6P","price":145000,"image":"/images/product/gift/17.png","originalPrice":177000,"discount":18,"priceGroups":[3]},
  {"id":8119,"name":"월백 2인 그릇세트 12P","price":294100,"image":"/images/product/gift/18.png","originalPrice":346000,"discount":15,"purposes":["결혼"],"priceGroups":[4]},
  {"id":8141,"colorVariants":damDinnerSetColors,"name":"담 시리즈 4인 그릇세트 20P","price":320800,"image":"/images/product/gift/19.png","originalPrice":401000,"discount":20,"colors":4,"purposes":["결혼"]},
  {"id":8259,"colorVariants":baekhapMugColors,"name":"백합 머그 330ml 2P","price":64000,"image":"/images/product/gift/20.png","colors":2,"priceGroups":[2]},
  {"id":8306,"name":"귀얄 일자 머그 240ml 2P","price":58000,"image":"/images/product/gift/21.png","purposes":["명절"],"priceGroups":[2]},
  {"id":8411,"colorVariants":yeonhwaPlateColors,"name":"연화 접시 세트 2P","price":102000,"image":"/images/product/gift/22.png","colors":3},
  {"id":8414,"colorVariants":yeonhwaDeepPlateColors,"name":"연화 오목 접시 세트 3P","price":167000,"image":"/images/product/gift/23.png","priceGroups":[3]},
  {"id":8321,"name":"귀얄 평접시 + 소리잔 세트 2P","price":77000,"image":"/images/product/gift/24.png","purposes":["명절"],"priceGroups":[2]},
  {"id":8263,"name":"백합 2인 커피잔 세트 2P","price":34000,"image":"/images/product/gift/25.png","priceGroups":[1]},
  {"id":7829,"name":"[NEW] 미각 설백 사과형 커피잔 2조 세트 (4p)+패키지","price":128000,"image":"/images/product/gift/26.png","priceGroups":[3]},
  {"id":8621,"name":"매듭잔 2P","price":39500,"image":"/images/product/gift/catalog-8621.jpg","originalPrice":44000,"discount":10,"purposes":["결혼","집들이"],"priceGroups":[1]},
  {"id":8654,"colorVariants":yeoulCupColors,"name":"미 시리즈 여울잔 2P","price":45900,"image":"/images/product/gift/catalog-8654.jpg","originalPrice":54000,"discount":15,"purposes":["결혼","집들이"],"priceGroups":[1]},
  {"id":8707,"name":"백합 하늘색 커피잔 2P","price":30000,"image":"/images/product/gift/catalog-8707.jpg","priceGroups":[1]},
  {"id":8409,"name":"돋을문 2인 다기 세트 6P","price":130000,"image":"/images/product/gift/catalog-8409.jpg","purposes":["명절"],"priceGroups":[3]},
  {"id":8253,"colorVariants":baekhapDeepPlateColors,"name":"백합 오목 접시 23cm 2P","price":114000,"image":"/images/product/gift/catalog-8253.jpg","priceGroups":[3]},
  {"id":8067,"name":"월백 2인 공기대접 세트 4P","price":102600,"image":"/images/product/gift/catalog-8067.jpg","originalPrice":114000,"discount":10,"priceGroups":[3]},
  {"id":8066,"name":"월백 2인 공기대접 세트 6P (뚜껑 포함)","price":138600,"image":"/images/product/gift/catalog-8066.jpg","originalPrice":154000,"discount":10,"priceGroups":[3]},
  {"id":8394,"colorVariants":hangyeolBowlSetColors,"name":"한결 2인 공기대접 세트 4P","price":124000,"image":"/images/product/gift/catalog-8394.jpg","priceGroups":[3]},
  {"id":8118,"name":"월백 4인 그릇세트 20P","price":507450,"image":"/images/product/gift/catalog-8118.jpg","originalPrice":597000,"discount":15,"purposes":["결혼"],"priceGroups":[4]},
  {"id":8396,"colorVariants":hangyeolDinnerSetColors,"name":"한결 2인 그릇세트 12P","price":343000,"image":"/images/product/gift/catalog-8396.jpg","priceGroups":[4]},
  {"id":8407,"colorVariants":hangyeolFourPersonSetColors,"name":"한결 4인 그릇세트 21P","price":585000,"image":"/images/product/gift/catalog-8407.jpg","purposes":["결혼"],"priceGroups":[4]},
  {"id":8131,"name":"미각 2인 그릇세트 12P","price":259200,"image":"/images/product/gift/catalog-8131.jpg","originalPrice":288000,"discount":10,"purposes":["결혼"],"priceGroups":[4]},
  {"id":8130,"name":"미각 4인 그릇세트 20P","price":453600,"image":"/images/product/gift/catalog-8130.jpg","originalPrice":504000,"discount":10,"priceGroups":[4]},
  {"id":8142,"colorVariants":damTwoPersonSetColors,"name":"담 시리즈 2인 그릇세트 12P","price":224000,"image":"/images/product/gift/catalog-8142.jpg","purposes":["결혼"],"priceGroups":[4]},
  {"id":8659,"colorVariants":seonDinnerSetColors,"name":"선 시리즈 2인 그릇세트 12P","price":280000,"image":"/images/product/gift/catalog-8659.jpg","purposes":["결혼"]},
  {"id":8658,"colorVariants":seonFourPersonSetColors,"name":"선 시리즈 4인 그릇세트 20P","price":486000,"image":"/images/product/gift/catalog-8658.jpg","purposes":["결혼"]},
  {"id":8480,"name":"미각 소리잔 2P","price":59500,"image":"/images/product/gift/catalog-8480.jpg","originalPrice":70000,"discount":15,"purposes":["집들이"],"priceGroups":[2]},
  {"id":8605,"colorVariants":damDamsoTallMugColors,"name":"[선물포장] 담 시리즈 담소 세트 2P (높은 머그)","price":53000,"image":"/images/product/gift/catalog-8605.jpg","purposes":["선물"],"priceGroups":[2]},
  {"id":8604,"colorVariants":damDamsoShortMugColors,"name":"[선물포장] 담 시리즈 담소 세트 2P (낮은 머그)","price":51000,"image":"/images/product/gift/catalog-8604.jpg","purposes":["선물"],"priceGroups":[2]},
  {"id":8002,"name":"청자 음각 목단문 십이지신 호랑이 합 1조","price":490000,"image":"/images/product/gift/catalog-8002.jpg","purposes":["선물"]},
  {"id":7791,"name":"청자 음각 목단문 십이지신 토끼 합 1조","price":490000,"image":"/images/product/gift/catalog-7791.jpg","purposes":["선물"]},
  {"id":7996,"name":"청자 음각 목단문 십이지신 용 합 1조","price":490000,"image":"/images/product/gift/catalog-7996.jpg","purposes":["선물"]},
  {"id":8005,"name":"청자 음각 목단문 십이지신 뱀 합 1조","price":490000,"image":"/images/product/gift/catalog-8005.jpg","purposes":["선물"]},
  {"id":8004,"name":"청자 음각 목단문 십이지신 말 합 1조","price":490000,"image":"/images/product/gift/catalog-8004.jpg","purposes":["선물"]},
  {"id":8010,"name":"청자 음각 목단문 십이지신 양 합 1조","price":490000,"image":"/images/product/gift/catalog-8010.jpg","purposes":["선물"]},
  {"id":8009,"name":"청자 음각 목단문 십이지신 닭 합 1조","price":490000,"image":"/images/product/gift/catalog-8009.jpg","purposes":["선물"]},
  {"id":8327,"name":"귀얄 원형 평 접시 2P","price":97000,"image":"/images/product/gift/catalog-8327.jpg","purposes":["명절"],"priceGroups":[2]},
  {"id":8322,"name":"귀얄 평접시 + 머그 세트 2P","price":68000,"image":"/images/product/gift/catalog-8322.jpg","purposes":["명절"],"priceGroups":[2]},
  {"id":8021,"name":"백자 도라지문 소리잔","price":200000,"image":"/images/product/gift/catalog-8021.jpg","purposes":["명절"]},
  {"id":8663,"colorVariants":seonBowlSetColors,"name":"선 시리즈 2인 공기대접 세트 4P","price":94000,"image":"/images/product/gift/catalog-8663.jpg","purposes":["결혼"],"priceGroups":[2]},
  {"id":8808,"name":"[보자기 포장] 미각 소리잔 2P","price":66300,"image":"/images/product/gift/catalog-8808.jpg","originalPrice":78000,"discount":15,"purposes":["결혼"],"priceGroups":[2]},
  {"id":8264,"colorVariants":baekhapBowlSetColors,"name":"백합 2인 공기대접 세트 4P","price":102000,"image":"/images/product/gift/catalog-8264.jpg","purposes":["결혼"],"priceGroups":[3]},
  {"id":8862,"name":"청자 네 쪽 접이 접시 28cm","price":162000,"image":"/images/product/gift/catalog-8862.jpg","originalPrice":180000,"discount":10,"purposes":["집들이"],"priceGroups":[3]},
  {"id":8804,"name":"목부용 담화 원형 턱 접시 25cm","price":50000,"image":"/images/product/gift/catalog-8804.jpg","originalPrice":58000,"discount":14,"purposes":["명절"],"priceGroups":[1,2]}
]
