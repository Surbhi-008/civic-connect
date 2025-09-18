// Application State
let currentUser = null;
let currentIssue = null;
let issues = [];
let users = [];
let emailVerificationCode = "";
let phoneVerificationCode = "";

const bannedWords = [
  "abuseword1",
  "abuseword2",
  "irrelevantword",
  "dummyword"
  // Add more banned or inappropriate words here
];

function generateVerificationCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}
function containsAbusiveContent(text) {
  text = text.toLowerCase();
  return bannedWords.some(word => text.includes(word));
}



// Sample data from requirements
const sampleData = {
    users: [
        {
            id: "user1",
            name: "Rahul Kumar",
            email: "rahul@example.com",
            phone: "+91-9876543210",
            address: "MG Road, Ranchi, Jharkhand",
            role: "citizen",
            joinedDate: "2024-09-15"
        },
        {
            id: "auth1",
            name: "Municipal Officer",
            email: "officer@ranchi.gov.in",
            phone: "+91-9876543211",
            address: "Municipal Office, Ranchi",
            role: "authority",
            joinedDate: "2024-09-01"
        }
    ],
    issues: [
        {
            id: "issue1",
            title: "Large Pothole on Main Street",
            description: "Deep pothole causing traffic problems and vehicle damage near City Center Mall",
            category: "Potholes",
            location: "Main Street, Near City Center Mall, Ranchi",
            priority: "high",
            status: "in-progress",
            reportedBy: "user1",
            reportedDate: "2024-09-16T10:30:00Z",
            assignedTo: "auth1",
            upvotes: 15,
            votedBy: [],
            comments: [
                {user: "user1", text: "This is really dangerous for two-wheelers", date: "2024-09-16T11:00:00Z"}
            ],
            photoUrl: "pothole-main-street.jpg"
        },
        {
            id: "issue2",
            title: "Broken Street Light",
            description: "Street light not working for past week, making the area unsafe at night",
            category: "Streetlights",
            location: "Residential Colony, Sector 2, Ranchi",
            priority: "medium",
            status: "open",
            reportedBy: "user1",
            reportedDate: "2024-09-15T18:45:00Z",
            upvotes: 8,
            votedBy: [],
            comments: [],
            photoUrl: "broken-streetlight.jpg"
        },
        {
            id: "issue3",
            title: "Overflowing Garbage Bin",
            description: "Garbage bin overflowing for days, creating unhygienic conditions",
            category: "Garbage/Waste",
            location: "Bus Stand Road, Ranchi",
            priority: "high",
            status: "resolved",
            reportedBy: "user1",
            reportedDate: "2024-09-12T09:15:00Z",
            assignedTo: "auth1",
            upvotes: 12,
            votedBy: [],
            comments: [
                {user: "auth1", text: "Cleaning scheduled for tomorrow morning", date: "2024-09-13T10:00:00Z"},
                {user: "user1", text: "Thank you for the quick resolution!", date: "2024-09-14T08:00:00Z"}
            ],
            photoUrl: "garbage-overflow.jpg",
            resolvedDate: "2024-09-14T07:30:00Z"
        }
    ]
};

// Initialize application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});
document.getElementById('sendEmailCodeBtn').addEventListener('click', function() {
  emailVerificationCode = generateVerificationCode();
  alert('Demo: Email code sent: ' + emailVerificationCode);
});

document.getElementById('sendPhoneCodeBtn').addEventListener('click', function() {
  phoneVerificationCode = generateVerificationCode();
  alert('Demo: Phone code sent: ' + phoneVerificationCode);
});


