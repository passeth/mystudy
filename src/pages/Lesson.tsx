import { useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useManifest, findTopic } from "../lib/manifest";

/**
 * "X에서 고른 글" 목록에서만 써요. 줄이 나뉘면 어색한 띄어쓰기를 붙여요: 짧은 따옴표 안('모르는 것'), 한 글자 낱말 뒤(한 번에), 매인 낱말 앞(쉬는 동안).
 * scripts/render-x-reading.mjs 의 glue 와 같은 규칙이에요.
 */
function keepTogether(title: string): string {
  const words = title.replace(/'[^']{1,10}'/g, (m) => m.replace(/ /g, "\u00a0")).split(" ");
  return words
    .map((w, i) => w + (i === words.length - 1 ? "" : /^[가-힣]$/.test(w) || /^(동안|때|것|법)$/.test(words[i + 1]) ? "\u00a0" : " "))
    .join("");
}

/**
 * 지금 글이 목록 밖에 있으면 목록 칸만 움직여 보여 줘요. 이미 다 보이면 그대로 둬요.
 * 조금 걸쳐 있으면 걸친 만큼만, 아예 안 보이면 가운데로 옮겨요. scrollIntoView는 쪽까지 움직일 수 있어 쓰지 않아요.
 */
function showCurrent(list: HTMLElement): void {
  const current = list.querySelector('[aria-current="page"]');
  if (!current) return;
  const box = list.getBoundingClientRect();
  const row = current.getBoundingClientRect();
  const above = row.top - box.top;
  const below = row.bottom - box.bottom;
  if (above >= -1 && below <= 1) return;
  if (row.bottom <= box.top || row.top >= box.bottom) list.scrollTop += (above + below) / 2;
  else list.scrollTop += above < 0 ? above : below;
}

type ShareStatus = "idle" | "copied" | "shared" | "failed";

export default function Lesson() {
  const { topicId = "", lessonId = "" } = useParams();
  const { data, loading } = useManifest();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [shareStatus, setShareStatus] = useState<ShareStatus>("idle");
  const listRef = useRef<HTMLElement>(null);
  const nav = useNavigate();
  const topic = findTopic(data, topicId);
  const idx = topic?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  const lesson = idx >= 0 ? topic!.lessons[idx] : null;
  const prev = idx > 0 ? topic!.lessons[idx - 1] : null;
  const next =
    topic && idx >= 0 && idx < topic.lessons.length - 1
      ? topic.lessons[idx + 1]
      : null;

  // 글이 바뀔 때와 휴대폰에서 글목록을 열 때만 맞춰요. 그 사이에 읽는 사람이 민 목록은 건드리지 않아요.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    showCurrent(list);
    // 글꼴이 늦게 오면 줄 수가 바뀌어 자리가 밀려요. 그동안 목록이 움직이지 않았을 때만 한 번 더 맞춰요.
    const left = list.scrollTop;
    let stale = false;
    void document.fonts.ready.then(() => {
      if (!stale && list.scrollTop === left) showCurrent(list);
    });
    return () => {
      stale = true;
    };
  }, [topic?.id, lesson?.id, sidebarOpen]);

  if (loading) {
    return (
      <div className="viewer">
        <div className="viewer-bar">
          <span className="v-title">불러오는 중…</span>
        </div>
        <div className="skeleton viewer-frame" />
      </div>
    );
  }

  if (!topic || !lesson) {
    return (
      <div className="wrap section">
        <div className="empty">
          레슨을 찾을 수 없습니다. <Link to="/">아카이브로</Link>
        </div>
      </div>
    );
  }

  const currentTopic = topic;
  const currentLesson = lesson;

  async function shareLesson(): Promise<void> {
    const url = `${window.location.origin}/t/${currentTopic.id}/${currentLesson.id}`;
    const title = currentLesson.title;

    try {
      if (typeof navigator.share === "function") {
        await navigator.share({
          title,
          text: `${currentTopic.title} · ${title}`,
          url,
        });
        setShareStatus("shared");
        window.setTimeout(() => setShareStatus("idle"), 1800);
        return;
      }

      await navigator.clipboard.writeText(url);
      setShareStatus("copied");
      window.setTimeout(() => setShareStatus("idle"), 1800);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }
      if (error instanceof Error) {
        setShareStatus("failed");
        window.setTimeout(() => setShareStatus("idle"), 2200);
        return;
      }
      setShareStatus("failed");
      window.setTimeout(() => setShareStatus("idle"), 2200);
    }
  }

  const shareLabel =
    shareStatus === "copied"
      ? "복사됨"
      : shareStatus === "shared"
        ? "공유됨"
        : shareStatus === "failed"
          ? "실패"
          : "공유";

  return (
    <div className="viewer">
      <div className="viewer-bar">
        <Link
          to={`/t/${currentTopic.id}`}
          className="btn btn-ghost btn-sm"
          style={{ marginLeft: -6 }}
        >
          목록
        </Link>
        <span className="v-title">{currentLesson.title}</span>
        <button
          className={`btn btn-secondary btn-sm share-btn ${
            shareStatus !== "idle" ? "is-done" : ""
          }`}
          type="button"
          onClick={() => void shareLesson()}
          aria-live="polite"
        >
          {shareLabel}
        </button>
        <button
          className="btn btn-secondary btn-sm lesson-list-toggle"
          type="button"
          aria-controls="lesson-topic-list"
          aria-expanded={sidebarOpen}
          onClick={() => setSidebarOpen((open) => !open)}
        >
          글목록
        </button>
        <div className="viewer-nav">
          <button
            className="btn btn-secondary btn-sm"
            disabled={!prev}
            onClick={() => {
              if (!prev) return;
              setSidebarOpen(false);
              nav(`/t/${currentTopic.id}/${prev.id}`);
            }}
            aria-label="이전 레슨"
          >
            이전
          </button>
          <button
            className="btn btn-secondary btn-sm"
            disabled={!next}
            onClick={() => {
              if (!next) return;
              setSidebarOpen(false);
              nav(`/t/${currentTopic.id}/${next.id}`);
            }}
            aria-label="다음 레슨"
          >
            다음
          </button>
        </div>
      </div>
      <div className={`viewer-shell ${sidebarOpen ? "is-sidebar-open" : ""}`}>
        <aside
          className="lesson-sidebar"
          id="lesson-topic-list"
          data-topic={currentTopic.id}
          aria-label={`${currentTopic.title} 레슨 목록`}
        >
          <div className="lesson-sidebar-head">
            <span className="caption">{currentTopic.id.toUpperCase()}</span>
            <strong>{currentTopic.title}</strong>
          </div>
          <nav className="lesson-sidebar-list" ref={listRef}>
            {currentTopic.lessons.map((item, itemIndex) => (
              <Link
                key={item.id}
                to={`/t/${currentTopic.id}/${item.id}`}
                className={`lesson-sidebar-link ${
                  item.id === currentLesson.id ? "is-current" : ""
                }`}
                aria-current={item.id === currentLesson.id ? "page" : undefined}
                onClick={() => setSidebarOpen(false)}
              >
                <span>{String(itemIndex + 1).padStart(2, "0")}</span>
                <strong>{currentTopic.id === "x-reading" ? keepTogether(item.title) : item.title}</strong>
              </Link>
            ))}
          </nav>
        </aside>
        <iframe
          key={currentLesson.id}
          className="viewer-frame"
          src={`/${currentLesson.file}`}
          title={currentLesson.title}
          sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-scripts allow-top-navigation-by-user-activation"
        />
      </div>
    </div>
  );
}
