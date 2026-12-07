import { useEffect, useRef, useState } from 'react';
import type { Lesson, Realm } from '../data/curriculum';
import { REALMS, TOTAL_LESSONS } from '../data/curriculum';
import type { SaveData } from '../storage/save';
import { Icon } from './Icons';

export type BrainMode = 'toybox' | 'hood';

export interface CurriculumPanelProps {
  lesson: Lesson;
  realm: Realm;
  save: SaveData;
  onSelectLesson: (id: string) => void;
  onSelectRealm: (realmId: number) => void;
  onClose: () => void;
}

export function CurriculumPanel({
  lesson,
  realm,
  save,
  onSelectLesson,
  onSelectRealm,
  onClose,
}: CurriculumPanelProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const [skipRequest, setSkipRequest] = useState<{
    kind: 'realm' | 'lesson';
    targetId: string;
    title: string;
    body: string;
    confirmLabel: string;
  } | null>(null);
  const realmLessons = realm.lessons;
  const completedInRealm = realmLessons.filter((entry) => (save.lessons[entry.id]?.bestStars ?? 0) > 0).length;

  const totalCompleted = Object.values(save.lessons).filter((entry) => (entry?.bestStars ?? 0) > 0).length;
  const overallPercent = Math.min(100, Math.round((totalCompleted / TOTAL_LESSONS) * 100));

  useEffect(() => {
    const drawer = drawerRef.current;
    if (!drawer) return;

    const focusableElements = drawer.querySelectorAll<HTMLElement>(
      'button:not([disabled]), [tabindex]:not([tabindex="-1"])',
    );
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    firstElement?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        if (e.shiftKey && document.activeElement === firstElement) {
          e.preventDefault();
          lastElement?.focus();
        } else if (!e.shiftKey && document.activeElement === lastElement) {
          e.preventDefault();
          firstElement?.focus();
        }
      }
    };

    drawer.addEventListener('keydown', handleKeyDown);
    return () => drawer.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (!skipRequest) return;
    confirmRef.current?.focus();
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.stopPropagation();
      setSkipRequest(null);
    };
    window.addEventListener('keydown', handleEscape, true);
    return () => window.removeEventListener('keydown', handleEscape, true);
  }, [skipRequest]);

  const confirmSkip = () => {
    if (!skipRequest) return;
    if (skipRequest.kind === 'realm') onSelectRealm(Number(skipRequest.targetId));
    else onSelectLesson(skipRequest.targetId);
    setSkipRequest(null);
  };

  return (
    <div className="curriculum-drawer-content" ref={drawerRef} role="dialog" aria-modal="true" aria-label="Curriculum">
      <div className="curriculum-header">
        <div className="curriculum-header-top">
          <h2 className="curriculum-title">Curriculum</h2>
          <button
            type="button"
            className="btn btn-quiet curriculum-close-btn"
            onClick={onClose}
            aria-label="Close curriculum drawer"
          >
            <Icon name="close" size={16} />
          </button>
        </div>

        <div className="curriculum-progress-summary">
          <div className="curriculum-progress-meta">
            <span>Overall progress</span>
            <span>
              {totalCompleted} of {TOTAL_LESSONS} done ({overallPercent}%)
            </span>
          </div>
          <div className="curriculum-overall-track">
            <div className="curriculum-overall-fill" style={{ width: `${overallPercent}%` }} />
          </div>
        </div>
      </div>

      {/* Realm Selector: 8 Numbered Tabs */}
      <div className="realm-selector" role="tablist" aria-label="Select realm">
        {REALMS.map((item) => {
          const isRealmUnlocked = save.xp >= item.unlockXp;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={item.id === realm.id}
              className={`realm-btn ${item.id === realm.id ? 'active' : ''} ${!isRealmUnlocked ? 'realm-locked' : ''}`}
              onClick={() => {
                if (!isRealmUnlocked) {
                  setSkipRequest({
                    kind: 'realm',
                    targetId: String(item.id),
                    title: `Realm ${item.id} · ${item.name}`,
                    body: `This realm opens at ${item.unlockXp} XP and you have ${save.xp} XP. Skipping ahead drops you into its first lesson, without the practice that came before it.`,
                    confirmLabel: 'Enter realm',
                  });
                  return;
                }
                onSelectRealm(item.id);
              }}
              title={
                isRealmUnlocked
                  ? `Realm ${item.id}: ${item.name}`
                  : `Realm ${item.id}: ${item.name} (${item.unlockXp} XP to unlock)`
              }
            >
              <span>{item.id}</span>
              {!isRealmUnlocked ? <Icon name="lock" size={10} /> : null}
            </button>
          );
        })}
      </div>

      {skipRequest ? (
        <div className="skip-confirm" role="alertdialog" aria-labelledby="skip-confirm-title">
          <div className="skip-confirm-head">
            <span className="skip-confirm-eyebrow">Skip ahead</span>
            <button
              type="button"
              className="skip-confirm-dismiss"
              onClick={() => setSkipRequest(null)}
              aria-label="Cancel skip ahead"
            >
              <Icon name="close" size={13} />
            </button>
          </div>
          <p className="skip-confirm-title" id="skip-confirm-title">
            {skipRequest.title}
          </p>
          <p className="skip-confirm-body">{skipRequest.body}</p>
          <div className="skip-confirm-actions">
            <button type="button" className="btn btn-quiet" onClick={() => setSkipRequest(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" ref={confirmRef} onClick={confirmSkip}>
              {skipRequest.confirmLabel}
            </button>
          </div>
        </div>
      ) : null}

      {/* Selected Realm Summary */}
      <div className="realm-summary">
        <div className="realm-summary-header">
          <h3 className="realm-summary-title">{realm.name}</h3>
          <span className="realm-summary-done">
            {completedInRealm}/{realmLessons.length} done
          </span>
        </div>
        <p className="realm-summary-desc">{realm.tagline}</p>
      </div>

      {/* Lesson List */}
      <div className="lesson-list" role="list">
        {realm.lessons.map((entry, index) => {
          const progress = save.lessons[entry.id];
          const stars = progress?.bestStars ?? 0;
          const isDone = stars > 0;
          const isActive = entry.id === lesson.id;
          const prevLesson = index > 0 ? realm.lessons[index - 1] : null;
          const isPrevDone = prevLesson ? (save.lessons[prevLesson.id]?.bestStars ?? 0) > 0 : true;
          const isUnlocked = index === 0 || isPrevDone || isDone;

          const isExam = Boolean(entry.isTrial);
          const isProject =
            !isExam &&
            Boolean(
              entry.isProject ||
                entry.exerciseType === 'project' ||
                entry.chip?.toLowerCase().includes('project') ||
                entry.title.toLowerCase().startsWith('mini-project'),
            );

          const displayTitle = entry.title
            .replace(/\bMINI-PROJECT\b/gi, 'Mini-project')
            .replace(/\bULTIMATE TRIAL\b/gi, 'Ultimate trial');

          const rawChip = entry.chip || (isExam ? 'Ultimate trial' : isProject ? 'Mini-project' : 'Python');
          const displayChip =
            rawChip.toUpperCase() === 'MINI-PROJECT'
              ? 'Mini-project'
              : rawChip.toUpperCase() === 'ULTIMATE TRIAL'
                ? 'Ultimate trial'
                : rawChip;

          return (
            <div
              key={entry.id}
              className={`lesson-item ${isActive ? 'active' : ''} ${!isUnlocked ? 'locked' : ''}`}
              data-testid={`lesson-${entry.id}`}
            >
              <div className="lesson-status-icon" aria-hidden="true">
                {isDone ? (
                  <span className="lesson-icon-done">
                    <Icon name="check" size={14} />
                  </span>
                ) : isUnlocked ? (
                  <svg className="lesson-icon-available" width="14" height="14" viewBox="0 0 14 14">
                    <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
                  </svg>
                ) : (
                  <span className="lesson-icon-locked">
                    <Icon name="lock" size={12} />
                  </span>
                )}
              </div>

              <button
                type="button"
                className="lesson-item-main"
                disabled={!isUnlocked}
                onClick={() => {
                  onSelectLesson(entry.id);
                  onClose();
                }}
                aria-current={isActive ? 'true' : undefined}
              >
                <div className="lesson-item-top">
                  <span className="lesson-item-title">{displayTitle}</span>
                  {isExam ? (
                    <span className="lesson-badge">Exam</span>
                  ) : isProject ? (
                    <span className="lesson-badge">Project</span>
                  ) : null}
                </div>

                <div className="lesson-item-meta">
                  <span className="lesson-item-topic" translate="no">{displayChip}</span>
                  <span className="lesson-item-sep">·</span>
                  <span className="lesson-item-time">{entry.minutes || 5} min</span>
                </div>
              </button>

              {stars > 0 ? (
                <div className="lesson-item-stars" aria-label={`${stars} stars earned`}>
                  {Array.from({ length: Math.min(3, stars) }).map((_, i) => (
                    <span key={i} className="star-filled">
                      ★
                    </span>
                  ))}
                </div>
              ) : null}

              {!isUnlocked && !isActive && (
                <button
                  type="button"
                  className="btn btn-quiet skip-ahead-btn"
                  onClick={() => {
                    setSkipRequest({
                      kind: 'lesson',
                      targetId: entry.id,
                      title: displayTitle,
                      body: 'This lesson comes after ones you have not cleared yet. Opening it now is allowed — you can always come back and fill the gap.',
                      confirmLabel: 'Open lesson',
                    });
                  }}
                >
                  Skip ahead
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