function initializeApp() {
    console.log('Initializing Civic Connect...');
    
    // Load data from localStorage or initialize with sample data
    users = JSON.parse(localStorage.getItem('civicConnect_users') || JSON.stringify(sampleData.users));
    issues = JSON.parse(localStorage.getItem('civicConnect_issues') || JSON.stringify(sampleData.issues));
    
    console.log('Loaded users:', users.length);
    console.log('Loaded issues:', issues.length);
    
    // Check if user is logged in
    const savedUser = localStorage.getItem('civicConnect_currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        console.log('User already logged in:', currentUser.name);
        updateUIForLoggedInUser();
    }
    
    // Initialize page
    showPage('home');
    updateAnalytics();
}

function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Navigation links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            console.log('Navigation clicked:', page);
            showPage(page);
        });
    });
    
    // Login/Logout buttons
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const heroLoginBtn = document.getElementById('heroLoginBtn');
    const heroReportBtn = document.getElementById('heroReportBtn');
    
    if (loginBtn) {
        loginBtn.addEventListener('click', () => {
            console.log('Login button clicked');
            showPage('login');
        });
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            console.log('Logout button clicked');
            logout();
        });
    }
    
    if (heroLoginBtn) {
        heroLoginBtn.addEventListener('click', () => {
            console.log('Hero login button clicked');
            showPage('login');
        });
    }
    
    if (heroReportBtn) {
        heroReportBtn.addEventListener('click', () => {
            console.log('Hero report button clicked');
            if (currentUser) {
                showPage('report');
            } else {
                alert('Please login to report issues');
                showPage('login');
            }
        });
    }
    
    // Auth tab switching
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');
    
    if (loginTab) {
        loginTab.addEventListener('click', () => switchAuthTab('login'));
    }
    
    if (registerTab) {
        registerTab.addEventListener('click', () => switchAuthTab('register'));
    }
    
    // Form submissions
    const loginForm = document.getElementById('loginFormElement');
    const registerForm = document.getElementById('registerFormElement');
    const reportForm = document.getElementById('reportFormElement');
    
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
    }
    
    if (reportForm) {
        reportForm.addEventListener('submit', handleReportIssue);
    }
    
    // Other buttons
    const locationBtn = document.getElementById('locationBtn');
    if (locationBtn) {
        locationBtn.addEventListener('click', getCurrentLocation);
    }
    
    // Photo upload preview
    const photoInput = document.getElementById('issuePhoto');
    if (photoInput) {
        photoInput.addEventListener('change', function() {
            const file = this.files[0];
            const preview = document.getElementById('photoPreview');
            if (file) {
                preview.innerHTML = `📷 Selected: ${file.name}`;
            } else {
                preview.innerHTML = '';
            }
        });
    }
    
    // Filters
    const statusFilter = document.getElementById('statusFilter');
    const authorityFilter = document.getElementById('authorityFilter');
    const priorityFilter = document.getElementById('priorityFilter');
    const categoryFilter = document.getElementById('categoryFilter');
    const searchInput = document.getElementById('searchInput');
    
    if (statusFilter) {
        statusFilter.addEventListener('change', filterMyIssues);
    }
    
    if (authorityFilter) {
        authorityFilter.addEventListener('change', filterAuthorityIssues);
    }
    
    if (priorityFilter) {
        priorityFilter.addEventListener('change', filterAuthorityIssues);
    }
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', filterFeedIssues);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keyup', searchIssues);
    }
    
    // Modal close buttons
    const modalClose = document.getElementById('modalClose');
    const successModalClose = document.getElementById('successModalClose');
    
    if (modalClose) {
        modalClose.addEventListener('click', closeIssueModal);
    }
    
    if (successModalClose) {
        successModalClose.addEventListener('click', closeSuccessModal);
    }
    
    // Modal actions
    const addCommentBtn = document.getElementById('addCommentBtn');
    const updateIssueBtn = document.getElementById('updateIssueBtn');
    
    if (addCommentBtn) {
        addCommentBtn.addEventListener('click', addComment);
    }
    
    if (updateIssueBtn) {
        updateIssueBtn.addEventListener('click', updateIssueStatus);
    }
    
    // Modal background clicks
    document.addEventListener('click', function(event) {
        if (event.target.classList.contains('modal')) {
            event.target.classList.add('hidden');
        }
    });
    
    // Keyboard navigation
    document.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            document.querySelectorAll('.modal').forEach(modal => {
                modal.classList.add('hidden');
            });
        }
    });
    
    console.log('Event listeners setup complete');
}

