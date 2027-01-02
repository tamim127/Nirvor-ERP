'use client';

import Link from 'next/link';
import { type FormEvent, useMemo, useState } from 'react';
import { ApiError, type ProjectTaskState, apiTransitionProjectTask } from '../../lib/api-client';
import { getCachedAuthSession } from '../../lib/auth-session';
import { ErpShell } from '../erp-shell';
import '../erp-advanced.css';

type TaskColumn = 'To Do' | 'In Progress' | 'Review' | 'Completed';

interface ProjectTask {
  id: string;
  title: string;
  project: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  assignee: string;
  column: TaskColumn;
}

interface ProjectRecord {
  id: string;
  name: string;
  client: string;
  manager: string;
  progress: number;
  tasksDone: number;
  tasksTotal: number;
  milestonesDone: number;
  milestonesTotal: number;
  deadline: string;
  status: 'In Progress' | 'Review' | 'Completed';
  loggedHours: string;
  weekHours: string;
  plannedHours: string;
  team: string[];
  milestones: { title: string; state: string; done: boolean }[];
}

const COLUMNS: TaskColumn[] = ['To Do', 'In Progress', 'Review', 'Completed'];

const INITIAL_TASKS: ProjectTask[] = [
  {
    id: 't1',
    title: 'Design login & auth flow',
    project: 'Website Redesign',
    priority: 'Medium',
    dueDate: 'Dec 05',
    assignee: 'Tanvir Hasan',
    column: 'To Do',
  },
  {
    id: 't2',
    title: 'Prepare API documentation',
    project: 'Nirvor ERP Integration',
    priority: 'Medium',
    dueDate: 'Dec 08',
    assignee: 'Nusrat Jahan',
    column: 'To Do',
  },
  {
    id: 't3',
    title: 'Implement dashboard UI',
    project: 'Website Redesign',
    priority: 'High',
    dueDate: 'Nov 30',
    assignee: 'Tanvir Hasan',
    column: 'In Progress',
  },
  {
    id: 't4',
    title: 'Integrate payment gateway',
    project: 'e-Commerce Module',
    priority: 'High',
    dueDate: 'Dec 02',
    assignee: 'Rifat Karim',
    column: 'In Progress',
  },
  {
    id: 't5',
    title: 'Code review & testing',
    project: 'Nirvor ERP Integration',
    priority: 'Medium',
    dueDate: 'Nov 29',
    assignee: 'Nusrat Jahan',
    column: 'Review',
  },
  {
    id: 't6',
    title: 'UI/UX final review',
    project: 'Website Redesign',
    priority: 'Medium',
    dueDate: 'Dec 01',
    assignee: 'Sharmin Akter',
    column: 'Review',
  },
  {
    id: 't7',
    title: 'Setup project repository',
    project: 'Website Redesign',
    priority: 'Low',
    dueDate: 'Nov 24',
    assignee: 'Tanvir Hasan',
    column: 'Completed',
  },
  {
    id: 't8',
    title: 'Requirement analysis',
    project: 'Nirvor ERP Integration',
    priority: 'Low',
    dueDate: 'Nov 22',
    assignee: 'Nusrat Jahan',
    column: 'Completed',
  },
];

