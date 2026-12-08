
(async () => {
  const fs = await import('node:fs/promises');

  const file = './src/json/gwangjuyo-products.json';
  const original = await fs.readFile(file, 'utf8');
  const data = JSON.parse(original.replace(/^\uFEFF/, ''));
  const products = Array.isArray(data) ? data : data.products;

  if (!Array.isArray(products)) {
    throw new Error('상품 데이터 구조를 확인해주세요.');
  }

  // 기존 JSON 백업 (최초 실행 시)
  await fs.writeFile(
    file + '.bak',
    original,
    { flag: 'wx' }
  ).catch(e => {
    if (e.code !== 'EEXIST') throw e;
  });

  const sleep = ms =>
    new Promise(resolve => setTimeout(resolve, ms));

  const save = async () => {
    await fs.writeFile(
      file + '.tmp',
      JSON.stringify(data, null, 2),
      'utf8'
    );

    await fs.rename(file + '.tmp', file);
  };

  for (let i = 0; i < products.length; i++) {
    const p = products[i];

    // 이미 수집한 상품은 건너뛰기
    if (p.review_status === 'ok') continue;

    try {
      const url = new URL(
        'https://review-widget.alphwidget.com/v2/api-widget'
      );

      url.search = new URLSearchParams({
        page: '1',
        page_size: '10',
        widget_code: '6d20b15a',
        product_no: String(p.id),
        device: 'w'
      });

      const response = await fetch(url, {
        headers: {
          Referer: 'https://ekwangjuyo.com/',
          Accept: 'application/json',
          'User-Agent': 'Mozilla/5.0'
        },
        signal: AbortSignal.timeout(25000)
      });

      if ([401, 403, 429].includes(response.status)) {
        console.log('접근 제한으로 수집을 중단합니다.');
        break;
      }

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const rows = await response.json();

      if (!Array.isArray(rows)) {
        throw new Error('API 응답 구조 확인 필요');
      }

      const reviews = rows.filter(
        r => String(r.product?.product_no) === String(p.id)
      );

      if (rows.length && !reviews.length) {
        throw new Error('상품 ID 불일치');
      }

      const info = reviews[0]?.product;

      // 기존 상품 데이터에 리뷰 정보 추가
      p.rating = info?.review_ratings_connect ?? null;
      p.review_count =
        info?.review_number_connect_count ?? null;

      p.review_images = [...new Set(
        reviews.flatMap(r =>
          (r.ordered_media || []).map(m =>
            m.thumbnail_photo_platform_url ||
            m.photo_platform_url
          )
        ).filter(Boolean)
      )].slice(0, 3);

      p.review_status = !info
        ? 'empty'
        : p.rating == null || p.review_count == null
          ? 'partial'
          : 'ok';

      console.log(
        `[${i + 1}/${products.length}] ${p.name}`,
        `별점: ${p.rating ?? '-'} / 리뷰: ${p.review_count ?? '-'}`
      );

      await save();

    } catch (error) {
      console.log(`수집 실패: ${p.id}`, error.message);
    }

    // 서버 부담 방지를 위한 요청 간격
    await sleep(2000);
  }

  console.log('수집 및 JSON 저장 종료');

})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
