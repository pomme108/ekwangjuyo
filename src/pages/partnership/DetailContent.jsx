import { createPortal } from 'react-dom';
import { useEffect, useRef, useState } from 'react';
import BrandContent from './BrandContent';
import { brandData } from './brand-data';
import './detail-content.scss';

const faq = [
  ['대량 구매 최소 수량은 몇 개부터인가요?', '최소 주문 수량은 상품마다 다릅니다. 대량 구매 시 적용되는 가격과 조건은 견적 상담에서 안내합니다.'],
  ['제품에 로고를 넣을 수 있나요?', '상품별 지정 위치에 로고, 슬로건, 행사명 등을 인쇄하거나 각인할 수 있습니다. 크기와 색상에 따라 비용과 작업 가능 여부가 달라지며, 전사 인쇄는 주문 수량을 확인한 뒤 시안을 협의합니다.'],
  ['제작과 납품까지 얼마나 걸리나요?', '대량 구매는 발주 뒤 최소 14일이 필요합니다. 전사 인쇄는 샘플 제작에 1~2주, 본 생산에 3~4주가 걸리며, 신규 상품 개발은 별도 상담이 필요합니다. 재고와 수량, 제작 사양에 따라 실제 일정이 달라집니다.'],
  ['상품 패키지도 맞춤 제작할 수 있나요?', '대량 제작 건에 한해 가능합니다. 패키지 도안에 맞춘 시안을 전달해 주세요.'],
  ['맞춤 제작 상품의 샘플을 볼 수 있나요?', '최종 샘플을 검토한 뒤 본 생산을 진행합니다. 샘플 제작 비용과 일정은 상품 사양에 따라 협의합니다.'],
];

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

const bulk = [
  ['상담', '필요한 상품과 구성 상담'],
  ['견적', '수량·일정을 확인한 뒤 견적서 발송'],
  ['발주', '주문 내용 확정'],
  ['포장', '확정된 상품 포장'],
  ['납품', '검수 후 납품'],
];

const printing = [
  ['상담', '상품과 인쇄 방식 상담'],
  ['견적', '수량·일정과 작업 조건을 검토해 견적 안내'],
  ['발주', '주문 확정 및 인쇄 시안 검토'],
  ['제작', '시안 확정 후 상품 제작'],
  ['납품', '검수 후 납품'],
];

const email = 'gk.b2b@hwayogroup.com';

function Process({ title, steps }) {
  return (
    <section>
      <h3>{title}</h3>
      <dl>{steps.map(([label, text]) => (
        <div key={label}><dt>{label}</dt><dd>{text}</dd></div>
      ))}</dl>
    </section>
  );
}

function PhotoDialog({ photo, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    const opener = document.activeElement;
    dialog.showModal();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
      if (dialog.open) dialog.close();
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    <dialog ref={ref} className="pt-sub-zoom" aria-label={photo.alt}
      onCancel={e => { e.preventDefault(); onClose(); }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div>
        <button type="button" aria-label="확대 사진 닫기" onClick={onClose}>×</button>
        <img src={photo.src} alt={photo.alt} />
      </div>
    </dialog>
  );
}

export default function DetailContent({ partner }) {
  const [photo, setPhoto] = useState(null);
  const d = brandData[partner.id];
  const label = partner.title.replaceAll('_', ' ');

  return (
    <main className="pt-subpage">
      <figure className="pt-sub-banner">
        <button type="button" aria-label={`${label} 대표 사진 확대`} onClick={() => setPhoto({ src: d.hero, alt: label })}>
          <img src={d.hero} alt={label} fetchPriority="high" />
        </button>
        <figcaption>{d.lead}</figcaption>
      </figure>

      <BrandContent partner={partner} onZoom={setPhoto} />

      <section className="pt-sub-process pt-sub-block" aria-labelledby="pt-process-title">
        <h2 id="pt-process-title">B2B 진행 절차</h2>
        <div className="pt-process-grid">
          <Process title="B2B PROCESS" steps={bulk} />
          <Process title="PRINTING CUSTOM PROCESS" steps={printing} />
        </div>
        <aside className="pt-process-custom">
          <h3>COLLABORATION CUSTOM PROCESS</h3>
          <p>형태, 크기, 색상 등 협업 사양에 따라 진행 절차가 달라집니다.</p>
        </aside>
      </section>

      <section className="pt-sub-contact pt-sub-block" aria-labelledby="pt-contact-title">
        <h2 id="pt-contact-title">견적 및 제안 문의</h2>
        <p>02-3440-8697 / 02-3440-8672</p>
        <a className="pt-sub-email" href={`mailto:${email}`}>{email}</a>
      </section>

      <section className="pt-sub-faq pt-sub-block" aria-labelledby="pt-faq-title">
        <h2 id="pt-faq-title">FAQ</h2>
        <dl>{faq.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
      </section>

      <section className="pt-sub-guides pt-sub-block" aria-label="상품 이용 안내">
        {guides.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      {photo && createPortal(<PhotoDialog photo={photo} onClose={() => setPhoto(null)} />, document.body)}
    </main>
  );
}