// Page Navigation
function showPage(pageId) {
    console.log('Showing page:', pageId);
    
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show requested page
    const targetPage = document.getElementById(pageId + 'Page');
    if (targetPage) {
        targetPage.classList.add('active');
        console.log('Page displayed:', pageId);
    } else {
        console.error('Page not found:', pageId + 'Page');
        return;
    }
    
    // Handle restricted pages
    if ((pageId === 'report' || pageId === 'track' || pageId === 'profile') && !currentUser) {
        alert('Please login to access this feature');
        showPage('login');
        return;
    }
    
    if (pageId === 'authority' && (!currentUser || currentUser.role !== 'authority')) {
        alert('Access denied. Authority privileges required.');
        showPage('home');
        return;
    }
    
    // Load page-specific content
    switch(pageId) {
        case 'track':
            if (currentUser && currentUser.role === 'authority') {
                showPage('authority');
            } else {
                loadMyIssues();
            }
            break;
        case 'feed':
            loadIssuesFeed();
            break;
        case 'analytics':
            updateAnalytics();
            break;
        case 'profile':
            loadProfile();
            break;
        case 'authority':
            loadAuthorityDashboard();
            break;
    }
}

// Authentication
function switchAuthTab(tab) {
    console.log('Switching to tab:', tab);
    
    document.querySelectorAll('.auth-tab').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
    
    document.getElementById(tab + 'Tab').classList.add('active');
    document.getElementById(tab + 'Form').classList.add('active');
}

function handleLogin(event) {
    event.preventDefault();
    console.log('Login form submitted');
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    console.log('Login attempt for:', email);
    
    // Simple validation - in real app would verify against backend
    const user = users.find(u => u.email === email);
    if (user) {
        currentUser = user;
        localStorage.setItem('civicConnect_currentUser', JSON.stringify(currentUser));
        updateUIForLoggedInUser();
        showPage('home');
        showSuccessMessage('Login successful!', 'Welcome back, ' + currentUser.name);
        console.log('Login successful for:', currentUser.name);
    } else {
        alert('Invalid credentials. Try rahul@example.com or officer@ranchi.gov.in');
        console.log('Login failed for:', email);
    }
}

function handleRegister(event) {
  event.preventDefault();
  const name = document.getElementById('registerName').value;
  const email = document.getElementById('registerEmail').value;
  const phone = document.getElementById('registerPhone').value;
  const address = document.getElementById('registerAddress').value;
  const role = document.getElementById('registerRole').value;
  const password = document.getElementById('registerPassword').value;
  // New fields
  const city = document.getElementById('registerCity').value;
  const pin = document.getElementById('registerPin').value;
  // Verification
  const inputEmailCode = document.getElementById('registerEmailCode').value;
  const inputPhoneCode = document.getElementById('registerPhoneCode').value;
  if (inputEmailCode !== emailVerificationCode) {
    alert('Incorrect email verification code');
    return;
  }
  if (inputPhoneCode !== phoneVerificationCode) {
    alert('Incorrect phone verification code');
    return;
  }
  // Combine city & pin with address (optional)
  const fullAddress = address + ', ' + city + ', ' + pin;
  // Add city/pin to user data
  const newUser = {
    id: generateId(),
    name,
    email,
    phone,
    address: fullAddress,
    city,
    pin,
    role,
    joinedDate: new Date().toISOString().split('T')[0],
    password
  };
  users.push(newUser);
  localStorage.setItem('civicConnectusers', JSON.stringify(users));
  currentUser = newUser;
  localStorage.setItem('civicConnectcurrentUser', JSON.stringify(currentUser));
  updateUIForLoggedInUser();
  showPage('home');
  showSuccessMessage('Registration successful!', 'Welcome to Civic Connect, ' + currentUser.name);
  emailVerificationCode = "";
  phoneVerificationCode = "";
}


