import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  CircleDot,
  Clock3,
  Command,
  Filter,
  FileText,
  LayoutDashboard,
  LoaderCircle,
  Pin,
  PinOff,
  Plus,
  Search,
  Settings2,
  ShieldAlert,
  Sparkles,
  TicketCheck,
  Trash2,
  X,
} from 'lucide-react'
import {
  Link,
  NavLink,
  Outlet,
  Route,
  Routes,
  useLocation,
  useOutletContext,
  useSearchParams,
} from 'react-router-dom'
import { getErrorMessage, issuesApi, notesApi } from './api'
import HeaderControls from './components/HeaderControls'
import './App.css'

const pageMeta = {
  '/': { title: 'Overview', subtitle: 'A clear view of your developer workspace.' },
  '/issues': { title: 'Issue tracker', subtitle: 'Track work from open to resolved.' },
  '/notes': { title: 'Developer notes', subtitle: 'Keep useful context close at hand.' },
}

function PageState({ kind = 'loading', message }) {
  if (kind === 'error') {
    return (
      <div className="state-box state-error" role="alert">
        <ShieldAlert size={20} />
        <span>{message}</span>
      </div>
    )
  }
  if (kind === 'empty') {
    return (
      <div className="state-box">
        <FileText size={22} />
        <span>{message}</span>
      </div>
    )
  }
  return (
    <div className="state-box">
      <LoaderCircle className="spin" size={20} />
      <span>{message || 'Loading workspace…'}</span>
    </div>
  )
}

function StatCard({ icon: Icon, label, value, note, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={19} /></div>
      <div className="stat-copy">
        <span className="stat-label">{label}</span>
        <strong>{value}</strong>
        <span className="stat-note">{note}</span>
      </div>
      <ArrowUpRight className="stat-arrow" size={17} />
    </article>
  )
}

function ActivityFeed({ issues, notes }) {
  const activity = useMemo(() => [
    ...issues.map((item) => ({
      id: `issue-${item._id}`,
      title: item.title,
      detail: `Issue · ${item.status || 'Open'}`,
      date: item.updatedAt || item.createdAt,
      icon: CircleDot,
      tone: 'activity-violet',
    })),
    ...notes.map((item) => ({
      id: `note-${item._id}`,
      title: item.title,
      detail: `Note · ${item.category || 'Uncategorized'}`,
      date: item.updatedAt || item.createdAt,
      icon: BookOpen,
      tone: 'activity-blue',
    })),
  ].filter((item) => item.date)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6), [issues, notes])

  if (!activity.length) {
    return <PageState kind="empty" message="Activity will appear here as you add issues and notes." />
  }

  return (
    <div className="activity-list">
      {activity.map((item) => {
        const Icon = item.icon
        return (
          <div className="activity-row" key={item.id}>
            <span className={`activity-icon ${item.tone}`}><Icon size={16} /></span>
            <div className="activity-content">
              <strong>{item.title}</strong>
              <span>{item.detail}</span>
            </div>
            <time>{new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</time>
          </div>
        )
      })}
    </div>
  )
}

function Dashboard({ issues, notes }) {
  const openCount = issues.filter((item) => item.status === 'Open').length
  const resolvedCount = issues.filter((item) => item.status === 'Resolved').length

  return (
    <div className="page-content">
      <section className="welcome-panel">
        <div>
          <span className="eyebrow"><Sparkles size={14} /> YOUR WORKSPACE</span>
          <h2>Make room for deep work.</h2>
          <p>Keep your tasks moving and your best ideas within reach.</p>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="art-orbit orbit-one" /><span className="art-orbit orbit-two" />
          <span className="art-core"><Command size={25} /></span>
          <span className="art-star star-one">✦</span><span className="art-star star-two">✧</span>
        </div>
      </section>

      <section className="stat-grid" aria-label="Workspace statistics">
        <StatCard icon={TicketCheck} label="Total issues" value={issues.length} note="Across your workspace" tone="stat-purple" />
        <StatCard icon={Clock3} label="Open issues" value={openCount} note="Ready for attention" tone="stat-amber" />
        <StatCard icon={CheckCircle2} label="Resolved" value={resolvedCount} note="Successfully completed" tone="stat-green" />
        <StatCard icon={BookOpen} label="Developer notes" value={notes.length} note="Knowledge captured" tone="stat-blue" />
      </section>

      <section className="dashboard-columns">
        <article className="surface-card activity-card">
          <div className="section-heading">
            <div><h3>Recent activity</h3><p>Your latest workspace updates</p></div>
            <span className="subtle-icon"><Activity size={17} /></span>
          </div>
          <ActivityFeed issues={issues} notes={notes} />
        </article>
        <article className="surface-card quick-card">
          <div className="section-heading">
            <div><h3>Quick actions</h3><p>Jump back into your workflow</p></div>
          </div>
          <Link className="quick-action" to="/issues">
            <span className="quick-icon quick-violet"><Plus size={18} /></span>
            <span><strong>Create an issue</strong><small>Capture a task or bug</small></span>
            <ArrowUpRight size={17} />
          </Link>
          <Link className="quick-action" to="/notes">
            <span className="quick-icon quick-blue"><FileText size={18} /></span>
            <span><strong>Write a note</strong><small>Save a useful thought</small></span>
            <ArrowUpRight size={17} />
          </Link>
          <div className="tip-card">
            <span><Sparkles size={15} /> WORKSPACE TIP</span>
            <p>Small, consistent notes make the next context switch easier.</p>
          </div>
        </article>
      </section>
    </div>
  )
}

