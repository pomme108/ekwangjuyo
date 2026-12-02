import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { partners } from './data';
import DetailContent from './DetailContent';
import './partnership.scss';

// 파트너십 카테고리
const groups = [
  [
    'DINING',
    '레스토랑과 호텔이 선택한 광주요의 테이블 웨어'
  ],
  [
    'CUSTOM',
    '브랜드의 고유한 정체성을 담은 맞춤형 도자기'
  ],
  [
    'GIFT BOX',
    '특별한 순간과 소중한 인연을 위한 선물'
  ],
  [
    'COLLABORATION',
    '다양한 분야의 창작자와 브랜드가 만나 만들어내는 새로운 가치'
  ]
];

// =====================================================
// 협업 문의 팝업
// =====================================================

function Contact({ close }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;

    el.showModal();

    return () => {
      if (el.open) el.close();
    };
  }, []);

  const icon = (name, cls = '') => (
    <img
      className={cls}
      src={`/images/partnership/contact/${name}.png`}
      alt=""
      aria-hidden="true"
    />
  );

  const contactLink = (href, label, name) => (
    <a href={href}>
      {icon(name, 'pt-contact-icon')}

      <span>{label}</span>

      {icon(
        'meteor-icons_chevron-right',
        'pt-contact-chevron'
      )}
    </a>
  );

  return (
    <dialog
      ref={ref}
      className="pt-dialog pt-contact-dialog"
      aria-labelledby="pt-contact-title"
      onCancel={e => {
        e.preventDefault();
        close();
      }}
      onClick={e => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="pt-dialog-inner">

        <button
          type="button"
          className="pt-close"
          onClick={close}
          aria-label="닫기"
        >
          {icon('ci_close-md')}
        </button>

        <p className="pt-contact-eyebrow">
          COLLABORATION INQUIRY
        </p>

        <h2 id="pt-contact-title">
          협업 문의
        </h2>

        <p className="pt-contact-description">
          광주요와 함께 새로운 가치를 만들어보세요.
          협업에 대한 문의는 아래의 연락처로 편하게
          연락 주시기 바랍니다.
        </p>

        <section>
          <h3>B2B 전화 문의</h3>

          {contactLink(
            'tel:0234408697',
            '02-3440-8697',
            'basil_phone-outline'
          )}

          {contactLink(
            'tel:0234408672',
            '02-3440-8672',
            'basil_phone-outline'
          )}
        </section>

        <section>
          <h3>B2B 이메일 문의</h3>

          {contactLink(
            'mailto:gk.b2b@hwayogroup.com',
            'gk.b2b@hwayogroup.com',
            'codicon_mail'
          )}
        </section>

        <small>
          연락처를 선택하면 전화 또는 이메일 앱으로 연결됩니다.
        </small>

      </div>
    </dialog>
  );
}

// =====================================================
// 파트너십 카드 무한 스크롤
// =====================================================

