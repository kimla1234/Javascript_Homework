import { 
    getLocalUsers, 
    loadUsersFromAPI, 
    saveUser, 
    deleteUser,
    setCurrentEditUserId
} from './user-data.js'; // Ensure the path is correct

// --- Modal Elements ---
const modal = document.getElementById("userModal");
const openModalBtn = document.getElementById("openModalBtn");
const closeBtn = document.getElementsByClassName("closeBtn")[0];
const userForm = document.getElementById("userForm");
const modalTitle = document.getElementById('modalTitle');

// Get all dynamic form elements for easy access
const nameInput = document.getElementById("modalNameInput");
const emailInput = document.getElementById("modalEmailInput");
const roleInput = document.getElementById("modalRoleInput"); 
const saveUserBtn = document.getElementById("saveUserBtn");

// --- Modal Handlers ---
const openModal = (user = null) => {
    userForm.reset();
    setCurrentEditUserId(null); // Reset ID tracker

    if (user) {
        // Mode: EDIT
        modalTitle.textContent = 'Edit User: ' + user.name;
        nameInput.value = user.name;
        emailInput.value = user.email;
        if (roleInput) roleInput.value = user.role; 
        saveUserBtn.textContent = '✅ Save Changes';
        setCurrentEditUserId(user.id); // Set ID tracker
    } else {
        // Mode: CREATE
        modalTitle.textContent = 'Add New User';
        saveUserBtn.textContent = '💾 Save User';
    }
    
    modal.style.display = "block";
};

const closeModal = () => {
    modal.style.display = "none";
};

// --- renderUsers (UI Function) ---
const renderUsers = () => {
    const container = document.getElementById("userList");
    const users = getLocalUsers(); // Get data from the imported function

    container.innerHTML = ""; 

    if (users.length === 0) {
        container.innerHTML = '<tr><td colspan="4" class="empty-state text-center text-gray-500 py-4">No users found. Click "Add New User" to start.</td></tr>'; 
        return;
    }

    users.forEach(user => {
        const tr = document.createElement("tr");
        tr.className = "hover:bg-gray-50 transition duration-150 ease-in-out";
        
        const roleClass = user.role === 'admin' ? 'bg-indigo-100 text-indigo-800' : 'bg-gray-100 text-gray-800';
        
        tr.innerHTML = `
            <td class="px-6 py-4 whitespace-nowrap">${user.name}</td>
            <td class="px-6 py-4 whitespace-nowrap">${user.email}</td>
            <td class="px-6 py-4 whitespace-nowrap">
                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${roleClass} capitalize">
                    ${user.role || 'user'}
                </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap actions">
                <button class="editBtn bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-1 px-3 rounded text-sm transition duration-300 ease-in-out" data-id="${user.id}">Edit</button>
                <button class="deleteBtn bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded text-sm ml-2 transition duration-300 ease-in-out" data-id="${user.id}">Delete</button>
            </td>
        `;
        container.appendChild(tr);
    });

    // Attach event listeners for edit/delete buttons dynamically
    container.querySelectorAll('.editBtn').forEach(btn => {
        btn.addEventListener('click', (e) => { 
            const id = Number(e.target.getAttribute('data-id'));
            const usersList = getLocalUsers();
            const userToEdit = usersList.find(u => u.id === id);
            
            if (userToEdit) {
                openModal(userToEdit); 
            }
        });
    });
    container.querySelectorAll('.deleteBtn').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = Number(btn.getAttribute('data-id'));
            if (confirm("Are you sure you want to delete this user?")) {
                 deleteUser(id, renderUsers); // Pass renderUsers as callback
            }
        });
    });
};

// --- Form Submission Handler ---
const handleSaveUser = (e) => {
    e.preventDefault(); 
    
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const role = roleInput ? roleInput.value : 'user'; 

    if (!name || !email || !role) {
        alert("Enter name, email, and select a role!");
        return;
    }

    const userData = { name, email, role };
    saveUser(userData, renderUsers); // Pass renderUsers as callback

    closeModal();
};




// --- Event Listeners ---
openModalBtn.addEventListener('click', () => openModal(null)); 
closeBtn.addEventListener('click', closeModal);

// Close modal if user clicks outside of it
window.addEventListener('click', (event) => {
    if (event.target === modal) {
        closeModal();
    }
});

userForm.addEventListener("submit", handleSaveUser);

// Initial load of users (passing renderUsers as a callback)
loadUsersFromAPI(renderUsers);