function IssueDialog({ issue, onClose, onSave, saving, error }) {
  const [form, setForm] = useState({
    title: issue?.title || '',
    description: issue?.description || '',
    status: issue?.status || 'Open',
    priority: issue?.priority || 'Medium',
    category: issue?.category || '',
  })

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  function submit(event) {
    event.preventDefault()
    onSave(form)
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="issue-dialog-title">
        <div className="dialog-heading">
          <div><h2 id="issue-dialog-title">{issue ? 'Edit issue' : 'Create an issue'}</h2><p>Keep the details clear so work can move forward.</p></div>
          <button type="button" className="dialog-close" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        </div>
        {error && <div className="inline-error" role="alert">{error}</div>}
        <form className="form-grid" onSubmit={submit}>
          <label className="field-label field-full">Title<input autoFocus name="title" value={form.title} onChange={updateField} required maxLength={160} placeholder="What needs attention?" /></label>
          <label className="field-label field-full">Description<textarea name="description" rows="4" value={form.description} onChange={updateField} required placeholder="Add context and useful details…" /></label>
          <label className="field-label">Status<select name="status" value={form.status} onChange={updateField}><option>Open</option><option>In Progress</option><option>Resolved</option></select></label>
          <label className="field-label">Priority<select name="priority" value={form.priority} onChange={updateField}><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select></label>
          <label className="field-label field-full">Category <span className="optional-label">Optional</span><input name="category" value={form.category} onChange={updateField} placeholder="e.g. Frontend, API" /></label>
          <div className="dialog-actions field-full"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : issue ? 'Save changes' : 'Create issue'}</button></div>
        </form>
      </section>
    </div>
  )
}

