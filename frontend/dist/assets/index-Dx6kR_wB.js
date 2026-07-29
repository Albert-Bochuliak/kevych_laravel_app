(function(){const s=document.createElement("link").relList;if(s&&s.supports&&s.supports("modulepreload"))return;for(const a of document.querySelectorAll('link[rel="modulepreload"]'))i(a);new MutationObserver(a=>{for(const d of a)if(d.type==="childList")for(const g of d.addedNodes)g.tagName==="LINK"&&g.rel==="modulepreload"&&i(g)}).observe(document,{childList:!0,subtree:!0});function r(a){const d={};return a.integrity&&(d.integrity=a.integrity),a.referrerPolicy&&(d.referrerPolicy=a.referrerPolicy),a.crossOrigin==="use-credentials"?d.credentials="include":a.crossOrigin==="anonymous"?d.credentials="omit":d.credentials="same-origin",d}function i(a){if(a.ep)return;a.ep=!0;const d=r(a);fetch(a.href,d)}})();const I="http://localhost:8000/api",y="task_app_token",t={token:localStorage.getItem(y)||"",user:null,authLoading:!1,globalError:"",globalInfo:"",projects:[],projectsMeta:null,projectsLoading:!1,projectSearch:"",projectsPage:1,projectForm:{id:"",name:"",description:""},projectFormLoading:!1,projectFormErrors:{},tasks:[],tasksMeta:null,tasksLoading:!1,taskSearch:"",taskStatus:"",taskProjectId:"",tasksPage:1,taskForm:{id:"",project_id:"",title:"",description:"",status:"pending"},taskFormLoading:!1,taskFormErrors:{},selectedTaskId:"",selectedTask:null,users:[],usersLoading:!1,assignSelection:[],assignLoading:!1};class $ extends Error{constructor(s,r,i={}){super(r),this.status=s,this.details=i}}function n(e){return String(e??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;")}function P(e){return e==="in_progress"?"In Progress":e==="completed"?"Completed":"Pending"}let S={};function M(e){S={...S,...e}}function v(){return S}function U(e){e.innerHTML=`
    <main class="container auth">
      <section class="card">
        <h1>Task Management App</h1>
        <p class="muted">Login to continue</p>
        ${t.globalError?`<p class="error" role="alert">${n(t.globalError)}</p>`:""}
        <form id="login-form" novalidate>
          <label for="email">Email</label>
          <input id="email" name="email" type="email" required autocomplete="email" />

          <label for="password">Password</label>
          <input id="password" name="password" type="password" required autocomplete="current-password" />

          <button type="submit" ${t.authLoading?"disabled":""}>
            ${t.authLoading?"Signing in...":"Login"}
          </button>
        </form>
      </section>
    </main>
  `;const s=e.querySelector("#login-form");s?.addEventListener("submit",r=>{if(r.preventDefault(),t.authLoading)return;const i=new FormData(s),{login:a}=v();a(String(i.get("email")||""),String(i.get("password")||""))})}function b(e){const s=t.projects.map(a=>`
      <tr>
        <td>${n(a.name)}</td>
        <td>${n(a.description||"-")}</td>
        <td class="actions">
          <button type="button" data-project-edit="${a.id}">Edit</button>
          <button type="button" data-project-delete="${a.id}">Delete</button>
        </td>
      </tr>
    `).join(""),r=t.tasks.map(a=>`
      <tr>
        <td>${n(a.title)}</td>
        <td>${n(P(a.status))}</td>
        <td>${n(String(a.project_id))}</td>
        <td class="actions">
          <button type="button" data-task-view="${a.id}">Details</button>
          <button type="button" data-task-edit="${a.id}">Edit</button>
          <button type="button" data-task-delete="${a.id}">Delete</button>
        </td>
      </tr>
    `).join(""),i=t.selectedTask?`<div id="task-modal" class="modal" style="display: flex">${x(t.selectedTask)}</div>`:"";e.innerHTML=`
    <main class="container">
      <header class="topbar card">
        <div>
          <h1>Task Management</h1>
          <p class="muted">Signed in as ${n(t.user?.email||"")}</p>
        </div>
        <button id="logout-btn" type="button">Logout</button>
      </header>

      ${t.globalInfo?`<p class="info" role="status">${n(t.globalInfo)}</p>`:""}
      ${t.globalError?`<p class="error" role="alert">${n(t.globalError)}</p>`:""}

      <section class="grid">
        <section class="card">
          <h2>Projects</h2>
          <form id="project-search-form" class="inline-form">
            <label for="project-search">Search</label>
            <input id="project-search" name="search" type="text" value="${n(t.projectSearch)}" />
            <button type="submit">Apply</button>
          </form>

          <form id="project-form" class="stack-form">
            <input type="hidden" name="id" value="${n(t.projectForm.id)}" />
            <label for="project-name">Name</label>
            <input id="project-name" name="name" value="${n(t.projectForm.name)}" required />
            ${t.projectFormErrors.name?`<small class="error">${n(t.projectFormErrors.name[0])}</small>`:""}

            <label for="project-description">Description</label>
            <textarea id="project-description" name="description">${n(t.projectForm.description)}</textarea>
            ${t.projectFormErrors.description?`<small class="error">${n(t.projectFormErrors.description[0])}</small>`:""}

            <div class="actions">
              <button type="submit" ${t.projectFormLoading?"disabled":""}>${t.projectFormLoading?"Saving...":t.projectForm.id?"Update Project":"Create Project"}</button>
              ${t.projectForm.id?'<button type="button" id="project-cancel">Cancel</button>':""}
            </div>
          </form>

          ${t.projectsLoading?'<p class="muted">Loading projects...</p>':""}
          ${!t.projectsLoading&&!t.projects.length?'<p class="muted">No projects found.</p>':""}
          ${t.projects.length?`<table><thead><tr><th>Name</th><th>Description</th><th>Actions</th></tr></thead><tbody>${s}</tbody></table>`:""}

          <div class="pager">
            <button type="button" id="projects-prev" ${t.projectsMeta?.current_page<=1?"disabled":""}>Prev</button>
            <span>Page ${t.projectsMeta?.current_page||1} / ${t.projectsMeta?.last_page||1}</span>
            <button type="button" id="projects-next" ${t.projectsMeta?.current_page>=(t.projectsMeta?.last_page||1)?"disabled":""}>Next</button>
          </div>
        </section>

        <section class="card">
          <h2>Tasks</h2>
          <form id="task-filter-form" class="stack-form">
            <label for="task-search">Search</label>
            <input id="task-search" name="search" type="text" value="${n(t.taskSearch)}" />

            <label for="task-project-filter">Project</label>
            <select id="task-project-filter" name="project_id">
              <option value="">All projects</option>
              ${t.projects.map(a=>`<option value="${a.id}" ${String(t.taskProjectId)===String(a.id)?"selected":""}>${n(a.name)}</option>`).join("")}
            </select>

            <label for="task-status-filter">Status</label>
            <select id="task-status-filter" name="status">
              <option value="">All statuses</option>
              <option value="pending" ${t.taskStatus==="pending"?"selected":""}>Pending</option>
              <option value="in_progress" ${t.taskStatus==="in_progress"?"selected":""}>In Progress</option>
              <option value="completed" ${t.taskStatus==="completed"?"selected":""}>Completed</option>
            </select>

            <button type="submit">Apply Filters</button>
          </form>

          <form id="task-form" class="stack-form">
            <input type="hidden" name="id" value="${n(t.taskForm.id)}" />

            <label for="task-project">Project</label>
            <select id="task-project" name="project_id" required>
              <option value="">Select project</option>
              ${t.projects.map(a=>`<option value="${a.id}" ${String(t.taskForm.project_id)===String(a.id)?"selected":""}>${n(a.name)}</option>`).join("")}
            </select>
            ${t.taskFormErrors.project_id?`<small class="error">${n(t.taskFormErrors.project_id[0])}</small>`:""}

            <label for="task-title">Title</label>
            <input id="task-title" name="title" value="${n(t.taskForm.title)}" required />
            ${t.taskFormErrors.title?`<small class="error">${n(t.taskFormErrors.title[0])}</small>`:""}

            <label for="task-description">Description</label>
            <textarea id="task-description" name="description">${n(t.taskForm.description)}</textarea>

            <label for="task-status">Status</label>
            <select id="task-status" name="status">
              <option value="pending" ${t.taskForm.status==="pending"?"selected":""}>Pending</option>
              <option value="in_progress" ${t.taskForm.status==="in_progress"?"selected":""}>In Progress</option>
              <option value="completed" ${t.taskForm.status==="completed"?"selected":""}>Completed</option>
            </select>
            ${t.taskFormErrors.status?`<small class="error">${n(t.taskFormErrors.status[0])}</small>`:""}

            <div class="actions">
              <button type="submit" ${t.taskFormLoading?"disabled":""}>${t.taskFormLoading?"Saving...":t.taskForm.id?"Update Task":"Create Task"}</button>
              ${t.taskForm.id?'<button type="button" id="task-cancel">Cancel</button>':""}
            </div>
          </form>

          ${t.tasksLoading?'<p class="muted">Loading tasks...</p>':""}
          ${!t.tasksLoading&&!t.tasks.length?'<p class="muted">No tasks found.</p>':""}
          ${t.tasks.length?`<table><thead><tr><th>Title</th><th>Status</th><th>Project</th><th>Actions</th></tr></thead><tbody>${r}</tbody></table>`:""}

          <div class="pager">
            <button type="button" id="tasks-prev" ${t.tasksMeta?.current_page<=1?"disabled":""}>Prev</button>
            <span>Page ${t.tasksMeta?.current_page||1} / ${t.tasksMeta?.last_page||1}</span>
            <button type="button" id="tasks-next" ${t.tasksMeta?.current_page>=(t.tasksMeta?.last_page||1)?"disabled":""}>Next</button>
          </div>
        </section>
      </section>

      ${i}
    </main>
  `,O(e)}function x(e){return`
    <section class="card modal-content task-details" role="dialog" aria-modal="true">
      <div class="modal-header">
        <h3>Task Details</h3>
        <button type="button" id="task-modal-close" class="modal-close" aria-label="Close">×</button>
      </div>
      <p><strong>Title:</strong> ${n(e.title)}</p>
      <p><strong>Status:</strong> ${n(P(e.status))}</p>
      <p><strong>Description:</strong> ${n(e.description||"-")}</p>

      <h4>Assigned Users</h4>
      ${(e.assigned_users||[]).length?`<ul class="assigned-list">${e.assigned_users.map(s=>`<li>
                  <span>${n(s.name)} (${n(s.email)})</span>
                  <button type="button" data-task-unassign="${e.id}" data-user-id="${s.id}">Unassign</button>
                </li>`).join("")}</ul>`:'<p class="muted">No assigned users.</p>'}

      <form id="assign-form" class="assign-form">
        <label for="assign-users">Assign users</label>
        <select id="assign-users" name="assign_users" multiple size="5">
          ${t.users.map(s=>{const r=(e.assigned_users||[]).some(i=>String(i.id)===String(s.id));return`<option value="${s.id}" ${r?"disabled":""}>${n(s.name)} (${n(s.email)})${r?" - assigned":""}</option>`}).join("")}
        </select>
        <button type="submit" ${t.assignLoading?"disabled":""}>${t.assignLoading?"Assigning...":"Assign selected users"}</button>
      </form>
    </section>
  `}function O(e){const{logout:s,loadProjects:r,submitProjectForm:i,deleteProject:a,changeProjectPage:d,loadTasks:g,submitTaskForm:j,deleteTask:h,loadTaskDetails:D,closeTaskDetails:T,changeTaskPage:F,assignUsers:A,unassignUser:q}=v();e.querySelector("#logout-btn")?.addEventListener("click",s),e.querySelector("#project-search-form")?.addEventListener("submit",o=>{o.preventDefault(),t.projectSearch=new FormData(o.currentTarget).get("search")?.toString()||"",t.projectsPage=1,r()}),e.querySelector("#project-form")?.addEventListener("submit",o=>{if(o.preventDefault(),t.projectFormLoading)return;const l=new FormData(o.currentTarget);t.projectForm={id:String(l.get("id")||""),name:String(l.get("name")||""),description:String(l.get("description")||"")},i()}),e.querySelector("#project-cancel")?.addEventListener("click",()=>{t.projectForm={id:"",name:"",description:""},t.projectFormErrors={},b(e)}),e.querySelector("#projects-prev")?.addEventListener("click",()=>d(-1)),e.querySelector("#projects-next")?.addEventListener("click",()=>d(1)),e.querySelectorAll("[data-project-edit]").forEach(o=>{o.addEventListener("click",()=>{const l=t.projects.find(k=>String(k.id)===o.dataset.projectEdit);l&&(t.projectForm={id:String(l.id),name:l.name,description:l.description||""},t.projectFormErrors={},b(e))})}),e.querySelectorAll("[data-project-delete]").forEach(o=>{o.addEventListener("click",()=>a(o.dataset.projectDelete))}),e.querySelector("#task-filter-form")?.addEventListener("submit",o=>{o.preventDefault();const l=new FormData(o.currentTarget);t.taskSearch=String(l.get("search")||""),t.taskProjectId=String(l.get("project_id")||""),t.taskStatus=String(l.get("status")||""),t.tasksPage=1,g()}),e.querySelector("#task-form")?.addEventListener("submit",o=>{if(o.preventDefault(),t.taskFormLoading)return;const l=new FormData(o.currentTarget);t.taskForm={id:String(l.get("id")||""),project_id:String(l.get("project_id")||""),title:String(l.get("title")||""),description:String(l.get("description")||""),status:String(l.get("status")||"pending")},j()}),e.querySelector("#task-cancel")?.addEventListener("click",()=>{t.taskForm={id:"",project_id:"",title:"",description:"",status:"pending"},t.taskFormErrors={},b(e)}),e.querySelector("#tasks-prev")?.addEventListener("click",()=>F(-1)),e.querySelector("#tasks-next")?.addEventListener("click",()=>F(1)),e.querySelectorAll("[data-task-view]").forEach(o=>{o.addEventListener("click",()=>D(o.dataset.taskView))}),e.querySelector("#task-modal")?.addEventListener("click",o=>{o.target===o.currentTarget&&T()}),e.querySelector("#task-modal-close")?.addEventListener("click",T),e.querySelectorAll("[data-task-edit]").forEach(o=>{o.addEventListener("click",()=>{const l=t.tasks.find(k=>String(k.id)===o.dataset.taskEdit);l&&(t.taskForm={id:String(l.id),project_id:String(l.project_id),title:l.title,description:l.description||"",status:l.status},t.taskFormErrors={},b(e))})}),e.querySelectorAll("[data-task-delete]").forEach(o=>{o.addEventListener("click",()=>h(o.dataset.taskDelete))}),e.querySelector("#assign-form")?.addEventListener("submit",o=>{o.preventDefault();const l=Array.from(e.querySelector("#assign-users")?.selectedOptions||[]).map(k=>k.value);t.assignSelection=l,A(t.selectedTask.id,l)}),e.querySelectorAll("[data-task-unassign]").forEach(o=>{o.addEventListener("click",()=>{q(o.dataset.taskUnassign,o.dataset.userId)})})}const L=document.getElementById("app");function c(){if(!t.token){U(L);return}b(L)}function E(e){t.token=e||"",t.token?localStorage.setItem(y,t.token):localStorage.removeItem(y)}async function u(e,s={}){const r=s.method||"GET",i={Accept:"application/json"};s.body&&(i["Content-Type"]="application/json"),t.token&&(i.Authorization=`Bearer ${t.token}`);const a=await fetch(`${I}${e}`,{method:r,headers:i,body:s.body?JSON.stringify(s.body):void 0}),g=(a.headers.get("content-type")||"").includes("application/json")?await a.json():null;if(!a.ok){if(a.status===401)throw E(""),t.user=null,new $(401,"Unauthenticated.");const j=g?.error?.message||g?.message||"Request failed.",h=g?.error?.details||{};throw new $(a.status,j,h)}return g}async function N(e,s){const r=await u("/auth/login",{method:"POST",body:{email:e,password:s}});return E(r.token),t.user=r.user,r}async function C(){await u("/auth/logout",{method:"POST"})}async function R(){const e=await u("/auth/me");return t.user=e.user,e}function p(e){if(!(e instanceof $)){t.globalError="Unexpected error. Try again.";return}e.status===403?t.globalError="You do not have access to this action.":e.status===404?t.globalError="Requested resource was not found.":e.status===422?t.globalError=Object.keys(e.details||{}).length?"Please fix validation errors.":e.message||"Please fix validation errors.":e.status>=500?t.globalError="Server error. Please try later.":t.globalError=e.message}function B(e="",s=1){const r=new URLSearchParams;return e.trim()&&r.set("search",e.trim()),r.set("page",String(s)),u(`/projects?${r.toString()}`)}function H(e){return u("/projects",{method:"POST",body:e})}function K(e,s){return u(`/projects/${e}`,{method:"PUT",body:s})}function z(e){return u(`/projects/${e}`,{method:"DELETE"})}function Y({search:e="",projectId:s="",status:r="",page:i=1}={}){const a=new URLSearchParams;return e.trim()&&a.set("search",e.trim()),s&&a.set("project_id",s),r&&a.set("status",r),a.set("page",String(i)),u(`/tasks?${a.toString()}`)}function w(e){return u(`/tasks/${e}`)}function G(e){return u("/tasks",{method:"POST",body:e})}function J(e,s){return u(`/tasks/${e}`,{method:"PUT",body:s})}function V(e){return u(`/tasks/${e}`,{method:"DELETE"})}async function m(){t.tasksLoading=!0,c();try{const e=await Y({search:t.taskSearch,projectId:t.taskProjectId,status:t.taskStatus,page:t.tasksPage});if(t.tasks=e.data||[],t.tasksMeta=e.meta||null,t.selectedTaskId){const s=t.tasks.find(r=>String(r.id)===String(t.selectedTaskId));s&&(t.selectedTask=s)}}catch(e){p(e)}finally{t.tasksLoading=!1,c()}}async function Q(){t.taskFormLoading=!0,t.taskFormErrors={},t.globalError="",c();try{const e=!!t.taskForm.id,s={project_id:Number(t.taskForm.project_id),title:t.taskForm.title,description:t.taskForm.description,status:t.taskForm.status};e?await J(t.taskForm.id,s):await G(s),t.taskForm={id:"",project_id:"",title:"",description:"",status:"pending"},t.globalInfo=e?"Task updated.":"Task created.",await m()}catch(e){e?.status===422&&(t.taskFormErrors=e.details||{}),p(e)}finally{t.taskFormLoading=!1,c()}}async function W(e){if(confirm("Delete this task?"))try{await V(e),String(t.selectedTaskId)===String(e)&&(t.selectedTaskId="",t.selectedTask=null),t.globalInfo="Task deleted.",await m()}catch(s){p(s),c()}}async function X(e){t.selectedTaskId=String(e),t.selectedTask=null,c();try{const s=await w(e);t.selectedTask=s.data}catch(s){p(s)}finally{c()}}function Z(e){const s=t.tasksMeta?.current_page||1,r=t.tasksMeta?.last_page||1,i=s+e;i<1||i>r||(t.tasksPage=i,m())}function tt(){t.selectedTaskId="",t.selectedTask=null,c()}async function f(){t.projectsLoading=!0,c();try{const e=await B(t.projectSearch,t.projectsPage);t.projects=e.data||[],t.projectsMeta=e.meta||null}catch(e){p(e)}finally{t.projectsLoading=!1,c()}}async function et(){t.projectFormLoading=!0,t.projectFormErrors={},t.globalError="",c();try{const e=!!t.projectForm.id,s={name:t.projectForm.name,description:t.projectForm.description};e?await K(t.projectForm.id,s):await H(s),t.projectForm={id:"",name:"",description:""},t.globalInfo=e?"Project updated.":"Project created.",await f(),await m()}catch(e){e?.status===422&&(t.projectFormErrors=e.details||{}),p(e)}finally{t.projectFormLoading=!1,c()}}async function st(e){if(confirm("Delete this project?"))try{await z(e),t.globalInfo="Project deleted.",await f(),await m()}catch(s){p(s),c()}}function at(e){const s=t.projectsMeta?.current_page||1,r=t.projectsMeta?.last_page||1,i=s+e;i<1||i>r||(t.projectsPage=i,f())}function rt(){return u("/users")}async function _(){t.usersLoading=!0,c();try{const e=await rt();t.users=e.data||[]}catch(e){p(e)}finally{t.usersLoading=!1,c()}}async function ot(e,s){t.authLoading=!0,t.globalError="",c();try{await N(e,s),t.globalInfo="Logged in successfully.",await Promise.all([f(),m(),_()])}catch(r){p(r)}finally{t.authLoading=!1,c()}}async function nt(){try{await C()}catch(e){e?.status!==401&&p(e)}finally{E(""),t.user=null,t.projectSearch="",t.projectsPage=1,t.taskSearch="",t.taskProjectId="",t.taskStatus="",t.tasksPage=1,t.projects=[],t.tasks=[],t.users=[],t.selectedTask=null,t.selectedTaskId="",t.globalInfo="Logged out.",c()}}async function it(){if(!t.token){c();return}try{await R(),await Promise.all([f(),m(),_()])}catch(e){e?.status!==401&&p(e)}finally{c()}}function lt(e,s){return u(`/tasks/${e}/assign-users`,{method:"POST",body:{user_ids:s}})}function ct(e,s){return u(`/tasks/${e}/assign-users/${s}`,{method:"DELETE"})}async function dt(e,s){const r=t.selectedTask;if(!r||!s.length)return;const i=new Set((r.assigned_users||[]).map(d=>String(d.id))),a=s.filter(d=>!i.has(String(d))).map(Number);if(!a.length){t.globalInfo="Selected users already assigned.",c();return}t.assignLoading=!0,c();try{const d=await lt(e,a);t.selectedTask=d.data,t.assignSelection=[],t.globalInfo="Users assigned.",await m()}catch(d){p(d)}finally{t.assignLoading=!1,c()}}async function ut(e,s){try{await ct(e,s),t.globalInfo="User unassigned.",await pt(e),await m()}catch(r){p(r),c()}}async function pt(e){t.selectedTaskId=String(e),t.selectedTask=null,c();try{const s=await w(e);t.selectedTask=s.data}catch(s){p(s)}finally{c()}}const gt=document.getElementById("app");if(!gt)throw new Error("Application root element #app not found.");M({login:ot,logout:nt,loadProjects:f,submitProjectForm:et,deleteProject:st,changeProjectPage:at,loadTasks:m,submitTaskForm:Q,deleteTask:W,loadTaskDetails:X,closeTaskDetails:tt,changeTaskPage:Z,assignUsers:dt,unassignUser:ut});c();it();
