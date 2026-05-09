import { useEffect, useState } from 'react';
import { login, signup, fetchProjects, createProject, fetchDashboard, fetchProjectDetails, fetchTasks, createTask, updateTask, inviteMember } from './api';

const defaultForm = { name: '', email: '', password: '', role: 'member' };

function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('taskManagerUser')) || null);
  const [token, setToken] = useState(localStorage.getItem('taskManagerToken') || '');
  const [authMode, setAuthMode] = useState('login');
  const [authForm, setAuthForm] = useState(defaultForm);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [projectDetail, setProjectDetail] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [dashboard, setDashboard] = useState(null);
  const [message, setMessage] = useState('');
  const [projectForm, setProjectForm] = useState({ name: '', description: '' });
  const [taskForm, setTaskForm] = useState({ title: '', description: '', assigneeId: '', dueDate: '' });
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'member' });

  useEffect(() => {
    if (token) {
      loadProjects();
      loadDashboard();
    }
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    const result = await login({ email: authForm.email, password: authForm.password });
    if (result.token) {
      setToken(result.token);
      setUser(result.user);
      localStorage.setItem('taskManagerToken', result.token);
      localStorage.setItem('taskManagerUser', JSON.stringify(result.user));
      setMessage('Login successful');
    } else {
      setMessage(result.error || 'Login failed');
    }
  }

  async function handleSignup(e) {
    e.preventDefault();
    const result = await signup(authForm);
    if (result.token) {
      setToken(result.token);
      setUser(result.user);
      localStorage.setItem('taskManagerToken', result.token);
      localStorage.setItem('taskManagerUser', JSON.stringify(result.user));
      setMessage('Signup successful');
    } else {
      setMessage(result.error || 'Signup failed');
    }
  }

  function handleLogout() {
    setToken('');
    setUser(null);
    setProjects([]);
    setSelectedProject(null);
    localStorage.removeItem('taskManagerToken');
    localStorage.removeItem('taskManagerUser');
  }

  async function loadProjects() {
    const result = await fetchProjects(token);
    if (result.projects) setProjects(result.projects);
    else setMessage(result.error || 'Unable to load projects');
  }

  async function loadDashboard() {
    const result = await fetchDashboard(token);
    if (!result.error) setDashboard(result);
  }

  async function loadProject(projectId) {
    setSelectedProject(projectId);
    const detail = await fetchProjectDetails(token, projectId);
    if (detail.project) {
      setProjectDetail(detail.project);
      setTasks(await fetchTasks(token, projectId).then(r => r.tasks || []));
    }
  }

  async function handleProjectCreate(e) {
    e.preventDefault();
    const result = await createProject(token, projectForm);
    if (result.project) {
      setProjectForm({ name: '', description: '' });
      loadProjects();
      setMessage('Project created');
    } else {
      setMessage(result.error || 'Failed to create project');
    }
  }

  async function handleTaskCreate(e) {
    e.preventDefault();
    const result = await createTask(token, selectedProject, taskForm);
    if (result.task) {
      setTaskForm({ title: '', description: '', assigneeId: '', dueDate: '' });
      loadProject(selectedProject);
      setMessage('Task created');
    } else {
      setMessage(result.error || 'Failed to create task');
    }
  }

  async function handleInvite(e) {
    e.preventDefault();
    const result = await inviteMember(token, selectedProject, inviteForm);
    if (result.member) {
      setInviteForm({ email: '', role: 'member' });
      loadProject(selectedProject);
      setMessage('Member invited');
    } else {
      setMessage(result.error || 'Failed to invite member');
    }
  }

  async function handleTaskUpdate(taskId, update) {
    const result = await updateTask(token, taskId, update);
    if (result.success) {
      loadProject(selectedProject);
      loadDashboard();
      setMessage('Task updated');
    } else {
      setMessage(result.error || 'Failed to update task');
    }
  }

  if (!token || !user) {
    return (
      <div className="container auth">
        <h1>Team Task Manager</h1>
        <div className="card">
          <div className="toggle">
            <button onClick={() => setAuthMode('login')} className={authMode === 'login' ? 'active' : ''}>Login</button>
            <button onClick={() => setAuthMode('signup')} className={authMode === 'signup' ? 'active' : ''}>Signup</button>
          </div>
          <form onSubmit={authMode === 'login' ? handleLogin : handleSignup}>
            {authMode === 'signup' && (
              <label>
                Name
                <input value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} required />
              </label>
            )}
            <label>
              Email
              <input type="email" value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} required />
            </label>
            <label>
              Password
              <input type="password" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} required />
            </label>
            {authMode === 'signup' && (
              <label>
                Role
                <select value={authForm.role} onChange={e => setAuthForm({ ...authForm, role: e.target.value })}>
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              </label>
            )}
            <button type="submit">{authMode === 'login' ? 'Login' : 'Signup'}</button>
          </form>
          {message && <p className="message">{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <header>
        <div>
          <h1>Team Task Manager</h1>
          <p>Welcome, {user.name} ({user.role})</p>
        </div>
        <button className="secondary" onClick={handleLogout}>Logout</button>
      </header>

      <section className="dashboard">
        <div className="card stats">
          <h2>Dashboard</h2>
          {dashboard ? (
            <div className="grid-2">
              <div>Open: {dashboard.openTasks}</div>
              <div>In Progress: {dashboard.inProgressTasks}</div>
              <div>Done: {dashboard.doneTasks}</div>
              <div>Overdue: {dashboard.overdue}</div>
            </div>
          ) : (
            <p>Loading...</p>
          )}
        </div>

        <div className="card project-form">
          <h2>Create Project</h2>
          <form onSubmit={handleProjectCreate}>
            <input placeholder="Project name" value={projectForm.name} onChange={e => setProjectForm({ ...projectForm, name: e.target.value })} required />
            <textarea placeholder="Description" value={projectForm.description} onChange={e => setProjectForm({ ...projectForm, description: e.target.value })} />
            <button type="submit">Create Project</button>
          </form>
        </div>
      </section>

      <section className="main-grid">
        <div className="card sidebar">
          <h2>Projects</h2>
          {projects.length ? (
            <ul>
              {projects.map(project => (
                <li key={project.id}>
                  <button className={selectedProject === project.id ? 'active' : ''} onClick={() => loadProject(project.id)}>{project.name}</button>
                </li>
              ))}
            </ul>
          ) : (
            <p>No projects yet.</p>
          )}
        </div>

        <div className="card content">
          {selectedProject && projectDetail ? (
            <>
              <div className="project-header">
                <div>
                  <h2>{projectDetail.name}</h2>
                  <p>{projectDetail.description}</p>
                  <small>Owner: {projectDetail.owner_name}</small>
                </div>
              </div>

              <div className="section-row">
                <div className="panel">
                  <h3>Tasks</h3>
                  <table>
                    <thead>
                      <tr>
                        <th>Title</th>
                        <th>Status</th>
                        <th>Assignee</th>
                        <th>Due</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {tasks.map(task => (
                        <tr key={task.id}>
                          <td>{task.title}</td>
                          <td>{task.status}</td>
                          <td>{task.assignee_name || '-'}</td>
                          <td>{task.due_date || '-'}</td>
                          <td>
                            <button onClick={() => handleTaskUpdate(task.id, { status: task.status === 'done' ? 'open' : 'done' })}>
                              {task.status === 'done' ? 'Reopen' : 'Complete'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="panel">
                  <h3>Create Task</h3>
                  <form onSubmit={handleTaskCreate}>
                    <input placeholder="Title" value={taskForm.title} onChange={e => setTaskForm({ ...taskForm, title: e.target.value })} required />
                    <textarea placeholder="Description" value={taskForm.description} onChange={e => setTaskForm({ ...taskForm, description: e.target.value })} />
                    <input type="date" value={taskForm.dueDate} onChange={e => setTaskForm({ ...taskForm, dueDate: e.target.value })} />
                    <button type="submit">Add Task</button>
                  </form>
                </div>
              </div>

              <div className="panel">
                <h3>Invite Member</h3>
                <form onSubmit={handleInvite}>
                  <input placeholder="Member email" value={inviteForm.email} onChange={e => setInviteForm({ ...inviteForm, email: e.target.value })} required />
                  <select value={inviteForm.role} onChange={e => setInviteForm({ ...inviteForm, role: e.target.value })}>
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                  <button type="submit">Invite</button>
                </form>
              </div>
            </>
          ) : (
            <p>Select a project to see tasks and team actions.</p>
          )}
        </div>
      </section>

      {message && <div className="toast">{message}</div>}
    </div>
  );
}

export default App;