const INITIAL_PROJECTS: ProjectRecord[] = [
  {
    id: 'PRJ-001',
    name: 'Website Redesign',
    client: 'ABC Trading Ltd.',
    manager: 'Tanvir Hasan',
    progress: 78,
    tasksDone: 32,
    tasksTotal: 41,
    milestonesDone: 3,
    milestonesTotal: 4,
    deadline: 'Dec 15, 2026',
    status: 'In Progress',
    loggedHours: '142h 30m',
    weekHours: '24h 15m',
    plannedHours: '180h 00m',
    team: ['TH', 'NJ', 'RK', 'SA', 'AR'],
    milestones: [
      { title: 'Requirement & Planning', state: 'Completed – Nov 10, 2026', done: true },
      { title: 'UI/UX Design', state: 'Completed – Nov 18, 2026', done: true },
      { title: 'Development', state: 'In Progress – Due Nov 30, 2026', done: false },
      { title: 'Testing & Deployment', state: 'Pending – Due Dec 15, 2026', done: false },
    ],
  },
  {
    id: 'PRJ-002',
    name: 'Nirvor ERP Integration',
    client: 'Bengal Textiles',
    manager: 'Nusrat Jahan',
    progress: 64,
    tasksDone: 27,
    tasksTotal: 42,
    milestonesDone: 2,
    milestonesTotal: 4,
    deadline: 'Dec 20, 2026',
    status: 'In Progress',
    loggedHours: '118h 15m',
    weekHours: '19h 40m',
    plannedHours: '165h 00m',
    team: ['NJ', 'RK', 'AR'],
    milestones: [
      { title: 'API Mapping', state: 'Completed – Nov 12, 2026', done: true },
      { title: 'Webhook Sync', state: 'Completed – Nov 20, 2026', done: true },
      { title: 'UAT & Sign-off', state: 'In Progress – Due Dec 10, 2026', done: false },
    ],
  },
  {
    id: 'PRJ-003',
    name: 'e-Commerce Module',
    client: 'Rupayan Group',
    manager: 'Rifat Karim',
    progress: 92,
    tasksDone: 46,
    tasksTotal: 50,
    milestonesDone: 4,
    milestonesTotal: 4,
    deadline: 'Nov 30, 2026',
    status: 'Review',
    loggedHours: '210h 00m',
    weekHours: '14h 20m',
    plannedHours: '220h 00m',
    team: ['RK', 'SA', 'TH'],
    milestones: [
      { title: 'Catalog & Cart', state: 'Completed – Nov 05, 2026', done: true },
      { title: 'bKash & Nagad Checkout', state: 'Completed – Nov 22, 2026', done: true },
    ],
  },
  {
    id: 'PRJ-004',
    name: 'Mobile App (v2.0)',
    client: 'Internal Product',
    manager: 'Sharmin Akter',
    progress: 48,
    tasksDone: 19,
    tasksTotal: 40,
    milestonesDone: 1,
    milestonesTotal: 3,
    deadline: 'Dec 28, 2026',
    status: 'In Progress',
    loggedHours: '84h 45m',
    weekHours: '16h 00m',
    plannedHours: '175h 00m',
    team: ['SA', 'TH', 'NJ'],
    milestones: [
      { title: 'Architecture & Offline Sync', state: 'Completed – Nov 15, 2026', done: true },
      { title: 'POS Scanner Flow', state: 'In Progress – Due Dec 14, 2026', done: false },
    ],
  },
];

function getNextColumn(col: TaskColumn): TaskColumn {
  const idx = COLUMNS.indexOf(col);
  return COLUMNS[(idx + 1) % COLUMNS.length] ?? 'To Do';
}

function toTaskState(col: TaskColumn): ProjectTaskState {
  if (col === 'In Progress') return 'in_progress';
  if (col === 'Review') return 'review';
  if (col === 'Completed') return 'completed';
  return 'todo';
}

