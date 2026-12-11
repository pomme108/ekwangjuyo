import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import './scss/my-table.scss';

const loadShowroom = () => import('../product/ProductShowroom');
const TableStylingPopup = lazy(() =>
  loadShowroom().then(module => ({ default: module.TableStylingPopup }))
);

export default function MyTable() {
  const [mounted, setMounted] = useState(false);
  const [open, setOpen] = useState(false);
  const popupButton = useRef(null);
  const banner = useRef(null);

  useEffect(() => {
    if (!('IntersectionObserver' in window) || navigator.connection?.saveData) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setMounted(true);
      loadShowroom().then(module => module.preloadDefaultTable()).catch(() => {
        // The popup can still show its built-in table when preloading fails.
      });
      observer.disconnect();
    }, { rootMargin: '600px 0px' });
    observer.observe(banner.current);
    return () => observer.disconnect();
  }, []);

  function openPopup() {
    setMounted(true);
    setOpen(true);
  }

  function closePopup() {
    setOpen(false);
    popupButton.current?.focus();
  }

  return (<>
    <div className="my-table-viewport"><section ref={banner} className="my-table">

      {/* 배경 이미지 */}
      <div
        className="my-table__background"
        role="img"
        aria-label="광주요 도자기로 꾸민 식탁"
      />

      {/* 검정색 오버레이 */}
      <div className="my-table__overlay" />

      {/* 텍스트 영역 */}
      <div className="my-table__content">
        <div className="my-table__text">
          <h2 className="my-table__title">
            오늘의 식탁, 나의 취향으로
          </h2>

          <p className="my-table__description">
            식탁보의 색부터 그릇의 배치까지,
            <br />
            취향을 담아 나만의 식탁을 완성해보세요.
          </p>
        </div>

        <button
          ref={popupButton}
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={openPopup}
          className="my-table__button"
        >
          <span>내 식탁 꾸미기</span>

          <img
            src="/images/icon/my-table-plus.svg"
            alt=""
          />
        </button>
      </div>

    </section></div>
    {mounted && <Suspense fallback={open ? <p role="status">3D 테이블 스타일링을 불러오는 중입니다.</p> : null}>
      <TableStylingPopup open={open} onClose={closePopup} />
    </Suspense>}
  </>);
}