function IssuePage() {
  const { reload } = useOutletContext()
  const [searchParams] = useSearchParams()
  const focusId = searchParams.get('focus')
  const [issues, setIssues] = useState([])
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dialogError, setDialogError] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [mutationError, setMutationError] = useState('')

  const loadIssues = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await issuesApi.list({
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status ? { status } : {}),
        ...(priority ? { priority } : {}),
      })
      setIssues(data)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [search, status, priority])

  useEffect(() => {
    const timer = window.setTimeout(loadIssues, 0)
    return () => window.clearTimeout(timer)
  }, [loadIssues])
  useEffect(() => {
    if (!loading && focusId) {
      document.getElementById(`issue-${focusId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [loading, focusId, issues])

  function openCreate() {
    setEditing(null)
    setDialogError('')
    setDialogOpen(true)
  }

  function openEdit(issue) {
    setEditing(issue)
    setDialogError('')
    setDialogOpen(true)
  }

  async function saveIssue(data) {
    setSaving(true)
    setDialogError('')
    try {
      if (editing) await issuesApi.update(editing._id, data)
      else await issuesApi.create(data)
      setDialogOpen(false)
      await Promise.all([loadIssues(), reload()])
    } catch (requestError) {
      setDialogError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  async function deleteIssue(issue) {
    if (!window.confirm(`Delete "${issue.title}"? This cannot be undone.`)) return
    setMutationError('')
    try {
      await issuesApi.remove(issue._id)
      await Promise.all([loadIssues(), reload()])
    } catch (requestError) {
      setMutationError(getErrorMessage(requestError))
    }
  }

  return (
    <div className="page-content module-content">
      <div className="module-toolbar">
        <div className="module-intro"><h2>All issues <span>{issues.length}</span></h2><p>Organize and prioritize the work that matters.</p></div>
        <button className="button button-primary create-button" type="button" onClick={openCreate}><Plus size={16} /> New issue</button>
      </div>
      <div className="filter-bar">
        <label className="search-field"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search issues…" aria-label="Search issues" /></label>
        <span className="filter-label"><Filter size={14} />Filter</span>
        <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter by status"><option value="">All statuses</option><option>Open</option><option>In Progress</option><option>Resolved</option></select>
        <select value={priority} onChange={(event) => setPriority(event.target.value)} aria-label="Filter by priority"><option value="">All priorities</option><option>Low</option><option>Medium</option><option>High</option><option>Critical</option></select>
      </div>
      {mutationError && <div className="inline-error" role="alert">{mutationError}</div>}
      {loading ? <PageState /> : error ? <><PageState kind="error" message={`Couldn't load issues: ${error}`} /><button className="button button-primary retry-button" onClick={loadIssues} type="button">Try again</button></> : issues.length === 0 ? (
        <div className="empty-panel"><span className="empty-icon"><TicketCheck size={23} /></span><h3>{search || status || priority ? 'No matching issues' : 'Your issue list is clear'}</h3><p>{search || status || priority ? 'Try adjusting your search or filters.' : 'Create an issue to keep track of work and bugs.'}</p>{!search && !status && !priority && <button className="button button-primary" onClick={openCreate} type="button"><Plus size={15} /> Create first issue</button>}</div>
      ) : (
        <div className="issue-list">
          {issues.map((issue) => (
            <article className={`issue-card${focusId === issue._id ? ' focused-record' : ''}`} id={`issue-${issue._id}`} key={issue._id}>
              <span className={`issue-mark issue-${(issue.priority || 'medium').toLowerCase()}`}><CircleDot size={18} /></span>
              <div className="issue-main">
                <div className="issue-title-line"><h3>{issue.title}</h3><span className={`status-pill status-${(issue.status || 'open').toLowerCase().replaceAll(' ', '-')}`}>{issue.status}</span></div>
                <p>{issue.description}</p>
                <div className="issue-meta"><span className={`priority-label priority-${(issue.priority || 'medium').toLowerCase()}`}>{issue.priority} priority</span>{issue.category && <span>{issue.category}</span>}<time>{issue.updatedAt ? new Date(issue.updatedAt).toLocaleDateString() : ''}</time></div>
              </div>
              <div className="issue-actions"><button type="button" onClick={() => openEdit(issue)}>Edit</button><button type="button" className="delete-action" onClick={() => deleteIssue(issue)} aria-label={`Delete ${issue.title}`}><Trash2 size={15} /></button></div>
            </article>
          ))}
        </div>
      )}
      {dialogOpen && <IssueDialog issue={editing} onClose={() => setDialogOpen(false)} onSave={saveIssue} saving={saving} error={dialogError} />}
    </div>
  )
}

function NoteDialog({ note, onClose, onSave, saving, error }) {
  const [form, setForm] = useState({
    title: note?.title || '',
    content: note?.content || '',
    category: note?.category || '',
    tags: (note?.tags || []).join(', '),
    isPinned: note?.isPinned || false,
  })

  function updateField(event) {
    const { name, value, checked, type } = event.target
    setForm((current) => ({ ...current, [name]: type === 'checkbox' ? checked : value }))
  }

  function submit(event) {
    event.preventDefault()
    onSave({
      ...form,
      tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
    })
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose()
    }}>
      <section className="dialog-card" role="dialog" aria-modal="true" aria-labelledby="note-dialog-title">
        <div className="dialog-heading">
          <div><h2 id="note-dialog-title">{note ? 'Edit note' : 'Write a note'}</h2><p>Capture the details you’ll want to find later.</p></div>
          <button type="button" className="dialog-close" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        </div>
        {error && <div className="inline-error" role="alert">{error}</div>}
        <form className="form-grid" onSubmit={submit}>
          <label className="field-label field-full">Title<input autoFocus name="title" value={form.title} onChange={updateField} required maxLength={160} placeholder="Give this note a title" /></label>
          <label className="field-label field-full">Content<textarea name="content" rows="6" value={form.content} onChange={updateField} required placeholder="Write down the useful context…" /></label>
          <label className="field-label">Category<input name="category" value={form.category} onChange={updateField} placeholder="e.g. Engineering" /></label>
          <label className="field-label">Tags <span className="optional-label">Comma separated</span><input name="tags" value={form.tags} onChange={updateField} placeholder="react, api, tips" /></label>
          <label className="pin-checkbox field-full"><input type="checkbox" name="isPinned" checked={form.isPinned} onChange={updateField} /><span>Pin this note for quick access</span></label>
          <div className="dialog-actions field-full"><button type="button" className="button button-quiet" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving…' : note ? 'Save changes' : 'Create note'}</button></div>
        </form>
      </section>
    </div>
  )
}