export default function ProjectsPage() {
  const [tasks, setTasks] = useState<ProjectTask[]>(INITIAL_TASKS);
  const [projects, setProjects] = useState<ProjectRecord[]>(INITIAL_PROJECTS);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(INITIAL_PROJECTS[0]?.id ?? '');
  const [searchQuery, setSearchQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');
  const [activeTab, setActiveTab] = useState('Task Board');
  const [modalOpen, setModalOpen] = useState(false);
  const [syncStatus, setSyncStatus] = useState<{
    mode: 'live' | 'preview';
    message: string;
  } | null>(null);

  // New project form
  const [newProjName, setNewProjName] = useState('');
  const [newProjClient, setNewProjClient] = useState('');
  const [newProjManager, setNewProjManager] = useState('Tanvir Hasan');

  const selectedProject = projects.find((p) => p.id === selectedProjectId) ?? projects[0];

  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks.filter((task) => {
      const matchesPriority = priorityFilter === 'All' || task.priority === priorityFilter;
      const matchesQuery =
        !q ||
        task.title.toLowerCase().includes(q) ||
        task.project.toLowerCase().includes(q) ||
        task.assignee.toLowerCase().includes(q);
      return matchesPriority && matchesQuery;
    });
  }, [tasks, searchQuery, priorityFilter]);

  async function handleMoveTask(taskId: string) {
    const currentTask = tasks.find((t) => t.id === taskId);
    if (!currentTask) return;
    const nextCol = getNextColumn(currentTask.column);
    setTasks((prev) =>
      prev.map((task) => (task.id === taskId ? { ...task, column: nextCol } : task)),
    );

    const session = getCachedAuthSession();
    const scope = {
      ...(session?.tenantId ? { tenantId: session.tenantId } : {}),
      ...(session?.branchId ? { branchId: session.branchId } : {}),
    };

    try {
      await apiTransitionProjectTask(
        {
          commandId: crypto.randomUUID(),
          taskId: currentTask.id,
          projectName: currentTask.project,
          toState: toTaskState(nextCol),
        },
        scope,
      );
      setSyncStatus({
        mode: 'live',
        message: `Synced with live API — "${currentTask.title}" moved to ${nextCol}.`,
      });
    } catch (error) {
      const reason =
        error instanceof ApiError
          ? error.status === 0
            ? 'API offline'
            : error.status === 401 || error.status === 403
              ? 'unauthenticated'
              : error.message
          : 'API unavailable';
      setSyncStatus({
        mode: 'preview',
        message: `Local preview mode (${reason}) — "${currentTask.title}" moved to ${nextCol} locally and not persisted to the server.`,
      });
    }
  }

  function handleQuickAddTask(column: TaskColumn) {
    const nextNum = tasks.length + 1;
    setTasks((prev) => [
      {
        id: `t-${Date.now()}`,
        title: `Sprint Task #${nextNum}`,
        project: selectedProject?.name ?? 'Website Redesign',
        priority: 'Medium',
        dueDate: 'Dec 10',
        assignee: selectedProject?.manager ?? 'Tanvir Hasan',
        column,
      },
      ...prev,
    ]);
  }

  function handleCreateProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newProjName.trim()) return;
    const idNum = 1 + projects.length;
    const created: ProjectRecord = {
      id: `PRJ-00${idNum}`,
      name: newProjName.trim(),
      client: newProjClient.trim() || 'ABC Trading Ltd.',
      manager: newProjManager,
      progress: 12,
      tasksDone: 2,
      tasksTotal: 16,
      milestonesDone: 0,
      milestonesTotal: 3,
      deadline: 'Dec 30, 2026',
      status: 'In Progress',
      loggedHours: '12h 00m',
      weekHours: '12h 00m',
      plannedHours: '120h 00m',
      team: ['TH', 'NJ'],
      milestones: [
        { title: 'Project Kickoff', state: 'In Progress – Due Dec 05, 2026', done: false },
      ],
    };
    setProjects((prev) => [created, ...prev]);
    setSelectedProjectId(created.id);
    setNewProjName('');
    setNewProjClient('');
    setModalOpen(false);
  }

  return (
    <ErpShell
      searchPlaceholder="Search project, task, milestone, member..."
      onSearchChange={setSearchQuery}
    >
      <div className="adv-page">
        <div className="adv-head">
          <div>
            <nav className="adv-breadcrumb" aria-label="Breadcrumb">
              <Link href="/erp">Projects</Link>
              <span aria-hidden="true">&gt;</span>
              <span>Projects &amp; Tasks</span>
            </nav>
            <h1 className="adv-title">Projects &amp; Tasks</h1>
            <p className="adv-subtitle">
              Plan, track and deliver projects with tasks, milestones and team collaboration.
            </p>
          </div>

          <div className="adv-head-actions">
            <button type="button" className="adv-btn-primary" onClick={() => setModalOpen(true)}>
              <span>+ New Project</span>
            </button>
          </div>
        </div>

        {syncStatus ? (
          <div
            role="status"
            aria-live="polite"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '10px 14px',
              borderRadius: 10,
              border: `1px solid ${syncStatus.mode === 'live' ? '#86efac' : '#fcd34d'}`,
              background: syncStatus.mode === 'live' ? '#f0fdf4' : '#fffbeb',
              color: syncStatus.mode === 'live' ? '#166534' : '#92400e',
              fontSize: 13,
              fontWeight: 500,
              marginBottom: 14,
            }}
          >
            <span>{syncStatus.message}</span>
            <button
              type="button"
              className="adv-btn-secondary"
              style={{ minHeight: 30, fontSize: 12, padding: '0 10px' }}
              onClick={() => setSyncStatus(null)}
              aria-label="Dismiss sync status"
            >
              Dismiss
            </button>
          </div>
        ) : null}

        {/* 5 KPIs */}
        <section className="adv-kpi-grid" aria-label="Project KPIs">
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Total Projects</div>
            <div className="adv-kpi-value">{projects.length}</div>
            <div className="adv-kpi-delta">+20.0% active</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Total Tasks</div>
            <div className="adv-kpi-value">{tasks.length + 140}</div>
            <div className="adv-kpi-delta">+12.1% velocity</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Completed</div>
            <div className="adv-kpi-value">
              {100 + tasks.filter((t) => t.column === 'Completed').length}
            </div>
            <div className="adv-kpi-delta">68.9% completion</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">In Progress</div>
            <div className="adv-kpi-value">
              {32 + tasks.filter((t) => t.column === 'In Progress').length}
            </div>
            <div className="adv-kpi-delta tone-amber">23.0% active</div>
          </div>
          <div className="adv-kpi-card">
            <div className="adv-kpi-top">Overdue</div>
            <div className="adv-kpi-value">12</div>
            <div className="adv-kpi-delta tone-red">8.1% attention</div>
          </div>
        </section>

        <div className="adv-tabs-row" role="tablist" aria-label="Project views">
          {['Task Board', 'Project List', 'Milestones', 'Time Tracking', 'Team'].map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={`adv-tab-btn ${activeTab === tab ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="adv-main-split">
          <div className="adv-left-col">
            {/* Interactive Kanban Board */}
            <section className="adv-card" aria-label="Kanban task board">
              <div className="adv-filter-bar">
                <input
                  type="search"
                  aria-label="Search tasks"
                  className="adv-search-input"
                  placeholder="Search task (e.g., title, assignee, project)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select
                  aria-label="Filter by task priority"
                  className="adv-select-pill"
                  value={priorityFilter}
                  onChange={(e) =>
                    setPriorityFilter(e.target.value as 'All' | 'High' | 'Medium' | 'Low')
                  }
                >
                  <option value="All">All Priorities</option>
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div className="adv-kanban-grid">
                {COLUMNS.map((col) => {
                  const colTasks = filteredTasks.filter((t) => t.column === col);
                  return (
                    <div key={col} className="adv-kanban-col">
                      <div className="adv-kanban-col-head">
                        <span>{col}</span>
                        <span className="adv-pill adv-pill-neutral">{colTasks.length}</span>
                      </div>
                      {colTasks.map((task) => (
                        <article key={task.id} className="adv-task-card">
                          <h3 className="adv-task-title">{task.title}</h3>
                          <p className="adv-task-project">{task.project}</p>
                          <div className="adv-task-foot">
                            <span
                              className={`adv-pill ${
                                task.priority === 'High'
                                  ? 'adv-pill-red'
                                  : task.priority === 'Medium'
                                    ? 'adv-pill-amber'
                                    : 'adv-pill-green'
                              }`}
                            >
                              {task.priority}
                            </span>
                            <span>{task.dueDate}</span>
                          </div>
                          <button
                            type="button"
                            className="adv-task-move-btn"
                            onClick={() => handleMoveTask(task.id)}
                          >
                            Move &rarr; {getNextColumn(task.column)}
                          </button>
                        </article>
                      ))}
                      <button
                        type="button"
                        className="adv-btn-secondary"
                        style={{ minHeight: 36, fontSize: 12 }}
                        onClick={() => handleQuickAddTask(col)}
                      >
                        + Add Task
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Project Overview Table */}
            <section className="adv-card" aria-label="Project overview">
              <div className="adv-card-head">
                <h2 className="adv-card-title">Project Overview</h2>
                <span className="adv-pill adv-pill-neutral">{projects.length} Projects</span>
              </div>
              <div className="adv-table-wrap">
                <table className="adv-table">
                  <thead>
                    <tr>
                      <th>Project</th>
                      <th>Manager</th>
                      <th>Progress</th>
                      <th>Tasks</th>
                      <th>Milestones</th>
                      <th>Deadline</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projects.map((proj) => (
                      <tr key={proj.id}>
                        <td>
                          <button
                            type="button"
                            className="adv-row-btn"
                            onClick={() => setSelectedProjectId(proj.id)}
                          >
                            {proj.name}
                          </button>
                        </td>
                        <td>{proj.manager}</td>
                        <td>
                          <div style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}>
                            {proj.progress}%
                          </div>
                          <div className="adv-progress-track">
                            <div
                              className="adv-progress-fill"
                              style={{ width: `${proj.progress}%` }}
                            />
                          </div>
                        </td>
                        <td>
                          {proj.tasksDone} / {proj.tasksTotal}
                        </td>
                        <td>
                          {proj.milestonesDone} / {proj.milestonesTotal}
                        </td>
                        <td>{proj.deadline}</td>
                        <td>
                          <span
                            className={`adv-pill ${
                              proj.status === 'Review' ? 'adv-pill-amber' : 'adv-pill-green'
                            }`}
                          >
                            {proj.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Right Column: Project Detail Drawer */}
          {selectedProject ? (
            <aside className="adv-right-col" aria-label="Selected project details">
              <section className="adv-card">
                <div className="adv-card-head">
                  <div>
                    <h2 className="adv-card-title">{selectedProject.name}</h2>
                    <p className="adv-card-sub">
                      {selectedProject.id} | Client: {selectedProject.client}
                    </p>
                  </div>
                  <span className="adv-pill adv-pill-green">{selectedProject.status}</span>
                </div>

                <div style={{ marginBottom: 14 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: 12.5,
                      fontWeight: 700,
                      marginBottom: 6,
                    }}
                  >
                    <span>Project Progress</span>
                    <span>{selectedProject.progress}%</span>
                  </div>
                  <div className="adv-progress-track">
                    <div
                      className="adv-progress-fill"
                      style={{ width: `${selectedProject.progress}%` }}
                    />
                  </div>
                </div>

                <div className="adv-meta-grid">
                  <div>
                    <span className="adv-meta-label">Tasks</span>
                    <span className="adv-meta-val">
                      {selectedProject.tasksDone} / {selectedProject.tasksTotal}
                    </span>
                  </div>
                  <div>
                    <span className="adv-meta-label">Milestones</span>
                    <span className="adv-meta-val">
                      {selectedProject.milestonesDone} / {selectedProject.milestonesTotal}
                    </span>
                  </div>
                  <div>
                    <span className="adv-meta-label">Deadline</span>
                    <span className="adv-meta-val">{selectedProject.deadline}</span>
                  </div>
                  <div>
                    <span className="adv-meta-label">Manager</span>
                    <span className="adv-meta-val">{selectedProject.manager}</span>
                  </div>
                </div>
              </section>

              <section className="adv-card">
                <div className="adv-card-head">
                  <h2 className="adv-card-title">Milestones</h2>
                </div>
                <ul className="adv-check-list">
                  {selectedProject.milestones.map((ms) => (
                    <li key={ms.title} className="adv-check-btn" style={{ cursor: 'default' }}>
                      <div>
                        <div style={{ fontWeight: 700 }}>{ms.title}</div>
                        <div style={{ fontSize: 11.5, color: 'var(--erp-muted)' }}>{ms.state}</div>
                      </div>
                      <span className={`adv-pill ${ms.done ? 'adv-pill-green' : 'adv-pill-amber'}`}>
                        {ms.done ? 'Done' : 'Active'}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="adv-card">
                <div className="adv-card-head">
                  <h2 className="adv-card-title">Team ({selectedProject.team.length} Members)</h2>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                  {selectedProject.team.map((initials) => (
                    <span key={initials} className="adv-pill adv-pill-green">
                      {initials}
                    </span>
                  ))}
                </div>

                <h3 className="adv-card-title" style={{ marginBottom: 8 }}>
                  Time Tracking
                </h3>
                <div className="adv-meta-grid">
                  <div>
                    <span className="adv-meta-label">Total Logged</span>
                    <span className="adv-meta-val">{selectedProject.loggedHours}</span>
                  </div>
                  <div>
                    <span className="adv-meta-label">This Week</span>
                    <span className="adv-meta-val">{selectedProject.weekHours}</span>
                  </div>
                  <div>
                    <span className="adv-meta-label">Planned</span>
                    <span className="adv-meta-val">{selectedProject.plannedHours}</span>
                  </div>
                </div>
              </section>
            </aside>
          ) : null}
        </div>
      </div>

      {modalOpen ? (
        <div
          className="adv-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="new-proj-title"
        >
          <form className="adv-modal-card" onSubmit={handleCreateProject}>
            <h2 id="new-proj-title" className="adv-card-title">
              Create New Project
            </h2>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="proj-name">
                Project Name
              </label>
              <input
                id="proj-name"
                type="text"
                className="adv-form-input"
                placeholder="Warehouse Automation Rollout"
                value={newProjName}
                onChange={(e) => setNewProjName(e.target.value)}
                required
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="proj-client">
                Client / Department
              </label>
              <input
                id="proj-client"
                type="text"
                className="adv-form-input"
                placeholder="ABC Trading Ltd."
                value={newProjClient}
                onChange={(e) => setNewProjClient(e.target.value)}
              />
            </div>
            <div className="adv-form-field">
              <label className="adv-form-label" htmlFor="proj-manager">
                Project Manager
              </label>
              <input
                id="proj-manager"
                type="text"
                className="adv-form-input"
                value={newProjManager}
                onChange={(e) => setNewProjManager(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
              <button
                type="button"
                className="adv-btn-secondary"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </button>
              <button type="submit" className="adv-btn-primary">
                Create Project
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </ErpShell>
  );
}