function logout() {
    console.log('User logout');
    currentUser = null;
    localStorage.removeItem('civicConnect_currentUser');
    updateUIForLoggedOutUser();
    showPage('home');
}

function updateUIForLoggedInUser() {
    console.log('Updating UI for logged in user:', currentUser.role);
    
    document.getElementById('loginBtn').style.display = 'none';
    document.getElementById('logoutBtn').style.display = 'block';
    document.getElementById('reportLink').style.display = 'block';
    document.getElementById('trackLink').style.display = 'block';
    document.getElementById('profileLink').style.display = 'block';
    
    if (currentUser.role === 'authority') {
        document.getElementById('trackLink').textContent = 'Dashboard';
    } else {
        document.getElementById('trackLink').textContent = 'My Issues';
    }
}

function updateUIForLoggedOutUser() {
    console.log('Updating UI for logged out user');
    
    document.getElementById('loginBtn').style.display = 'block';
    document.getElementById('logoutBtn').style.display = 'none';
    document.getElementById('reportLink').style.display = 'none';
    document.getElementById('trackLink').style.display = 'none';
    document.getElementById('profileLink').style.display = 'none';
}

// Issue Reporting
function handleReportIssue(event) {
  event.preventDefault();

  if (!currentUser) {
    alert("Please login to report issues");
    showPage("login");
    return;
  }

  // Extract form data
  const title = document.getElementById("issueTitle").value;
  const category = document.getElementById("issueCategory").value;
  const priority = document.getElementById("issuePriority").value;
  const location = document.getElementById("issueLocation").value;
  const description = document.getElementById("issueDescription").value;
  const photo = document.getElementById("issuePhoto").files[0];

  // Check for abusive content
  if (containsAbusiveContent(description)) {
    alert(
      "Your issue description contains inappropriate or abusive language. Please edit and resubmit."
    );
    return;
  }

  // Check if a similar issue already exists at the location
  const existing = issues.find(
    (issue) =>
      issue.location.trim().toLowerCase() === location.trim().toLowerCase() &&
      (issue.title.trim().toLowerCase() === title.trim().toLowerCase() ||
        issue.description.trim().toLowerCase() === description.trim().toLowerCase())
  );

  if (existing) {
    const summary =
      "An issue is already registered at this location:\n\n" +
      "Title: " +
      existing.title +
      "\n" +
      "Description: " +
      existing.description +
      "\n" +
      "Status: " +
      existing.status +
      "\n\n" +
      "Is this the same problem? Click OK for Yes, Cancel for No.";

    if (confirm(summary)) {
      existing.upvotes++;
      if (!existing.votedBy.includes(currentUser.id)) {
        existing.votedBy.push(currentUser.id);
      }
      localStorage.setItem("civicConnectissues", JSON.stringify(issues));
      showSuccessMessage(
        "Thanks for reporting!",
        "This problem is already registered. Your support is added."
      );
      return; // Stop creating new issue
    }
  }

  // Create new issue
  const newIssue = {
    id: generateId(),
    title,
    description,
    category,
    location,
    priority,
    status: "open",
    reportedBy: currentUser.id,
    reportedDate: new Date().toISOString(),
    upvotes: 0,
    votedBy: [],
    comments: [],
    photoUrl: photo ? photo.name : null,
  };

  issues.push(newIssue);
  localStorage.setItem("civicConnectissues", JSON.stringify(issues));
  event.target.reset();
  document.getElementById("photoPreview").innerHTML = "";
  showSuccessMessage(
    "Issue Reported Successfully!",
    "Your issue has been reported and you can track its progress."
  );
  updateAnalytics();
}


