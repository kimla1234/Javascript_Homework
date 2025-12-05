// user-data.js

// --- Local Storage Functions ---
const getLocalUsers = () => JSON.parse(localStorage.getItem("users")) || [];
const saveLocalUsers = (users) => localStorage.setItem("users", JSON.stringify(users));

// Variable to track the user ID for editing (null means creation mode)
let currentEditUserId = null; 


const setCurrentEditUserId = (id) => {
    currentEditUserId = id;
};

// --- API and CRUD Logic ---

const loadUsersFromAPI = async (renderCallback) => {
    if (!localStorage.getItem("users") || getLocalUsers().length === 0) {
        try {
            const res = await fetch("https://dummyjson.com/users?limit=10");
            const data = await res.json();
            
            const initialUsers = data.users.map(user => ({
                id: user.id || Date.now(),
                name: `${user.firstName} ${user.lastName}`, 
                email: user.email,
                role: user.role || 'user' // Default role in case API doesn't provide
            }));
            
            saveLocalUsers(initialUsers);
        } catch (error) {
            console.error("Error loading users from API:", error);
            saveLocalUsers([]);
        }
    }
    // Call the provided callback to refresh the UI
    if (renderCallback) renderCallback(); 
};


const saveUser = (userData, renderCallback) => {
    const { name, email, role } = userData;
    let users = getLocalUsers();

    if (currentEditUserId !== null) {
        users = users.map(user => {
            if (user.id === currentEditUserId) {
                return { 
                    ...user, // Copy all existing properties
                    name, 
                    email, 
                    role 
                };
            }
            return user;
        });
    } else {
        // ➕ CREATE LOGIC
        const newUser = {
            id: Date.now(), 
            name,
            email,
            role: role 
        };
        users = [...users, newUser];
    }

    saveLocalUsers(users);
    if (renderCallback) renderCallback();
};

const deleteUser = (id, renderCallback) => {
    let users = getLocalUsers();
    users = users.filter(u => u.id !== id);

    saveLocalUsers(users);
    if (renderCallback) renderCallback();
};


export { 
    getLocalUsers, 
    saveLocalUsers, 
    loadUsersFromAPI, 
    saveUser, 
    deleteUser,
    setCurrentEditUserId,
    currentEditUserId // Exporting for read access in main.js
};