import { useState, useRef, useEffect } from 'react';
import { TOTAL_LESSONS, rankForXp } from '../data/curriculum';
import type { SaveData } from '../storage/save';
import type { ThemeId } from '../data/shop';
import type { BrainMode } from './CurriculumPanel';
import { Icon, type IconName } from './Icons';

interface TopBarProps {
  save: SaveData;
  mode: 'lesson' | 'sandbox' | 'review';
  completed: number;
  dueCount?: number;
  brainMode?: BrainMode;
  stageOpen?: boolean;
  onToggleStage?: () => void;
  onBrainMode?: (mode: BrainMode) => void;
  onMode: (mode: 'lesson' | 'sandbox' | 'review') => void;
  onOpenSave: () => void;
  onToggleSound: () => void;
  onToggleSidebar: () => void;
  onSelectTheme?: (themeId: ThemeId) => void;
  offlineReady?: boolean;
}

export function TopBar({
  save,
  mode,
  completed,
  dueCount = 0,
  brainMode = 'toybox',
  stageOpen = true,
  onToggleStage,
  onBrainMode,
  onMode,
  onOpenSave,
  onToggleSound,
  onToggleSidebar,
  onSelectTheme,
  offlineReady = false,
}: TopBarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    }
    if (menuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const progressPct = Math.round((completed / TOTAL_LESSONS) * 100);
  const isLight = save.theme === 'light';
  const rank = rankForXp(save.xp);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          id="curriculum-toggle-btn"
          data-testid="curriculum-toggle-button"
          type="button"
          className="btn btn-outlined"
          onClick={onToggleSidebar}
          aria-label="Toggle curriculum drawer"
          title="Toggle curriculum"
        >
          <Icon name="menu" size={14} />
          <span className="curriculum-btn-label">Curriculum</span>
        </button>

        <span className="topbar-divider" aria-hidden="true" />

        <span className="topbar-brand" translate="no">
          <span className="brand-mark" aria-hidden="true">
            <Icon name="odyssey" size={15} />
          </span>
          <span className="topbar-brand-name">PyOdyssey</span>
        </span>

        <nav className="mode-switcher" aria-label="Workspace mode">
          <button
            type="button"
            className={`mode-tab ${mode === 'lesson' ? 'active' : ''}`}
            onClick={() => onMode('lesson')}
          >
            Learn
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === 'review' ? 'active' : ''}`}
            onClick={() => onMode('review')}
          >
            <span>Review</span>
            {dueCount > 0 ? <span className="mode-tab-badge">{dueCount}</span> : null}
          </button>
          <button
            type="button"
            className={`mode-tab ${mode === 'sandbox' ? 'active' : ''}`}
            onClick={() => onMode('sandbox')}
          >
            Sandbox
          </button>
        </nav>
      </div>

      <div className="topbar-right">
        <div
          className="topbar-xp-chip"
          title={
            rank.next
              ? `${rank.name} · ${rank.toNext} XP to ${rank.next.name}`
              : `${rank.name} · Max rank`
          }
        >
          <span className="topbar-xp-badge" aria-hidden="true">
            <Icon name={(rank.icon as IconName) || 'bolt'} size={13} />
          </span>
          <div className="topbar-xp-meta">
            <span className="topbar-xp-text">
              <span className="topbar-xp-rank">{rank.name}</span> · {save.xp.toLocaleString()} XP
            </span>
            <div className="topbar-xp-track" aria-hidden="true">
              <div className="topbar-xp-fill" style={{ width: `${Math.round(rank.progress * 100)}%` }} />
            </div>
          </div>
        </div>

        <div className="topbar-progress-wrap" title={`${completed} of ${TOTAL_LESSONS} lessons completed (${progressPct}%)`}>
          <span className="topbar-progress-label">
            {completed}/{TOTAL_LESSONS}
          </span>
        </div>

        <div className="topbar-streak" title={`${save.streak} day streak`}>
          <span className="streak-dot" aria-hidden="true" />
          <span>{save.streak}d</span>
        </div>

        {offlineReady ? (
          <div className="topbar-offline-pill" title="PyOdyssey is cached and ready to use offline">
            <span className="offline-dot" aria-hidden="true" />
            <span>Offline ready</span>
          </div>
        ) : null}

        {mode !== 'review' && onToggleStage ? (
          <button
            type="button"
            className="btn-icon topbar-stage-toggle"
            onClick={onToggleStage}
            aria-label={stageOpen ? 'Hide live machine stage' : 'Show live machine stage'}
            title={stageOpen ? 'Hide live machine stage' : 'Show live machine stage'}
          >
            <Icon name="layers" size={15} />
          </button>
        ) : null}

        {onSelectTheme ? (
          <button
            type="button"
            className="btn-icon"
            onClick={() => onSelectTheme(isLight ? 'dark' : 'light')}
            aria-label={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
            title={isLight ? 'Switch to dark theme' : 'Switch to light theme'}
          >
            <Icon name={isLight ? 'moon' : 'sun'} size={15} />
          </button>
        ) : null}

        <button
          type="button"
          className="btn-icon"
          onClick={onOpenSave}
          aria-label="Open save terminal"
          title="Save & export progress"
        >
          <Icon name="save" size={15} />
        </button>

        <div ref={menuRef} className="more-menu-container">
          <button
            type="button"
            className="btn btn-quiet"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="More options"
            aria-expanded={menuOpen}
          >
            <span>More</span>
            <Icon name="chevron-down" size={13} />
          </button>

          {menuOpen ? (
            <div className="menu-dropdown" role="menu">
              {onBrainMode && (
                <button
                  type="button"
                  className="menu-item"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    onBrainMode(brainMode === 'toybox' ? 'hood' : 'toybox');
                  }}
                >
                  <span>Explanation depth</span>
                  <span className="menu-item-meta">{brainMode === 'toybox' ? 'Simple' : 'Detailed'}</span>
                </button>
              )}

              <button
                type="button"
                className="menu-item"
                role="menuitem"
                data-testid="review-mode-button"
                onClick={() => {
                  setMenuOpen(false);
                  onMode(mode === 'lesson' ? 'review' : 'lesson');
                }}
              >
                <span>{mode === 'review' ? 'Return to campaign' : 'Review deck'}</span>
                {mode !== 'review' ? <span className="menu-item-meta">{dueCount} due</span> : null}
              </button>

              <button
                type="button"
                className="menu-item"
                role="menuitem"
                data-testid={mode === 'sandbox' ? 'campaign-mode-button' : 'sandbox-mode-button'}
                onClick={() => {
                  setMenuOpen(false);
                  onMode(mode === 'sandbox' ? 'lesson' : 'sandbox');
                }}
              >
                <span>{mode === 'sandbox' ? 'Return to campaign' : 'Sandbox playground'}</span>
              </button>

              <div className="menu-divider" />

              <button
                type="button"
                className="menu-item"
                role="menuitem"
                data-testid="open-save-button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenSave();
                }}
              >
                <span>Save and export</span>
              </button>

              <button
                type="button"
                className="menu-item"
                role="menuitem"
                onClick={() => {
                  setMenuOpen(false);
                  onToggleSound();
                }}
              >
                <span>Sound effects</span>
                <span className="menu-item-meta">{save.muted ? 'Off' : 'On'}</span>
              </button>

              {onSelectTheme ? (
                <>
                  <div className="menu-divider" />
                  <button
                    type="button"
                    className="menu-item"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      onSelectTheme(isLight ? 'dark' : 'light');
                    }}
                  >
                    <span>{isLight ? 'Dark theme' : 'Light theme'}</span>
                  </button>
                </>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