function getCurrentLocation() {
    console.log('Getting current location...');
    
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const lat = position.coords.latitude.toFixed(4);
                const lng = position.coords.longitude.toFixed(4);
                document.getElementById('issueLocation').value = `Location: ${lat}, ${lng} (Ranchi, Jharkhand)`;
                console.log('Location obtained:', lat, lng);
            },
            (error) => {
                console.error('Geolocation error:', error);
                alert('Unable to get location. Please enter manually.');
            }
        );
    } else {
        alert('Geolocation is not supported by this browser.');
    }
}

// Issue Tracking
function loadMyIssues() {
    if (!currentUser) return;
    
    console.log('Loading my issues for user:', currentUser.id);
    
    const myIssues = issues.filter(issue => issue.reportedBy === currentUser.id);
    const container = document.getElementById('myIssuesList');
    
    if (myIssues.length === 0) {
        container.innerHTML = '<div class="empty-state"><h4>No Issues Reported</h4><p>You haven\'t reported any issues yet.</p></div>';
        return;
    }
    
    container.innerHTML = myIssues.map(issue => createIssueCard(issue, true)).join('');
    console.log('Loaded', myIssues.length, 'issues for user');
}

function filterMyIssues() {
    if (!currentUser) return;
    
    const filter = document.getElementById('statusFilter').value;
    console.log('Filtering my issues by status:', filter);
    
    const myIssues = issues.filter(issue => {
        const matchesUser = issue.reportedBy === currentUser.id;
        const matchesStatus = filter === 'all' || issue.status === filter;
        return matchesUser && matchesStatus;
    });
    
    const container = document.getElementById('myIssuesList');
    if (myIssues.length === 0) {
        container.innerHTML = '<div class="empty-state"><h4>No Issues Found</h4><p>No issues match the selected filter.</p></div>';
    } else {
        container.innerHTML = myIssues.map(issue => createIssueCard(issue, true)).join('');
    }
}

// Authority Dashboard
function loadAuthorityDashboard() {
    if (!currentUser || currentUser.role !== 'authority') return;
    
    console.log('Loading authority dashboard');
    
    updateDashboardStats();
    loadAuthorityIssues();
}

function updateDashboardStats() {
    const totalIssues = issues.length;
    const openIssues = issues.filter(issue => issue.status === 'open').length;
    const resolvedIssues = issues.filter(issue => issue.status === 'resolved').length;
    
    document.getElementById('totalIssues').textContent = totalIssues;
    document.getElementById('openIssues').textContent = openIssues;
    document.getElementById('resolvedIssues').textContent = resolvedIssues;
}

function loadAuthorityIssues() {
    console.log('Loading authority issues');
    const container = document.getElementById('authorityIssuesList');
    container.innerHTML = issues.map(issue => createIssueCard(issue, false, true)).join('');
}

function filterAuthorityIssues() {
    const statusFilter = document.getElementById('authorityFilter').value;
    const priorityFilter = document.getElementById('priorityFilter').value;
    
    console.log('Filtering authority issues:', statusFilter, priorityFilter);
    
    const filteredIssues = issues.filter(issue => {
        const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
        const matchesPriority = priorityFilter === 'all' || issue.priority === priorityFilter;
        return matchesStatus && matchesPriority;
    });
    
    const container = document.getElementById('authorityIssuesList');
    container.innerHTML = filteredIssues.map(issue => createIssueCard(issue, false, true)).join('');
}

// Issues Feed
function loadIssuesFeed() {
    console.log('Loading issues feed');
    const container = document.getElementById('issuesFeed');
    container.innerHTML = issues.map(issue => createIssueCard(issue, false, false, true)).join('');
}

function filterFeedIssues() {
    const categoryFilter = document.getElementById('categoryFilter').value;
    console.log('Filtering feed by category:', categoryFilter);
    
    const filteredIssues = issues.filter(issue => {
        return categoryFilter === 'all' || issue.category === categoryFilter;
    });
    
    const container = document.getElementById('issuesFeed');
    container.innerHTML = filteredIssues.map(issue => createIssueCard(issue, false, false, true)).join('');
}

