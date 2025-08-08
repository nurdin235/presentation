document.addEventListener('DOMContentLoaded', () => {
    // DOM Element References
    const addStudentForm = document.getElementById('add-student-form');
    const studentNameInput = document.getElementById('student-name');
    const studentYearSelect = document.getElementById('student-year');
    const projectTitleInput = document.getElementById('project-title');
    const studentLevelSelect = document.getElementById('student-level');

    const pendingList = document.getElementById('pending-students-list');
    const presentedList = document.getElementById('presented-students-list');
    const currentPresenterCard = document.getElementById('currently-presenting-card');

    const randomizeBtn = document.getElementById('randomize-btn');
    const clearPendingBtn = document.getElementById('clear-pending-btn');
    const clearPresentedBtn = document.getElementById('clear-presented-btn');

    // --- Core Data Management & Rendering Functions ---

    // Function to retrieve students from localStorage
    const getStudents = (key) => {
        const students = localStorage.getItem(key);
        return students ? JSON.parse(students) : [];
    };

    // Function to save students to localStorage
    const saveStudents = (key, students) => {
        localStorage.setItem(key, JSON.stringify(students));
    };

    // Render students yet to present
    const renderPendingStudents = () => {
        pendingList.innerHTML = '';
        const studentsToPresent = getStudents('studentsToPresent');
        studentsToPresent.forEach(student => {
            const studentCard = document.createElement('div');
            studentCard.classList.add('student-card', student.level.toLowerCase());
            studentCard.innerHTML = `
                <h3>${student.name}</h3>
                <p><strong>Year:</strong> ${student.year}</p>
                <p><strong>Project:</strong> ${student.projectTitle}</p>
                <p><strong>Level:</strong> ${student.level}</p>
            `;
            pendingList.appendChild(studentCard);
        });
    };

    // Render the currently presenting student
    const renderCurrentPresenter = () => {
        currentPresenterCard.innerHTML = '';
        const currentPresenter = getStudents('currentPresenter')[0];
        
        if (currentPresenter) {
            currentPresenterCard.innerHTML = `
                <h3 class="presenting-card__name">${currentPresenter.name}</h3>
                <p class="presenting-card__message">is Presenting on 
                <h4 class="presenting-card__title">${currentPresenter.projectTitle}</h4>
                 Web Project</p>
                <button id="mark-as-presented-btn" class="button button--confirm">
                    <i class="uil uil-check-circle"></i> Mark as Presented
                </button>
            `;
            // Add event listener for the new button
            document.getElementById('mark-as-presented-btn').addEventListener('click', markAsPresented);
        } else {
            currentPresenterCard.innerHTML = `<p class="presenting-card__message">No student is currently presenting.</p>`;
        }
    };

    // Render students who have already presented
    const renderPresentedStudents = () => {
        presentedList.innerHTML = '';
        const presentedStudents = getStudents('presentedStudents');
        presentedStudents.forEach(student => {
            const entry = document.createElement('div');
            entry.classList.add('presented-student-entry');
            entry.innerHTML = `
                <h4>${student.name}</h4>
                <p><strong>Project:</strong> ${student.projectTitle}</p>
            `;
            presentedList.appendChild(entry);
        });
    };

    // --- Event Handlers ---

    // Handle adding a new student from the form
    addStudentForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const newStudent = {
            name: studentNameInput.value,
            year: studentYearSelect.value,
            projectTitle: projectTitleInput.value,
            level: studentLevelSelect.value
        };

        const studentsToPresent = getStudents('studentsToPresent');
        studentsToPresent.push(newStudent);
        saveStudents('studentsToPresent', studentsToPresent);
        
        renderPendingStudents();
        addStudentForm.reset();
    });

    // Handle randomizing a presenter
    randomizeBtn.addEventListener('click', () => {
        let studentsToPresent = getStudents('studentsToPresent');
        const currentPresenter = getStudents('currentPresenter')[0];

        // Check if a student is already presenting
        if (currentPresenter) {
            alert('A student is already presenting. Please mark them as presented first.');
            return;
        }

        // Check if there are students to randomize
        if (studentsToPresent.length === 0) {
            alert('There are no students to present.');
            return;
        }

        const randomIndex = Math.floor(Math.random() * studentsToPresent.length);
        const randomPresenter = studentsToPresent.splice(randomIndex, 1);
        
        saveStudents('studentsToPresent', studentsToPresent);
        saveStudents('currentPresenter', randomPresenter);

        renderPendingStudents();
        renderCurrentPresenter();
    });

    // Handle marking the current student as presented
    const markAsPresented = () => {
        const currentPresenter = getStudents('currentPresenter')[0];
        if (!currentPresenter) return;

        const presentedStudents = getStudents('presentedStudents');
        presentedStudents.push(currentPresenter);

        saveStudents('presentedStudents', presentedStudents);
        saveStudents('currentPresenter', []); // Clear the current presenter
        
        renderCurrentPresenter();
        renderPresentedStudents();
    };

    // Handle clearing students to present list
    clearPendingBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear all pending students? This cannot be undone.')) {
            saveStudents('studentsToPresent', []);
            saveStudents('currentPresenter', []); // Also clear current if it was pending
            renderPendingStudents();
            renderCurrentPresenter();
        }
    });

    // Handle clearing presented students list
    clearPresentedBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear the list of presented students?')) {
            saveStudents('presentedStudents', []);
            renderPresentedStudents();
        }
    });

    // Initial render on page load
    renderPendingStudents();
    renderCurrentPresenter();
    renderPresentedStudents();
});