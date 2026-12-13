import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Bell,
  BookOpen,
  Check,
  CircleDot,
  Command,
  FileText,
  LoaderCircle,
  Moon,
  Search,
  Settings2,
  Sun,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getErrorMessage, issuesApi, notesApi } from '../api'

function getRecentActivities(issues, notes) {
  return [
    ...issues.map((issue) => ({
      id: `issue-${issue._id}`,
      title: issue.title,
      detail: `Issue · ${issue.status || 'Open'}`,
      date: issue.updatedAt || issue.createdAt,
      path: `/issues?focus=${encodeURIComponent(issue._id)}`,
      icon: CircleDot,
      tone: 'activity-violet',
    })),
    ...notes.map((note) => ({
      id: `note-${note._id}`,
      title: note.title,
      detail: `Note · ${note.category || 'Uncategorized'}`,
      date: note.updatedAt || note.createdAt,
      path: `/notes?focus=${encodeURIComponent(note._id)}`,
      icon: BookOpen,
      tone: 'activity-blue',
    })),
  ]
    .filter((activity) => activity.date && !Number.isNaN(new Date(activity.date).getTime()))
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 8)
}

function SearchPanel({ onClose }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState({ issues: [], notes: [] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  useEffect(() => {
    const term = query.trim()
    let active = true
    const timer = window.setTimeout(async () => {
      if (!term) {
        setResults({ issues: [], notes: [] })
        setError('')
        setLoading(false)
        return
      }

      setLoading(true)
      setError('')
      try {
        const [issues, notes] = await Promise.all([
          issuesApi.list({ search: term }),
          notesApi.list({ search: term }),
        ])
        if (active) setResults({ issues, notes })
      } catch (requestError) {
        if (active) setError(getErrorMessage(requestError))
      } finally {
        if (active) setLoading(false)
      }
    }, 220)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [query])

  function openResult(path) {
    navigate(path)
    onClose()
  }

  const hasResults = results.issues.length > 0 || results.notes.length > 0

  return (
    <div className="header-popover search-popover" role="dialog" aria-label="Global search">
      <label className="global-search-input">
        <Search size={17} />
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') onClose()
            if (event.key === 'Enter' && results.issues[0]) {
              openResult(`/issues?focus=${encodeURIComponent(results.issues[0]._id)}`)
            } else if (event.key === 'Enter' && results.notes[0]) {
              openResult(`/notes?focus=${encodeURIComponent(results.notes[0]._id)}`)
            }
          }}
          placeholder="Search issues and notes…"
          aria-label="Search issues and notes"
        />
        <button type="button" className="popover-icon-button" onClick={onClose} aria-label="Close search"><X size={16} /></button>
      </label>
      <div className="global-search-results" aria-live="polite">
        {!query.trim() && <p className="popover-hint">Search across issue titles, descriptions, and note content.</p>}
        {loading && <div className="popover-state"><LoaderCircle className="spin" size={16} /> Searching workspace…</div>}
        {error && <div className="popover-error" role="alert">{error}</div>}
        {!loading && !error && query.trim() && !hasResults && <p className="popover-hint">No matching issues or notes.</p>}
        {!loading && !error && results.issues.length > 0 && (
          <section className="search-result-group">
            <span className="popover-section-label">ISSUES</span>
            {results.issues.slice(0, 5).map((issue) => (
              <button type="button" className="search-result" key={issue._id} onClick={() => openResult(`/issues?focus=${encodeURIComponent(issue._id)}`)}>
                <span className="result-icon result-issue"><CircleDot size={15} /></span>
                <span><strong>{issue.title}</strong><small>{issue.status} · {issue.priority}</small></span>
              </button>
            ))}
          </section>
        )}
        {!loading && !error && results.notes.length > 0 && (
          <section className="search-result-group">
            <span className="popover-section-label">DEVELOPER NOTES</span>
            {results.notes.slice(0, 5).map((note) => (
              <button type="button" className="search-result" key={note._id} onClick={() => openResult(`/notes?focus=${encodeURIComponent(note._id)}`)}>
                <span className="result-icon result-note"><FileText size={15} /></span>
                <span><strong>{note.title}</strong><small>{note.category || 'Uncategorized'}</small></span>
              </button>
            ))}
          </section>
        )}
      </div>
      <div className="popover-footer"><span><kbd>↵</kbd> Open first result</span><span><kbd>esc</kbd> Close</span></div>
    </div>
  )
}

function NotificationsPanel({ issues, notes, onClose }) {
  const navigate = useNavigate()
  const activities = useMemo(() => getRecentActivities(issues, notes), [issues, notes])

  return (
    <div className="header-popover notifications-popover" role="dialog" aria-label="Recent activity">
      <div className="popover-heading">
        <div><h3>Notifications</h3><p>Recent issue and note activity</p></div>
        <button type="button" className="popover-icon-button" onClick={onClose} aria-label="Close notifications"><X size={16} /></button>
      </div>
      {activities.length ? (
        <div className="notification-list">
          {activities.map((activity) => {
            const Icon = activity.icon
            return (
              <button
                type="button"
                className="notification-item"
                key={activity.id}
                onClick={() => {
                  navigate(activity.path)
                  onClose()
                }}
              >
                <span className={`activity-icon ${activity.tone}`}><Icon size={15} /></span>
                <span className="notification-copy"><strong>{activity.title}</strong><small>{activity.detail}</small></span>
                <time>{new Date(activity.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time>
              </button>
            )
          })}
        </div>
      ) : (
        <div className="notification-empty">
          <span><Bell size={19} /></span>
          <strong>You’re all caught up</strong>
          <p>New issue and note activity will show up here.</p>
        </div>
      )}
      <div className="popover-footer"><span><Check size={13} /> Activity is based on your workspace records</span></div>
    </div>
  )
}

function ProfilePanel({ onClose }) {
  return (
    <div className="header-popover profile-popover" role="dialog" aria-label="User profile">
      <div className="popover-heading">
        <div><h3>Profile</h3><p>Local workspace profile</p></div>
        <button type="button" className="popover-icon-button" onClick={onClose} aria-label="Close profile"><X size={16} /></button>
      </div>
      <div className="profile-summary">
        <span className="profile-large-avatar">D</span>
        <span><strong>Developer</strong><small>Personal workspace</small></span>
      </div>
      <div className="profile-app-row"><span className="profile-app-icon"><Command size={17} /></span><span><strong>devX</strong><small>Developer Productivity Workspace</small></span></div>
      <p className="profile-note">This profile is stored locally in the interface. Authentication is not enabled.</p>
    </div>
  )
}

function SettingsPanel({ theme, onThemeChange, onClose, themeSaveError }) {
  return (
    <div className="header-popover settings-popover" role="dialog" aria-label="Workspace settings">
      <div className="popover-heading">
        <div><h3>Appearance</h3><p>Choose your workspace theme</p></div>
        <button type="button" className="popover-icon-button" onClick={onClose} aria-label="Close settings"><X size={16} /></button>
      </div>
      <div className="theme-options">
        <button type="button" className={`theme-option${theme === 'light' ? ' selected' : ''}`} onClick={() => onThemeChange('light')}>
          <span className="theme-preview theme-preview-light"><Sun size={16} /></span><span><strong>Light</strong><small>Bright and focused</small></span>{theme === 'light' && <Check size={16} />}
        </button>
        <button type="button" className={`theme-option${theme === 'dark' ? ' selected' : ''}`} onClick={() => onThemeChange('dark')}>
          <span className="theme-preview theme-preview-dark"><Moon size={16} /></span><span><strong>Dark</strong><small>Easy on the eyes</small></span>{theme === 'dark' && <Check size={16} />}
        </button>
      </div>
      {themeSaveError
        ? <p className="settings-save-error">{themeSaveError}</p>
        : <p className="settings-saved"><Check size={13} /> Preference saved on this device</p>}
    </div>
  )
}

export default function HeaderControls({ active, onActiveChange, issues, notes, theme, onThemeChange, themeSaveError }) {
  const containerRef = useRef(null)

  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        onActiveChange(null)
      }
    }
    function handleEscape(event) {
      if (event.key === 'Escape') onActiveChange(null)
    }
    document.addEventListener('mousedown', handleOutsideClick)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [onActiveChange])

  return (
    <div className="header-controls" ref={containerRef}>
      <div className="header-control-group">
        <button
          type="button"
          className={`search-shortcut${active === 'search' ? ' control-active' : ''}`}
          aria-label="Search issues and notes"
          aria-expanded={active === 'search'}
          onClick={() => onActiveChange(active === 'search' ? null : 'search')}
        >
          <Search size={16} /><span>Search</span><kbd>⌘ K</kbd>
        </button>
        {active === 'search' && <SearchPanel onClose={() => onActiveChange(null)} />}
      </div>
      <div className="header-control-group">
        <button
          type="button"
          className={`icon-button notification-button${active === 'notifications' ? ' control-active' : ''}`}
          aria-label="Notifications"
          aria-expanded={active === 'notifications'}
          onClick={() => onActiveChange(active === 'notifications' ? null : 'notifications')}
        ><Bell size={18} /></button>
        {active === 'notifications' && <NotificationsPanel issues={issues} notes={notes} onClose={() => onActiveChange(null)} />}
      </div>
      <div className="header-control-group">
        <button
          type="button"
          className={`top-avatar profile-trigger${active === 'profile' ? ' control-active' : ''}`}
          aria-label="Open profile"
          aria-expanded={active === 'profile'}
          onClick={() => onActiveChange(active === 'profile' ? null : 'profile')}
        >D</button>
        {active === 'profile' && <ProfilePanel onClose={() => onActiveChange(null)} />}
      </div>
      <button
        type="button"
        className="settings-trigger"
        aria-label="Settings"
        title="Settings"
        aria-expanded={active === 'settings'}
        onClick={() => onActiveChange(active === 'settings' ? null : 'settings')}
      ><Settings2 size={17} /></button>
      {active === 'settings' && <SettingsPanel theme={theme} onThemeChange={onThemeChange} onClose={() => onActiveChange(null)} themeSaveError={themeSaveError} />}
    </div>
  )
}
