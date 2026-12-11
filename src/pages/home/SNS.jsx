import { useEffect, useRef, useState } from 'react';
import { getInstagramPosts } from '../../service/instagramService';

import { StoryIntro } from './StoryTitle';
import './scss/sns.scss';

// Snapshot of the Instagram feed embedded on the official Kwangjuyo shop.
const fallbackPosts = [
  'Df3R1Zck12V',
  'DfHMgaTGWBq',
  'DfHNgYykXOE',
  'DfEpQYTkV2W',
  'De_fLMGkRn3',
  'Dd1CPqmk_9c',
  'DdV7GiOES94',
  'DcN0UESJV8T',
].map(id => ({
  id,
  image: `/images/main/instagram/${id}.webp`,
  link: `https://www.instagram.com/p/${id}/`,
}));

const designPhotoOrder = [1, 2, 3, 3, 4, 4, 5, 6];

function SNS() {
  const [posts, setPosts] = useState(fallbackPosts);
  const [revealed, setRevealed] = useState(false);
  const gridRef = useRef(null);

  // 스크롤해서 사진 영역이 화면에 들어오면 한 번만 재생
  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || revealed) return;
    if (!('IntersectionObserver' in window)) {
      setRevealed(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setRevealed(true);
        observer.disconnect();
      },
      { threshold: 0.15 },
    );
    observer.observe(grid);
    return () => observer.disconnect();
  }, [revealed]);

  useEffect(() => {
    let cancelled = false;

    async function loadPosts() {
      try {
        const data = await getInstagramPosts();
        if (!cancelled && data.length > 0) setPosts(data.slice(0, 8));
      } catch {
        // Keep the local snapshot visible while the live feed is unavailable.
      }
    }

    loadPosts();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="sns">
      <div className="sns__inner">

        {/* 타이틀 */}
        <StoryIntro className="sns__heading">
          <h2>당신의 식탁, 당신의 이야기</h2>

          <p>
            손끝으로 고유함을 빚는 창작자와 제작자의 이야기
          </p>
        </StoryIntro>

        <div
          ref={gridRef}
          className={`sns__grid sns__grid--animate${revealed ? ' is-revealed' : ''}`}
        >
          {posts.map((post, index) => (
            <a
              key={post.id}
              href={post.link}
              target="_blank"
              rel="noopener noreferrer"
              className={`sns__item sns__item--${index + 1}`}
              aria-label={`광주요 인스타그램 게시물 ${index + 1}`}
            >
              <picture className="sns__photo">
                <source
                  media="(744px <= width <= 1024px), (width >= 1800px)"
                  srcSet={`/images/main/instagram/desktop-${designPhotoOrder[index]}.jpg`}
                />
                <img
                src={post.image}
                alt={`광주요 인스타그램 ${index + 1}`}
                loading="lazy"
                />
              </picture>

              <div className="sns__overlay">
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  aria-hidden="true"
                >
                  <rect
                    x="2"
                    y="2"
                    width="20"
                    height="20"
                    rx="5"
                  />
                  <circle cx="12" cy="12" r="4.5" />
                  <circle
                    cx="18"
                    cy="6"
                    r="1"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </div>
            </a>
          ))}
        </div>

      </div>
    </section>
  );
}

export default SNS;