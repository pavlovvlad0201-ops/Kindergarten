const API_URL = 'http://localhost:3000/api';

let loadedUsers = [];

function showAlert(msg, type = 'success') {
    const el = document.getElementById('alertBox');
    if (el) {
        el.textContent = msg;
        el.className = `alert alert-${type}`;
        el.style.display = 'block';
        setTimeout(() => el.style.display = 'none', 3000);
    } else {
        alert(msg);
    }
}

window.switchTab = (tab) => {
    const sections = ['pendingSection', 'allSection', 'groupsSection', 'staffSection', 'parentsSection'];
    sections.forEach(id => {
        const el = document.getElementById(id);
        if (el) el.style.display = 'none';
    });

    document.querySelectorAll('.nav-link').forEach(btn => btn.classList.remove('active'));
    if (event && event.target) {
        event.target.classList.add('active');
    }

    if (tab === 'pending') {
        document.getElementById('pendingSection').style.display = 'block';
        loadPendingApps();
    } else if (tab === 'all') {
        document.getElementById('allSection').style.display = 'block';
        loadAllChildren();
    } else if (tab === 'groups') {
        document.getElementById('groupsSection').style.display = 'block';
        loadGroupsTable();
    } else if (tab === 'staff') {
        document.getElementById('staffSection').style.display = 'block';
        loadUsers('staff'); 
    } else if (tab === 'parents') {
        document.getElementById('parentsSection').style.display = 'block';
        loadUsers('parents'); 
    }
};