function searchIssues() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    console.log('Searching issues for:', searchTerm);
    
    const filteredIssues = issues.filter(issue => {
        return issue.title.toLowerCase().includes(searchTerm) ||
               issue.description.toLowerCase().includes(searchTerm) ||
               issue.location.toLowerCase().includes(searchTerm);
    });
    
    const container = document.getElementById('issuesFeed');
    container.innerHTML = filteredIssues.map(issue => createIssueCard(issue, false, false, true)).join('');
}

// Issue Card Creation
function createIssueCard(issue, showActions = false, isAuthority = false, showVoting = false) {
    const user = users.find(u => u.id === issue.reportedBy);
    const userName = user ? user.name : 'Unknown User';
    const issueDate = new Date(issue.reportedDate).toLocaleDateString();
    
    const hasVoted = currentUser ? issue.votedBy && issue.votedBy.includes(currentUser.id) : false;
    
    return `
        <div class="issue-card" data-issue-id="${issue.id}">
            <div class="issue-header">
                <h4 class="issue-title">${issue.title}</h4>
                <span class="status-badge status-badge--${issue.status}">${issue.status}</span>
            </div>
            
            <div class="issue-meta">
                <span class="issue-category">📂 ${issue.category}</span>
                <span class="priority-badge priority-badge--${issue.priority}">${issue.priority} priority</span>
                <span class="issue-location">📍 ${issue.location}</span>
            </div>
            
            <p class="issue-description">${issue.description}</p>
            
            <div class="issue-footer">
                <div class="issue-votes">
                    ${showVoting ? `
                        <button class="vote-btn ${hasVoted ? 'voted' : ''}" data-issue-id="${issue.id}">
                            👍 ${issue.upvotes}
                        </button>
                    ` : `<span>👍 ${issue.upvotes} votes</span>`}
                    <span>💬 ${issue.comments.length} comments</span>
                </div>
                <div class="issue-info">
                    <span class="issue-date">Reported by ${userName} on ${issueDate}</span>
                </div>
            </div>
        </div>
    `;
}

// Set up issue card click handlers after DOM update
function setupIssueCardHandlers() {
    document.querySelectorAll('.issue-card').forEach(card => {
        card.addEventListener('click', function(e) {
            if (e.target.classList.contains('vote-btn')) {
                e.stopPropagation();
                const issueId = e.target.getAttribute('data-issue-id');
                toggleVote(issueId);
            } else {
                const issueId = this.getAttribute('data-issue-id');
                openIssueModal(issueId);
            }
        });
    });
}

// Update all load functions to setup handlers
const originalLoadIssuesFeed = loadIssuesFeed;
loadIssuesFeed = function() {
    originalLoadIssuesFeed();
    setupIssueCardHandlers();
};

const originalLoadMyIssues = loadMyIssues;
loadMyIssues = function() {
    originalLoadMyIssues();
    setupIssueCardHandlers();
};

const originalLoadAuthorityIssues = loadAuthorityIssues;
loadAuthorityIssues = function() {
    originalLoadAuthorityIssues();
    setupIssueCardHandlers();
};

// Voting System
function toggleVote(issueId) {
    if (!currentUser) {
        alert('Please login to vote');
        return;
    }
    
    console.log('Toggling vote for issue:', issueId);
    
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;
    
    if (!issue.votedBy) issue.votedBy = [];
    
    const hasVoted = issue.votedBy.includes(currentUser.id);
    
    if (hasVoted) {
        issue.votedBy = issue.votedBy.filter(id => id !== currentUser.id);
        issue.upvotes = Math.max(0, issue.upvotes - 1);
        console.log('Vote removed');
    } else {
        issue.votedBy.push(currentUser.id);
        issue.upvotes += 1;
        console.log('Vote added');
    }
    
    localStorage.setItem('civicConnect_issues', JSON.stringify(issues));
    
    // Refresh current view
    const currentPage = document.querySelector('.page.active').id;
    if (currentPage === 'feedPage') {
        loadIssuesFeed();
    }
}

