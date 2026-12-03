import { useState } from 'react';
import './detail-content.scss';
import BrandContent from './BrandContent';

// 자주 묻는 질문
const faq = [
  [
    '대량 구매는 최소 몇 개부터 가능한가요?',
    '제품 종류에 따라 최소 수량이 다를 수 있습니다.\n대량 구매 시 금액적인 혜택을 받을 수 있으며, 자세한 내용은 견적 신청을 통해 확인하실 수 있습니다.'
  ],
  [
    '제품 로고를 인쇄할 수 있나요?',
    '가능합니다.\n다만, 상품에 따라 위치가 정해져 있습니다.\n브랜드 로고, 슬로건, 행사명 등 원하는 내용을 제품에 인쇄하거나 각인할 수 있습니다.\n사이즈, 색상에 따라 가격이 상이하며 너무 작은 사이즈는 작업이 불가능 할 수 있습니다.\n전사는 일정 수량 제작만 지원하며, 시안 작업부터 함께 진행합니다.'
  ],
  [
    '상품 요청 시 소요 기간은 얼마나 걸리나요?',
    '• 대량 구매 : 발주일부터 최소 14일 이상 소요_일정 및 수량에 따라 상이\n• 전사 인쇄 : 샘플 생산 1~2주 / 본 생산 3~4주_시안에 따라 상이\n• 상품 개발 : 별도 상담 필요\n세부 기간은 재고 보유 여부, 제품 종류 및 커스텀 수준에 따라 다르며,\n일정은 사전 협의를 통해 조율 가능합니다.'
  ],
  [
    '상품 패키지도 맞춤 제작할 수 있나요?',
    '네, 가능합니다. 대량 제작만 지원하며, 시안 작업은 패키지 도안에 맞게 전달 주시면 됩니다.'
  ],
  [
    'CUSTOM 제작 시 샘플 확인이 가능한가요?',
    '네, 반드시 최종 샘플 품평을 통해 진행을 해야 되는 프로세스입니다.\n샘플제작시 제작 상품에 따라 비용과 일정은 상이하며 협의를 통해 조율 가능합니다.'
  ]
];

// 상품 이용 안내
const guides = [
  [
    '상품 결제 안내',
    '주문시 입력한 입금자명과 실제입금자의 성명이 반드시 일치하여야 하며, 7일 이내로 입금을 하셔야 하며 입금되지 않은 주문은 자동취소 됩니다.\n확인과정에서 도난 카드의 사용이나 타인 명의의 주문등 정상적인 주문이 아니라고 판단될 경우 임의로 주문을 보류 또는 취소할 수 있습니다.'
  ],
  [
    '배송 안내',
    '배송 방법 : 택배\n배송 지역 : 전국지역\n배송 비용 : 3,000원\n배송 기간 : 1일 ~ 4일\n배송 안내 : 산간벽지나 도서지방은 별도의 추가금액을 지불하셔야 하는 경우가 있습니다. 고객님께서 주문하신 상품은 입금 확인 후 배송해 드립니다. 다만, 상품종류에 따라서 상품의 배송이 다소 지연될 수 있습니다.'
  ],
  [
    '교환/반품 안내',
    '상품을 공급 받으신 날로부터 7일이내 접수하셔야 하며 제품을 사용하셨을 경우에는 교환/반품이 불가능합니다. 교환/반품시 택배비가 부과될 수 있습니다.'
  ]
];

// B2B 및 커스텀 제작 과정
function Process({ custom }) {
  const steps = [
    '상담',
    '견적',
    '발주',
    '포장',
    '납품'
  ];

  const descriptions = [
    '상품 제안 및 상담',
    '수량 일정 내용 확인 후 견적서 발송',
    custom
      ? '발주 확정, 관련 시안 확인'
      : '발주 확정',
    custom
      ? '시안 확정 후 상품 제작'
      : '상품 포장',
    '검수 후 납품'
  ];

  return (
    <section>
      <h2>
        • {custom ? 'PRINTING CUSTOM PROCESS' : 'B2B PROCESS'}
      </h2>

      <dl>
        {steps.map((s, i) => (
          <div key={s}>
            <dt>{s}</dt>
            <dd>{descriptions[i]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

// 파트너십 상세 콘텐츠
export default function DetailContent({ partner: p, onContact }) {
  const [zoom, setZoom] = useState(false);

  const src = `/images/partnership/detail/${p.id}`;

  return (
    <main className="pt-subpage">

      {/* 상세 페이지 배너 */}
      <div className="pt-sub-banner">
        <img
          src={`${src}/banner.png`}
          alt={p.title}
        />

        <span>
          {p.title} · {p.year}
        </span>

        <button
          onClick={() => setZoom(true)}
          aria-label="배너 확대"
        >
          ⊕
        </button>
      </div>

      {/* 브랜드 상세 정보 */}
      <BrandContent partner={p} />

      {/* 제작 과정 */}
      <div className="pt-sub-process">
        <Process />
        <Process custom />
      </div>

      {/* 협업 문의 버튼 */}
      <button
        className="pt-sub-contact"
        onClick={onContact}
      >
        협업 문의하기
      </button>

      {/* 자주 묻는 질문 */}
      <section className="pt-sub-faq">
        <h2>FAQ</h2>

        <ol>
          {faq.map(([q, a]) => (
            <li key={q}>
              <strong>{q}</strong>
              <p>{a}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* 결제·배송·교환 및 반품 안내 */}
      <div className="pt-sub-guides">
        {guides.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>

            <p className="pt-sub-guide-copy">
              {a}
            </p>
          </details>
        ))}
      </div>

      {/* 배너 이미지 확대 */}
      {zoom && (
        <div
          className="pt-sub-zoom"
          role="dialog"
          aria-modal="true"
          onClick={() => setZoom(false)}
        >
          <button
            aria-label="닫기"
            onClick={() => setZoom(false)}
          >
            ×
          </button>

          <img
            src={`${src}/banner.png`}
            alt={p.title}
          />
        </div>
      )}

    </main>
  );
}