function Rail({ items }) {
  const ref = useRef(null);
  const drag = useRef(null);
  const suppress = useRef(false);
  const hover = useRef(false);
  const raf = useRef(0);

  // 반복 구간 길이 계산
  const cycle = () => {
    const el = ref.current;

    return el && items.length
      ? el.children[items.length].offsetLeft -
        el.children[0].offsetLeft
      : 0;
  };

  // 무한 스크롤 위치 보정
  const normalize = () => {
    const el = ref.current;
    const L = cycle();

    if (
      el &&
      L &&
      (
        el.scrollLeft < L - 1 ||
        el.scrollLeft >= 2 * L
      )
    ) {
      el.scrollLeft =
        L + ((el.scrollLeft % L) + L) % L;
    }
  };

  // 자동 스크롤 정지
  const stop = () => {
    cancelAnimationFrame(raf.current);
    raf.current = 0;
  };

  // 자동 스크롤 시작
  const start = () => {
    if (
      raf.current ||
      !hover.current ||
      drag.current
    ) {
      return;
    }

    let last = 0;
    let carry = 0;

    const tick = now => {
      if (
        !hover.current ||
        drag.current ||
        !ref.current
      ) {
        raf.current = 0;
        return;
      }

      const el = ref.current;

      if (last) {
        carry += Math.min(now - last, 50) * 0.065;

        const pixels = Math.floor(carry);

        if (pixels) {
          const before = el.scrollLeft;

          el.scrollLeft = before + pixels;

          carry -= pixels;

          normalize();
        }
      }

      last = now;

      raf.current = requestAnimationFrame(tick);
    };

    raf.current = requestAnimationFrame(tick);
  };

  // 초기 위치 및 화면 크기 변경 대응
  useEffect(() => {
    const el = ref.current;

    let previous = 0;

    const reset = () => {
      const L = cycle();

      if (!L) return;

      const phase = previous
        ? (
            ((el.scrollLeft % previous) + previous) %
            previous
          ) / previous
        : 0;

      el.scrollLeft = L + phase * L;

      previous = L;
    };

    reset();

    const ro = new ResizeObserver(reset);

    ro.observe(el);

    if (el.children[0]) {
      ro.observe(el.children[0]);
    }

    return () => {
      ro.disconnect();
      stop();
    };
  }, [items.length]);

  // 마우스 진입
  const enter = e => {
    if (e?.pointerType === 'touch') return;

    hover.current = true;

    start();
  };

  // 마우스 이탈
  const leave = () => {
    hover.current = false;

    stop();

    if (drag.current && !drag.current.moved) {
      drag.current = null;
    }
  };

  // 드래그 시작
  const down = e => {
    suppress.current = false;

    if (
      e.pointerType !== 'mouse' ||
      e.button !== 0
    ) {
      return;
    }

    stop();

    drag.current = {
      id: e.pointerId,
      x: e.clientX,
      left: ref.current.scrollLeft,
      moved: false
    };
  };

  // 드래그 이동
  const motion = e => {
    const d = drag.current;
    const el = ref.current;

    if (!d || d.id !== e.pointerId) {
      if (
        e.pointerType === 'mouse' &&
        !hover.current
      ) {
        hover.current = true;
        start();
      }

      return;
    }

    const dx = e.clientX - d.x;

    if (!d.moved && Math.abs(dx) < 6) {
      return;
    }

    if (!d.moved) {
      d.moved = true;

      suppress.current = true;

      el.setPointerCapture(e.pointerId);

      el.classList.add('pt-dragging');
    }

    e.preventDefault();

    const L = cycle();

    el.scrollLeft = L
      ? L + (((d.left - dx) % L) + L) % L
      : d.left - dx;
  };

  // 드래그 종료
  const finish = e => {
    const d = drag.current;
    const el = ref.current;

    if (!d || d.id !== e.pointerId) {
      return;
    }

    drag.current = null;

    el.classList.remove('pt-dragging');

    if (el.hasPointerCapture(e.pointerId)) {
      el.releasePointerCapture(e.pointerId);
    }

    hover.current = el.matches(':hover');

    start();
  };

  return (
    <div
      className="pt-rail-wrap"
      onPointerEnter={enter}
      onPointerLeave={leave}
      onMouseEnter={enter}
      onMouseLeave={leave}
    >
      <div
        className="pt-rail"
        ref={ref}
        onPointerDown={down}
        onPointerMove={motion}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
        onDragStart={e => e.preventDefault()}
        onClickCapture={e => {
          if (
            suppress.current &&
            e.detail !== 0
          ) {
            e.preventDefault();

            e.stopPropagation();

            suppress.current = false;
          }
        }}
      >
        {[...items, ...items, ...items].map((p, i) => (
          <Link
            className="pt-card"
            key={`${p.id}-${i}`}
            tabIndex={
              i >= items.length &&
              i < 2 * items.length
                ? 0
                : -1
            }
            to={`/partnership/${p.id}`}
            draggable={false}
          >
            <img
              src={`/images/partnership/cards/${p.id}.png`}
              alt={p.title}
              loading="lazy"
              draggable={false}
            />

            <strong>{p.title}</strong>

            {p.year && (
              <span>{p.year}</span>
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}

// =====================================================
// 파트너십 메인 페이지
// =====================================================

export function Partnership({
  initialContact = false
}) {
  const [contact, setContact] =
    useState(initialContact);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    setContact(initialContact);
  }, [initialContact]);

  return (
    <main className="pt-page pt-main-page">

      {/* 메인 배너 */}
      <section className="pt-hero pt-hero-main">
        <img
          src="/images/partnership/hero.webp"
          alt=""
        />

        <div>
          <h1>
            함께하는 가치를 아는
            <br />
            KWANGJUYO
          </h1>

          <p>
            광주요는 다양한 파트너와의 협업을 통해
            전통과 현대, 일상과 예술을 잇는
            새로운 가치를 만듭니다.
          </p>

          <button
            className="pt-button"
            onClick={() => setContact(true)}
          >
            협업 문의하기
          </button>
        </div>
      </section>

      {/* 파트너십 목록 */}
      <div className="pt-content">
        <header className="pt-heading">
          <h2>OUR COLLABORATIONS</h2>

          <p>광주요와 함께한 특별한 만남</p>
        </header>

        {groups.map(([title, desc], i) => (
          <section
            className="pt-group"
            key={title}
          >
            <h3>{title}</h3>

            <p>{desc}</p>

            <Rail
              items={partners.filter(
                p => p.group === i
              )}
            />
          </section>
        ))}
      </div>

      {/* 협업 문의 팝업 */}
      {contact && (
        <Contact
          close={() => setContact(false)}
        />
      )}

    </main>
  );
}

// =====================================================
// 파트너십 상세 페이지
// =====================================================

export function PartnershipDetail() {
  const { id } = useParams();

  const p = partners.find(x => x.id === id);

  const [contact, setContact] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);

    setContact(false);
  }, [id]);

  // 존재하지 않는 파트너십
  if (!p) {
    return (
      <main className="pt-content">
        <Link to="/partnership">
          파트너십 목록으로
        </Link>
      </main>
    );
  }

  return (
    <>
      <DetailContent
        partner={p}
        onContact={() => setContact(true)}
      />

      {contact && (
        <Contact
          close={() => setContact(false)}
        />
      )}
    </>
  );
}