// Issue Modal
function openIssueModal(issueId) {
    console.log('Opening modal for issue:', issueId);
    
    currentIssue = issues.find(i => i.id === issueId);
    if (!currentIssue) return;
    
    const modal = document.getElementById('issueModal');
    const title = document.getElementById('modalIssueTitle');
    const content = document.getElementById('modalIssueContent');
    const authorityActions = document.getElementById('authorityActions');
    
    title.textContent = currentIssue.title;
    
    const user = users.find(u => u.id === currentIssue.reportedBy);
    const userName = user ? user.name : 'Unknown User';
    const issueDate = new Date(currentIssue.reportedDate).toLocaleDateString();
    
    content.innerHTML = `
        <div class="issue-details">
            <div class="issue-meta mb-16">
                <span class="status-badge status-badge--${currentIssue.status}">${currentIssue.status}</span>
                <span class="priority-badge priority-badge--${currentIssue.priority}">${currentIssue.priority} priority</span>
            </div>
            
            <p><strong>Category:</strong> ${currentIssue.category}</p>
            <p><strong>Location:</strong> ${currentIssue.location}</p>
            <p><strong>Reported by:</strong> ${userName} on ${issueDate}</p>
            <p><strong>Votes:</strong> 👍 ${currentIssue.upvotes}</p>
            
            <div class="mt-8 mb-16">
                <strong>Description:</strong>
                <p>${currentIssue.description}</p>
            </div>
            
            ${currentIssue.photoUrl ? `<p><strong>Photo:</strong> 📷 ${currentIssue.photoUrl}</p>` : ''}
        </div>
    `;
    
    // Show authority actions if user is authority
    if (currentUser && currentUser.role === 'authority') {
        authorityActions.style.display = 'block';
        document.getElementById('modalStatusUpdate').value = currentIssue.status;
    } else {
        authorityActions.style.display = 'none';
    }
    
    loadModalComments();
    modal.classList.remove('hidden');
}

function closeIssueModal() {
    document.getElementById('issueModal').classList.add('hidden');
    currentIssue = null;
}

function loadModalComments() {
    const container = document.getElementById('modalComments');
    
    if (!currentIssue.comments || currentIssue.comments.length === 0) {
        container.innerHTML = '<p class="text-sm opacity-50">No comments yet.</p>';
        return;
    }
    
    container.innerHTML = currentIssue.comments.map(comment => {
        const user = users.find(u => u.id === comment.user);
        const userName = user ? user.name : comment.user;
        const commentDate = new Date(comment.date).toLocaleDateString();
        
        return `
            <div class="comment-item">
                <div class="comment-user">${userName}</div>
                <div class="comment-text">${comment.text}</div>
                <div class="comment-date">${commentDate}</div>
            </div>
        `;
    }).join('');
}

function addComment() {
    if (!currentUser || !currentIssue) return;
    
    const commentText = document.getElementById('newComment').value.trim();
    if (!commentText) return;
    
    console.log('Adding comment to issue:', currentIssue.id);
    
    const newComment = {
        user: currentUser.id,
        text: commentText,
        date: new Date().toISOString()
    };
    
    currentIssue.comments.push(newComment);
    localStorage.setItem('civicConnect_issues', JSON.stringify(issues));
    
    document.getElementById('newComment').value = '';
    loadModalComments();
}

