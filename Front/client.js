const API_URL = 'http://localhost:3000/api';



function showAlert(msg, type = 'success') {
    const el = document.getElementById('alertBox');
    if (el) {
        el.textContent = msg;
        el.className = `alert alert-${type}`;
        el.style.display = 'block';
        setTimeout(() => el.style.display = 'none', 5000);
    } else {
        alert(msg);
    }
}



async function loadProfile() {
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
        const res = await fetch(`${API_URL}/auth/me`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const user = await res.json();

        
        if (user.role === 'educator' || user.role === 'admin') {
            const link = document.getElementById('educatorLink');
            if(link) link.style.display = 'inline-block';
        }

        
        document.getElementById('viewName').textContent = user.fullName;
        document.getElementById('viewPhone').textContent = user.phone || 'Не вказано';
        document.getElementById('viewDob').textContent = user.dateOfBirth || 'Не вказано';
        document.getElementById('viewCity').textContent = user.city || 'Не вказано';
        document.getElementById('viewStreet').textContent = user.street || 'Не вказано';
        document.getElementById('viewJob').textContent = user.job || 'Не вказано';

        
        document.getElementById('editPhone').value = user.phone || '';
        document.getElementById('editDob').value = user.dateOfBirth || '';
        document.getElementById('editCity').value = user.city || '';
        document.getElementById('editStreet').value = user.street || '';
        document.getElementById('editJob').value = user.job || '';

    } catch (e) {
        console.error("Помилка завантаження профілю", e);
    }
}

window.toggleEditMode = () => {
    const viewDiv = document.getElementById('profileView');
    const formDiv = document.getElementById('profileForm');
    
    if (viewDiv.style.display === 'none') {
        viewDiv.style.display = 'block';
        formDiv.style.display = 'none';
    } else {
        viewDiv.style.display = 'none';
        formDiv.style.display = 'block';
    }
};


window.saveProfile = async () => {
    const token = localStorage.getItem('token');
    
    const data = {
        phone: document.getElementById('editPhone').value,
        dateOfBirth: document.getElementById('editDob').value,
        city: document.getElementById('editCity').value,
        street: document.getElementById('editStreet').value,
        job: document.getElementById('editJob').value
    };

    try {
        const res = await fetch(`${API_URL}/auth/profile`, {
            method: 'PUT',
            headers: { 
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(data)
        });

        const result = await res.json(); 

        if (res.ok) {
            showAlert('Дані успішно збережено!', 'success');
            toggleEditMode();
            loadProfile();
        } else {
            
            showAlert(result.message || 'Помилка збереження', 'danger');
        }
    } catch (e) {
        console.error(e);
        showAlert('Помилка з\'єднання з сервером', 'danger');
    }
};



async function loadMyChildren() {
    const token = localStorage.getItem('token');
    if (!token) return window.location.href = 'index.html';

    const list = document.getElementById('childrenList');
    try {
        const response = await fetch(`${API_URL}/children/my`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const children = await response.json();

        list.innerHTML = '';
        if (children.length === 0) {
            list.innerHTML = '<p class="text-center p-3">Ви ще не подали жодної заявки.</p>';
            return;
        }

        children.forEach(child => {
            let statusBadge = '';
            if (child.status === 'pending') {
                statusBadge = '<span class="badge bg-warning text-dark"> На розгляді</span>';
            } else if (child.status === 'active') {
                statusBadge = `<span class="badge bg-success">Зараховано: ${child.groupName || 'Група'}</span>`;
            }

            list.innerHTML += `
                <div class="list-group-item d-flex justify-content-between align-items-center">
                    <div>
                        <strong>${child.fullName}</strong>
                        <br><small class="text-muted">Д.Н: ${child.dateOfBirth}</small>
                    </div>
                    ${statusBadge}
                </div>
            `;
        });
    } catch (e) { console.error(e); }
}

const addChildForm = document.getElementById('addChildForm');
if (addChildForm) {
    addChildForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');

        const data = {
            fullName: document.getElementById('childName').value,
            dateOfBirth: document.getElementById('childDob').value,
            gender: document.getElementById('childGender').value
        };

        try {
            const res = await fetch(`${API_URL}/children`, {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(data)
            });

            const result = await res.json();
            if (res.ok) {
                showAlert(result.message);
                e.target.reset();
                loadMyChildren();
            } else {
                showAlert(result.message, 'danger');
            }
        } catch (e) {
            showAlert('Помилка сервера', 'danger');
        }
    });
}


const passwordForm = document.getElementById('changePasswordForm');
if (passwordForm) {
    passwordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const oldPassword = document.getElementById('oldPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const token = localStorage.getItem('token');

        try {
            const res = await fetch(`${API_URL}/auth/change-password`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({ oldPassword, newPassword })
            });

            const data = await res.json();

            if (res.ok) {
                showAlert('Успішно! Пароль змінено.', 'success');
                const modalEl = document.getElementById('passwordModal');
                const modal = bootstrap.Modal.getInstance(modalEl);
                modal.hide();
                e.target.reset();
            } else {
                showAlert(data.message || 'Помилка зміни пароля', 'danger');
            }
        } catch (err) {
            console.error(err);
            showAlert('Помилка сервера', 'danger');
        }
    });
}



function logout() {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}

window.onload = () => {
    loadMyChildren();
    loadProfile();
};