function NotesPage() {
  const { notes: allNotes, reload } = useOutletContext()
  const [searchParams] = useSearchParams()
  const focusId = searchParams.get('focus')
  const [notes, setNotes] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [dialogError, setDialogError] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [mutationError, setMutationError] = useState('')

  const loadNotes = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const data = await notesApi.list({
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(category ? { category } : {}),
      })
      setNotes(data)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [search, category])

  useEffect(() => {
    const timer = window.setTimeout(loadNotes, 0)
    return () => window.clearTimeout(timer)
  }, [loadNotes])
  useEffect(() => {
    if (!loading && focusId) {
      document.getElementById(`note-${focusId}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [loading, focusId, notes])

  function openCreate() {
    setEditing(null)
    setDialogError('')
    setDialogOpen(true)
  }

  function openEdit(note) {
    setEditing(note)
    setDialogError('')
    setDialogOpen(true)
  }

  async function saveNote(data) {
    setSaving(true)
    setDialogError('')
    try {
      if (editing) await notesApi.update(editing._id, data)
      else await notesApi.create(data)
      setDialogOpen(false)
      await Promise.all([loadNotes(), reload()])
    } catch (requestError) {
      setDialogError(getErrorMessage(requestError))
    } finally {
      setSaving(false)
    }
  }

  async function togglePin(note) {
    setMutationError('')
    try {
      await notesApi.setPinned(note._id, !note.isPinned)
      await Promise.all([loadNotes(), reload()])
    } catch (requestError) {
      setMutationError(getErrorMessage(requestError))
    }
  }

  async function deleteNote(note) {
    if (!window.confirm(`Delete "${note.title}"? This cannot be undone.`)) return
    setMutationError('')
    try {
      await notesApi.remove(note._id)
      await Promise.all([loadNotes(), reload()])
    } catch (requestError) {
      setMutationError(getErrorMessage(requestError))
    }
  }

  const categories = [...new Set(allNotes.map((note) => note.category).filter(Boolean))]

  return (
    <div className="page-content module-content">
      <div className="module-toolbar">
        <div className="module-intro"><h2>All notes <span>{notes.length}</span></h2><p>Your collected knowledge, ready when you need it.</p></div>
        <button className="button button-primary create-button" type="button" onClick={openCreate}><Plus size={16} /> New note</button>
      </div>
      <div className="filter-bar">
        <label className="search-field"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search notes…" aria-label="Search notes" /></label>
        <span className="filter-label"><Filter size={14} />Filter</span>
        <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category">
          <option value="">All categories</option>
          {categories.map((item) => <option key={item} value={item}>{item}</option>)}
        </select>
      </div>
      {mutationError && <div className="inline-error" role="alert">{mutationError}</div>}
      {loading ? <PageState /> : error ? <><PageState kind="error" message={`Couldn't load notes: ${error}`} /><button className="button button-primary retry-button" onClick={loadNotes} type="button">Try again</button></> : notes.length === 0 ? (
        <div className="empty-panel"><span className="empty-icon"><BookOpen size={23} /></span><h3>{search || category ? 'No matching notes' : 'Start your knowledge library'}</h3><p>{search || category ? 'Try another search or category.' : 'Save a tip, decision, or useful bit of context.'}</p>{!search && !category && <button className="button button-primary" onClick={openCreate} type="button"><Plus size={15} /> Write your first note</button>}</div>
      ) : (
        <div className="notes-grid">
          {notes.map((note) => (
            <article className={`note-card${note.isPinned ? ' note-pinned' : ''}${focusId === note._id ? ' focused-record' : ''}`} id={`note-${note._id}`} key={note._id}>
              <div className="note-card-top"><span className="note-category">{note.category || 'Uncategorized'}</span><button type="button" className={`pin-button${note.isPinned ? ' pinned' : ''}`} onClick={() => togglePin(note)} aria-label={note.isPinned ? `Unpin ${note.title}` : `Pin ${note.title}`}>{note.isPinned ? <Pin size={15} /> : <PinOff size={15} />}</button></div>
              <h3>{note.title}</h3>
              <p className="note-content">{note.content}</p>
              {note.tags?.length > 0 && <div className="tag-row">{note.tags.map((tag) => <span className="note-tag" key={tag}>{tag}</span>)}</div>}
              <div className="note-card-footer"><time>{note.updatedAt ? new Date(note.updatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : ''}</time><div><button type="button" onClick={() => openEdit(note)}>Edit</button><button type="button" className="delete-action" onClick={() => deleteNote(note)} aria-label={`Delete ${note.title}`}><Trash2 size={14} /></button></div></div>
            </article>
          ))}
        </div>
      )}
      {dialogOpen && <NoteDialog note={editing} onClose={() => setDialogOpen(false)} onSave={saveNote} saving={saving} error={dialogError} />}
    </div>
  )
}

function AppLayout() {
  const location = useLocation()
  const [workspace, setWorkspace] = useState({ issues: [], notes: [] })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeHeaderControl, setActiveHeaderControl] = useState(null)
  const [themeSaveError, setThemeSaveError] = useState('')
  const [theme, setTheme] = useState(() => {
    try {
      return window.localStorage.getItem('devx-theme') === 'dark' ? 'dark' : 'light'
    } catch {
      return 'light'
    }
  })

  const loadWorkspace = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const [issues, notes] = await Promise.all([issuesApi.list(), notesApi.list()])
      setWorkspace({ issues, notes })
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = window.setTimeout(loadWorkspace, 0)
    return () => window.clearTimeout(timer)
  }, [loadWorkspace])
  useEffect(() => {
    function handleSearchShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setActiveHeaderControl((current) => current === 'search' ? null : 'search')
      }
    }
    window.addEventListener('keydown', handleSearchShortcut)
    return () => window.removeEventListener('keydown', handleSearchShortcut)
  }, [])

  const meta = pageMeta[location.pathname] || pageMeta['/']
  const navClass = ({ isActive }) => `nav-link${isActive ? ' active' : ''}`

  return (
    <div className={`app-shell theme-${theme}`}>
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="brand-mark"><Command size={19} strokeWidth={2.5} /></span>
          <span>dev<span className="brand-accent">X</span><small>WORKSPACE</small></span>
        </Link>
        <div className="workspace-switcher">
          <span className="workspace-avatar">N</span>
          <span><strong>My workspace</strong><small>Personal space</small></span>
          <ArrowDownRight size={15} />
        </div>
        <span className="nav-caption">WORKSPACE</span>
        <nav className="main-nav" aria-label="Main navigation">
          <NavLink end to="/" className={navClass}><LayoutDashboard size={18} />Overview</NavLink>
          <NavLink to="/issues" className={navClass}><TicketCheck size={18} />Issue tracker<span className="nav-count">{workspace.issues.length}</span></NavLink>
          <NavLink to="/notes" className={navClass}><BookOpen size={18} />Developer notes<span className="nav-count">{workspace.notes.length}</span></NavLink>
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-status"><span className={`status-dot${error ? ' offline' : ''}`} />{error ? 'API unavailable' : 'Workspace connected'}</div>
          <button className="nav-link utility-link" type="button" onClick={() => setActiveHeaderControl((current) => current === 'settings' ? null : 'settings')}><Settings2 size={18} />Settings</button>
          <div className="profile-card">
            <span className="profile-avatar">N</span>
            <span><strong>Developer</strong><small>Personal account</small></span>
            <span className="profile-more">···</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{meta.title}</strong></div>
          <div className="topbar-actions">
            <HeaderControls
              active={activeHeaderControl}
              onActiveChange={setActiveHeaderControl}
              issues={workspace.issues}
              notes={workspace.notes}
              theme={theme}
              onThemeChange={(nextTheme) => {
                try {
                  window.localStorage.setItem('devx-theme', nextTheme)
                  setThemeSaveError('')
                  setTheme(nextTheme)
                } catch {
                  setThemeSaveError('This browser blocked saving your theme preference.')
                  setTheme(nextTheme)
                }
              }}
              themeSaveError={themeSaveError}
            />
          </div>
        </header>
        <div className="page-header">
          <div><h1>{meta.title}</h1><p>{meta.subtitle}</p></div>
          <div className="page-date"><span className="live-dot" />LIVE WORKSPACE</div>
        </div>
        {loading ? <PageState /> : error ? (
          <div className="page-content">
            <PageState kind="error" message={`Couldn't load workspace data: ${error}`} />
            <button className="button button-primary retry-button" onClick={loadWorkspace} type="button">Try again</button>
          </div>
        ) : (
          <Outlet context={{ ...workspace, reload: loadWorkspace }} />
        )}
      </main>
    </div>
  )
}

function DashboardRoute() {
  const { issues, notes } = useOutletContext()
  return <Dashboard issues={issues} notes={notes} />
}

function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<DashboardRoute />} />
        <Route path="issues" element={<IssuePage />} />
        <Route path="notes" element={<NotesPage />} />
        <Route path="*" element={<DashboardRoute />} />
      </Route>
    </Routes>
  )
}

export { Dashboard }
export default App