function updateIssueStatus() {
    if (!currentUser || currentUser.role !== 'authority' || !currentIssue) return;
    
    const newStatus = document.getElementById('modalStatusUpdate').value;
    const response = document.getElementById('modalResponse').value.trim();
    
    console.log('Updating issue status:', currentIssue.id, newStatus);
    
    currentIssue.status = newStatus;
    currentIssue.assignedTo = currentUser.id;
    
    if (newStatus === 'resolved') {
        currentIssue.resolvedDate = new Date().toISOString();
    }
    
    if (response) {
        const responseComment = {
            user: currentUser.id,
            text: response,
            date: new Date().toISOString()
        };
        currentIssue.comments.push(responseComment);
    }
    
    localStorage.setItem('civicConnect_issues', JSON.stringify(issues));
    
    document.getElementById('modalResponse').value = '';
    loadModalComments();
    updateDashboardStats();
    
    alert('Issue status updated successfully!');
    
    // Refresh the content in the modal
    openIssueModal(currentIssue.id);
}

// Analytics
function updateAnalytics() {
    console.log('Updating analytics');
    updateCategoryChart();
    updateStatusChart();
    updatePriorityChart();
    updateActivityFeed();
}

function updateCategoryChart() {
    const categoryData = {};
    issues.forEach(issue => {
        categoryData[issue.category] = (categoryData[issue.category] || 0) + 1;
    });
    
    const container = document.getElementById('categoryChart');
    container.innerHTML = Object.entries(categoryData)
        .map(([category, count]) => `<div class="text-sm">${category}: <strong>${count}</strong></div>`)
        .join('') || '<div class="text-sm opacity-50">No data available</div>';
}

function updateStatusChart() {
    const statusData = {};
    issues.forEach(issue => {
        statusData[issue.status] = (statusData[issue.status] || 0) + 1;
    });
    
    const container = document.getElementById('statusChart');
    container.innerHTML = Object.entries(statusData)
        .map(([status, count]) => `<div class="text-sm">${status}: <strong>${count}</strong></div>`)
        .join('') || '<div class="text-sm opacity-50">No data available</div>';
}

function updatePriorityChart() {
    const priorityData = {};
    issues.forEach(issue => {
        priorityData[issue.priority] = (priorityData[issue.priority] || 0) + 1;
    });
    
    const container = document.getElementById('priorityChart');
    container.innerHTML = Object.entries(priorityData)
        .map(([priority, count]) => `<div class="text-sm">${priority}: <strong>${count}</strong></div>`)
        .join('') || '<div class="text-sm opacity-50">No data available</div>';
}

function updateActivityFeed() {
    const recentIssues = issues
        .sort((a, b) => new Date(b.reportedDate) - new Date(a.reportedDate))
        .slice(0, 5);
    
    const container = document.getElementById('activityFeed');
    if (recentIssues.length === 0) {
        container.innerHTML = '<div class="text-sm opacity-50">No recent activity</div>';
        return;
    }
    
    container.innerHTML = recentIssues.map(issue => {
        const date = new Date(issue.reportedDate).toLocaleDateString();
        return `
            <div class="activity-item">
                <div>New ${issue.category.toLowerCase()} issue reported: ${issue.title}</div>
                <div class="activity-time">${date}</div>
            </div>
        `;
    }).join('');
}

// Profile
function loadProfile() {
    if (!currentUser) return;
    
    console.log('Loading profile for:', currentUser.name);
    
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profileEmail').textContent = `Email: ${currentUser.email}`;
    document.getElementById('profileRole').textContent = `Role: ${currentUser.role}`;
    document.getElementById('profilePhone').textContent = `Phone: ${currentUser.phone}`;
    document.getElementById('profileAddress').textContent = `Address: ${currentUser.address}`;
}

// Success Modal
function showSuccessMessage(title, message) {
    console.log('Showing success message:', title);
    
    document.getElementById('successMessage').innerHTML = `
        <div class="success-message">
            <h4>${title}</h4>
            <p>${message}</p>
        </div>
    `;
    document.getElementById('successModal').classList.remove('hidden');
}

function closeSuccessModal() {
    document.getElementById('successModal').classList.add('hidden');
}

// Utility Functions
function generateId() {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
}

console.log('Civic Connect application loaded successfully');