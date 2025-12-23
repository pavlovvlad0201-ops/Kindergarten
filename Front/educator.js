
const API_BASE_URL = 'http://localhost:3000/api';

function displayMessage(message, isError = false) {
    const display = document.getElementById('status-display');
    if (!display) return;

    display.style.display = 'block';
    display.textContent = message;
    display.className = isError ? 'alert alert-danger' : 'alert alert-success';
    setTimeout(() => { display.style.display = 'none'; }, 5000);
}


async function loadChildren() {
    const listElement = document.getElementById('childrenList');
    listElement.innerHTML = '<li class="list-group-item text-center">Завантаження...</li>';

    try {
        const response = await fetch(`${API_BASE_URL}/children`);
        const children = await response.json();
        
        listElement.innerHTML = '';
        
        if (children.length === 0) {
            listElement.innerHTML = '<li class="list-group-item">Список порожній</li>';
            return;
        }

        children.forEach(child => {
            
            const dob = new Date(child.dateOfBirth).toLocaleDateString('uk-UA');
            
            listElement.innerHTML += `
                <li class="list-group-item d-flex justify-content-between align-items-center">
                    <span>
                        <strong>${child.fullName}</strong> 
                        <br>
                        <small class="text-muted">Д.Н: ${dob} | Група: ${child.groupName || 'Не визначено'}</small>
                    </span>
                    <span class="badge bg-info text-dark rounded-pill">ID: ${child.id}</span>
                </li>
            `;
        });
    } catch (error) {
        console.error(error);
        listElement.innerHTML = '<li class="list-group-item text-danger">Не вдалося завантажити список дітей</li>';
    }
}


document.getElementById('groupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const groupData = {
        name: document.getElementById('groupName').value,
        ageRange: document.getElementById('groupAge').value
    };

    try {
        const response = await fetch(`${API_BASE_URL}/groups`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(groupData)
        });
        
        const result = await response.json();

        if (!response.ok) throw new Error(result.message || 'Помилка створення');
        
        displayMessage(`Група "${result.group.name}" успішно створена!`);
        e.target.reset();
        
    } catch (error) {
        displayMessage(error.message, true);
    }
});


window.onload = loadChildren;