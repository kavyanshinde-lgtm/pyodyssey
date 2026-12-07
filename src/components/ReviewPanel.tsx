import { useMemo, useState } from 'react';
import type { Lesson } from '../data/curriculum';
import type { SaveData } from '../storage/save';
import { computeWeakTopics, getDueLessons, toDateKey } from '../engine/spacedRepetition';
import { Icon } from './Icons';

interface ReviewPanelProps {
  allLessons: Lesson[];
  save: SaveData;
  onSelectLesson: (lessonId: string, scratchMode?: boolean) => void;
  onBackToCampaign: () => void;
}

export function ReviewPanel({
  allLessons,
  save,
  onSelectLesson,
  onBackToCampaign,
}: ReviewPanelProps) {
  const [tab, setTab] = useState<'due' | 'weak' | 'scratch'>('due');
  const now = useMemo(() => new Date(), []);
  const todayKey = useMemo(() => toDateKey(now), [now]);

  const dueLessons = useMemo(() => getDueLessons(allLessons, save, now), [allLessons, save, now]);
  const weakTopics = useMemo(() => computeWeakTopics(allLessons, save, now), [allLessons, save, now]);

  const completedLessons = useMemo(() => {
    return allLessons.filter((l) => !l.isTrial && (save.lessons[l.id]?.bestStars ?? 0) > 0);
  }, [allLessons, save.lessons]);

  const weakAlertCount = weakTopics.filter((w) => w.status !== 'solid').length;

  return (
    <div className="review-panel">
      <div className="review-header">
        <div>
          <span className="review-eyebrow">Spaced repetition & weak topics</span>
          <h1 className="review-title">Learning Review Deck</h1>
          <p className="review-subtitle">
            Failed or hint-assisted problems return after 1, 3, 7, and 14 days. Solve without hints to extend intervals.
          </p>
        </div>
        <button type="button" className="btn btn-outlined" onClick={onBackToCampaign}>
          <Icon name="arrow-left" size={14} />
          <span>Back to campaign</span>
        </button>
      </div>

      <div className="review-tabs" role="tablist" aria-label="Review categories">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'due'}
          className={`review-tab ${tab === 'due' ? 'active' : ''}`}
          onClick={() => setTab('due')}
        >
          <Icon name="target" size={14} />
          <span>Due for review</span>
          <span className="review-tab-count">{dueLessons.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'weak'}
          className={`review-tab ${tab === 'weak' ? 'active' : ''}`}
          onClick={() => setTab('weak')}
        >
          <Icon name="bug" size={14} />
          <span>Weak topics</span>
          <span className="review-tab-count">{weakAlertCount}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'scratch'}
          className={`review-tab ${tab === 'scratch' ? 'active' : ''}`}
          onClick={() => setTab('scratch')}
        >
          <Icon name="bolt" size={14} />
          <span>Rewrite from scratch</span>
          <span className="review-tab-count">{completedLessons.length}</span>
        </button>
      </div>

      {tab === 'due' ? (
        <div>
          {dueLessons.length === 0 ? (
            <div className="review-empty">
              <div className="review-empty-icon" aria-hidden="true">
                <Icon name="check" size={22} />
              </div>
              <h3>Queue is clear</h3>
              <p>
                No lessons are currently due for spaced review. Continue the campaign or practice solving solved lessons
                from scratch.
              </p>
            </div>
          ) : (
            <div className="review-grid">
              {dueLessons.map((lesson) => {
                const progress = save.lessons[lesson.id];
                const interval = progress?.interval ?? 1;
                const nextDate = progress?.nextReviewDate ?? todayKey;
                return (
                  <article key={lesson.id} className="review-card">
                    <div>
                      <div className="review-card-top">
                        <span className="review-interval-tag">
                          {interval} {interval === 1 ? 'day' : 'days'} interval
                        </span>
                        <span className="review-due-date">Due {nextDate}</span>
                      </div>
                      <h3 className="review-card-title">{lesson.title}</h3>
                      <p className="review-card-prompt">{lesson.prompt}</p>
                      <div className="review-card-meta">
                        <span>Attempts: {progress?.attempts ?? 0}</span>
                        <span>Hints used: {progress?.hintsUsed ?? 0}</span>
                      </div>
                    </div>
                    <div className="review-card-actions">
                      <button
                        type="button"
                        className="btn btn-outlined"
                        onClick={() => onSelectLesson(lesson.id, false)}
                      >
                        Practice
                      </button>
                      <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => onSelectLesson(lesson.id, true)}
                        title="Solve with blank editor and no hints"
                      >
                        Rewrite scratch
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {tab === 'weak' ? (
        <div>
          {weakTopics.length === 0 ? (
            <div className="review-empty">
              <div className="review-empty-icon" aria-hidden="true">
                <Icon name="check" size={22} />
              </div>
              <h3>No weak topics recorded yet</h3>
              <p>
                Complete exercises and run tests in the campaign to build your strength and accuracy profile.
              </p>
            </div>
          ) : (
            <div className="review-weak-list">
              {weakTopics.map((item) => {
                const statusLabel =
                  item.status === 'critical'
                    ? 'Critical'
                    : item.status === 'needs-practice'
                      ? 'Needs practice'
                      : 'Solid';
                return (
                  <div key={item.topic} className="review-weak-row">
                    <div>
                      <div className="review-weak-head">
                        <span className={`review-status-pill status-${item.status}`}>{statusLabel}</span>
                        <strong>{item.topic}</strong>
                        <span className="review-card-meta" style={{ marginTop: 0 }}>
                          Realm {item.realmId}
                        </span>
                      </div>
                      <div className="review-card-meta">
                        <span>Failure rate: <strong>{item.failureRate}%</strong></span>
                        <span>Total runs: {item.totalAttempts}</span>
                        <span>Hints consumed: {item.totalHintsUsed}</span>
                        <span>Due items: {item.dueCount}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outlined"
                      onClick={() => {
                        const firstLesson = allLessons.find(
                          (l) => l.chip === item.topic || `Realm ${l.realmId}` === item.topic,
                        );
                        if (firstLesson) onSelectLesson(firstLesson.id, false);
                      }}
                    >
                      Target practice
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : null}

      {tab === 'scratch' ? (
        <div>
          <p className="review-scratch-note">
            Rewrite from scratch clears starter code and disables hints so you build genuine recall from memory.
          </p>
          {completedLessons.length === 0 ? (
            <div className="review-empty">
              <div className="review-empty-icon" aria-hidden="true">
                <Icon name="code" size={22} />
              </div>
              <h3>No solved lessons yet</h3>
              <p>Solve your first lesson in the campaign to unlock scratch-mode practice.</p>
            </div>
          ) : (
            <div className="review-grid">
              {completedLessons.map((lesson) => (
                <article key={lesson.id} className="review-card">
                  <div>
                    <div className="review-card-top">
                      <span className="review-topic-tag" translate="no">
                        {lesson.chip} · Realm {lesson.realmId}
                      </span>
                    </div>
                    <h3 className="review-card-title">{lesson.title}</h3>
                    <p className="review-card-prompt">{lesson.prompt}</p>
                  </div>
                  <div className="review-card-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onSelectLesson(lesson.id, true)}
                    >
                      <Icon name="bolt" size={13} />
                      <span>Rewrite from scratch</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