async function loadPendingApps() {
    const token = localStorage.getItem('token');
    const tbody = document.getElementById('pendingTable');
    if(!tbody) return;
    tbody.innerHTML = '<tr><td colspan="3" class="text-center">Завантаження...</td></tr>';

    try {
        const groupsRes = await fetch(`${API_URL}/groups`);
        const groups = await groupsRes.json();
        
        let groupOptions = '<option value="">-- Оберіть групу --</option>';
        groups.forEach(g => {
            groupOptions += `<option value="${g.id}">${g.name} (${g.ageRange})</option>`;
        });

        const res = await fetch(`${API_URL}/children/pending`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const apps = await res.json();

        tbody.innerHTML = '';
        if (apps.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" class="text-center">Нових заявок немає</td></tr>';
            return;
        }

        apps.forEach(child => {
            tbody.innerHTML += `
                <tr>
                    <td><strong>${child.fullName}</strong><br><small>${child.dateOfBirth}</small></td>
                    <td>${child.parent?.fullName || 'Невідомо'}<br><small>${child.parent?.email}</small></td>
                    <td>
                        <div class="input-group input-group-sm">
                            <select id="approve-group-${child.id}" class="form-select">
                                ${groupOptions}
                            </select>
                            <button onclick="approveChild(${child.id})" class="btn btn-success">✅ Зарахувати</button>
                        </div>
                    </td>
                </tr>
            `;
        });
    } catch (e) { console.error(e); }
}

window.approveChild = async (id) => {
    const groupId = document.getElementById(`approve-group-${id}`).value;
    if (!groupId) return alert('Оберіть групу!');
    
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/children/${id}/approve`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ groupId })
        });
        if (res.ok) {
            showAlert('Дитину зараховано!', 'success');
            loadPendingApps();
        }
    } catch (e) { showAlert('Помилка сервера', 'danger'); }
};


async function loadAllChildren() {
    const token = localStorage.getItem('token');
    const tbody = document.getElementById('allTable');
    if(!tbody) return;
    tbody.innerHTML = '<tr><td colspan="5" class="text-center">Завантаження...</td></tr>';

    try {
        const groupsRes = await fetch(`${API_URL}/groups`);
        const groups = await groupsRes.json();
        const res = await fetch(`${API_URL}/children`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const children = await res.json();

        tbody.innerHTML = '';
        children.forEach(child => {
            const parentsStr = child.parents ? child.parents.map(p => p.fullName).join(', ') : 'Немає даних';
            let options = '<option value="null">Без групи</option>';
            groups.forEach(g => {
                const isSelected = g.name === child.groupName ? 'selected' : '';
                options += `<option value="${g.id}" ${isSelected}>${g.name}</option>`;
            });

            tbody.innerHTML += `
                <tr>
                    <td>${child.id}</td>
                    <td>${child.fullName} <br> <span class="badge bg-${child.status === 'active' ? 'success' : 'warning'}">${child.status}</span></td>
                    <td>${child.groupName || '-'}</td>
                    <td><small>${parentsStr}</small></td>
                    <td>
                        <div class="d-flex gap-2">
                             <select onchange="transferChild(${child.id}, this.value)" class="form-select form-select-sm" style="width: 130px;">
                                ${options}
                            </select>
                            <button onclick="deleteChild(${child.id})" class="btn btn-danger btn-sm">Видалити</button>
                        </div>
                    </td>
                </tr>
            `;
        });
    } catch (e) { console.error(e); }
}

window.deleteChild = async (id) => {
    if (!confirm('Видалити цей запис?')) return;
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/children/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            showAlert('Запис видалено', 'warning');
            loadAllChildren();
        }
    } catch (e) { alert('Помилка'); }
};

window.transferChild = async (childId, newGroupId) => {
    const token = localStorage.getItem('token');
    const groupId = newGroupId === "null" || newGroupId === "" ? null : newGroupId;
    try {
        const res = await fetch(`${API_URL}/children/${childId}/group`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ groupId })
        });
        if (res.ok) showAlert('Групу змінено', 'info');
    } catch (e) { console.error(e); }
};


async function loadGroupsTable() {
    const token = localStorage.getItem('token');
    const tbody = document.getElementById('groupsTable');
    if(!tbody) return;
    tbody.innerHTML = '<tr><td colspan="4" class="text-center">Завантаження...</td></tr>';

    try {
        const groupsRes = await fetch(`${API_URL}/groups`);
        const groups = await groupsRes.json();
        const usersRes = await fetch(`${API_URL}/users`, { 
            headers: { 'Authorization': `Bearer ${token}` } 
        });
        const users = await usersRes.json();
        const educators = users.filter(u => u.role === 'educator');

        tbody.innerHTML = '';
        if (groups.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" class="text-center">Груп немає</td></tr>';
            return;
        }

        groups.forEach(g => {
            let eduOptions = '<option value="">-- Не призначено --</option>';
            educators.forEach(edu => {
                const selected = g.educatorId === edu.id ? 'selected' : '';
                eduOptions += `<option value="${edu.id}" ${selected}>${edu.fullName}</option>`;
            });

            tbody.innerHTML += `
                <tr>
                    <td class="align-middle">${g.name}</td>
                    <td class="align-middle">${g.ageRange}</td>
                    <td>
                        <select id="educator-select-${g.id}" class="form-select form-select-sm">
                            ${eduOptions}
                        </select>
                    </td>
                    <td>
                        <div class="d-flex gap-2">
                            <button onclick="saveEducatorForGroup(${g.id})" class="btn btn-success btn-sm">Зберегти</button>
                            <button onclick="deleteGroup(${g.id})" class="btn btn-danger btn-sm">Видалити</button>
                        </div>
                    </td>
                </tr>
            `;
        });
    } catch (e) { console.error(e); }
}

window.saveEducatorForGroup = async (groupId) => {
    const token = localStorage.getItem('token');
    const select = document.getElementById(`educator-select-${groupId}`);
    const educatorId = select.value;
    try {
        const res = await fetch(`${API_URL}/groups/${groupId}/educator`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ educatorId })
        });
        if (res.ok) showAlert('Вихователя призначено!', 'success');
    } catch (e) { showAlert('Помилка сервера', 'danger'); }
};

window.deleteGroup = async (id) => {
    if (!confirm('Видалити групу?')) return;
    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/groups/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
            showAlert('Групу видалено', 'warning');
            loadGroupsTable();
        }
    } catch (e) { alert('Помилка'); }
};

const createGroupForm = document.getElementById('createGroupForm');
if (createGroupForm) {
    createGroupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const name = document.getElementById('newGroupName').value;
        const ageRange = document.getElementById('newGroupAge').value;
        try {
            const res = await fetch(`${API_URL}/groups`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({ name, ageRange })
            });
            if (res.ok) {
                showAlert('Групу створено', 'success');
                loadGroupsTable();
                e.target.reset();
            }
        } catch (e) { console.error(e); }
    });
}


async function loadUsers(type = 'all') {
    const token = localStorage.getItem('token');
    const staffTbody = document.getElementById('staffTableBody');
    const parentsTbody = document.getElementById('parentsTableBody');

    try {
        const res = await fetch(`${API_URL}/users`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const users = await res.json();
        loadedUsers = users;

        const staff = users.filter(u => u.role === 'admin' || u.role === 'educator');
        const parents = users.filter(u => u.role === 'parent');

        
        if (type === 'staff' && staffTbody) {
            staffTbody.innerHTML = '';
            staff.forEach(user => {
                const roleBadge = user.role === 'admin' 
                    ? '<span class="badge bg-danger">Адмін</span>' 
                    : '<span class="badge bg-info text-dark">Вихователь</span>';
                
                staffTbody.innerHTML += `
                    <tr>
                        <td class="fw-bold">${user.fullName}</td>
                        <td>${user.email}</td>
                        <td>${roleBadge}</td>
                        <td>${generateRoleSelect(user)}</td>
                        <td>
                            <button onclick="deleteUser(${user.id})" class="btn btn-danger btn-sm">Видалити</button>
                        </td>
                    </tr>
                `;
            });
            if (staff.length === 0) staffTbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Список порожній</td></tr>';
        }

        
        if (type === 'parents' && parentsTbody) {
            parentsTbody.innerHTML = '';
            parents.forEach(user => {
                parentsTbody.innerHTML += `
                    <tr>
                        <td>${user.fullName}</td>
                        <td>${user.email}</td>
                        <td><span class="badge bg-secondary">Батьки</span></td>
                        <td>
                             <button class="btn btn-sm btn-outline-primary" onclick="showUserDetails(${user.id})">ℹ️ Інфо</button>
                        </td>
                        <td>${generateRoleSelect(user)}</td>
                        <td>
                            <button onclick="deleteUser(${user.id})" class="btn btn-danger btn-sm">Видалити</button>
                        </td>
                    </tr>
                `;
            });
            if (parents.length === 0) parentsTbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">Список порожній</td></tr>';
        }

    } catch (e) {
        console.error(e);
    }
}

window.deleteUser = async (id) => {
    if (!confirm('УВАГА! Ви точно хочете видалити цього користувача?')) return;

    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/users/${id}`, {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${token}` }
        });

        if (res.ok) {
            showAlert('Користувача видалено', 'warning');
            const activeTab = document.querySelector('.nav-link.active');
            if(activeTab && activeTab.innerText.includes('Персонал')) {
                loadUsers('staff');
            } else {
                loadUsers('parents');
            }
        } else {
            const data = await res.json();
            showAlert(data.message || 'Помилка видалення', 'danger');
        }
    } catch (e) {
        console.error(e);
        showAlert('Помилка сервера', 'danger');
    }
};

function generateRoleSelect(user) {
    const isParent = user.role === 'parent' ? 'selected' : '';
    const isEducator = user.role === 'educator' ? 'selected' : '';
    const isAdmin = user.role === 'admin' ? 'selected' : '';

    return `
        <select onchange="changeRole(${user.id}, this.value)" class="form-select form-select-sm" style="width: 140px;">
            <option value="parent" ${isParent}>Батьки</option>
            <option value="educator" ${isEducator}>Вихователь</option>
            <option value="admin" ${isAdmin}>Адмін</option>
        </select>
    `;
}

window.changeRole = async (userId, newRole) => {
    let roleName = newRole;
    if(newRole === 'parent') roleName = 'Батьки';
    if(newRole === 'educator') roleName = 'Вихователь';

    if (!confirm(`Змінити роль на "${roleName}"?`)) {
        const activeTab = document.querySelector('.nav-link.active');
        if(activeTab && activeTab.innerText.includes('Персонал')) loadUsers('staff');
        else loadUsers('parents');
        return; 
    }

    const token = localStorage.getItem('token');
    try {
        const res = await fetch(`${API_URL}/users/${userId}/role`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify({ role: newRole })
        });

        if (res.ok) {
            showAlert(`Роль успішно змінено`, 'success');
            const activeTab = document.querySelector('.nav-link.active');
            if(activeTab && activeTab.innerText.includes('Персонал')) loadUsers('staff');
            else loadUsers('parents');
        } else {
            showAlert('Помилка зміни ролі', 'danger');
        }
    } catch (e) { console.error(e); }
};

window.showUserDetails = (id) => {
    const user = loadedUsers.find(u => u.id === id);
    if (!user) return;
    document.getElementById('modalName').textContent = user.fullName;
    document.getElementById('modalEmail').textContent = user.email;
    document.getElementById('modalPhone').textContent = user.phone || '-';
    document.getElementById('modalDob').textContent = user.dateOfBirth || '-';
    document.getElementById('modalCity').textContent = user.city || '-';
    document.getElementById('modalStreet').textContent = user.street || '-';
    document.getElementById('modalJob').textContent = user.job || '-';
    const modal = new bootstrap.Modal(document.getElementById('userInfoModal'));
    modal.show();
};

window.onload = () => {
    loadPendingApps();
};