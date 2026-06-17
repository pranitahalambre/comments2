const BASE_URL = 'https://jsonplaceholder.typicode.com';
const COMMENT_URL = `${BASE_URL}/comments`;

const commentForm = document.getElementById('commentForm');
const addCommentBtn = document.getElementById('addComment');
const updateCommentBtn = document.getElementById('updateComment');

const nameControl = document.getElementById('name');
const emailControl = document.getElementById('email');
const commentControl = document.getElementById('comment');
const userIdControl = document.getElementById('userId');

const commentContainer = document.getElementById('commentContainer');
const spinner = document.getElementById('spinner');

let commentArr = [];

function toggleSpinner(show) {
    spinner.classList.toggle('d-none', !show);
}

function showAlert(title, icon) {
    Swal.fire({
        title,
        icon,
        timer: 2000,
        showConfirmButton: false
    });
}

function createCommentCard(comment) {
    return `
        <div class="col-lg-3 col-md-4 col-sm-6 mb-4" id="${comment.id}">
            <div class="card h-100 shadow-sm">

                <div class="card-header">
                    <h6 class="mb-0 text-truncate">
                        <i class="fa-solid fa-envelope mr-2"></i>
                        ${comment.email}
                    </h6>
                </div>

                <div class="card-body">
                    <h5>${comment.name}</h5>

                    <p class="mb-0">
                        ${comment.body}
                    </p>
                </div>

                <div class="card-footer d-flex justify-content-between">

                    <button
                        class="btn btn-outline-primary btn-sm"
                        onclick="onEdit(this)">

                        <i class="fa-solid fa-pen-to-square mr-1"></i>
                        Edit
                    </button>

                    <button
                        class="btn btn-outline-danger btn-sm"
                        onclick="onRemove(this)">

                        <i class="fa-solid fa-trash mr-1"></i>
                        Delete
                    </button>

                </div>

            </div>
        </div>
    `;
}

function renderComments(comments) {
    commentContainer.innerHTML = comments
        .map(comment => createCommentCard(comment))
        .join('');
}

function fetchComments() {
    toggleSpinner(true);

    const xhr = new XMLHttpRequest();

    xhr.open('GET', COMMENT_URL);

    xhr.send();

    xhr.onload = function () {

        toggleSpinner(false);

        if (xhr.status >= 200 && xhr.status < 300) {

            commentArr = JSON.parse(xhr.responseText);

            renderComments([...commentArr].reverse());

        } else {

            showAlert('Failed to fetch comments', 'error');
        }
    };

    xhr.onerror = function () {
        toggleSpinner(false);
        showAlert('Network error occurred', 'error');
    };
}

fetchComments();

function onCommentSubmit(e) {
    e.preventDefault();

    const commentObj = {
        name: nameControl.value.trim(),
        email: emailControl.value.trim(),
        body: commentControl.value.trim(),
        postId: userIdControl.value
    };

    if (
        !commentObj.name ||
        !commentObj.email ||
        !commentObj.body
    ) {
        showAlert('Please fill all fields', 'warning');
        return;
    }

    toggleSpinner(true);

    const xhr = new XMLHttpRequest();

    xhr.open('POST', COMMENT_URL);

    xhr.setRequestHeader('Content-Type','application/json; charset=UTF-8');

    xhr.send(JSON.stringify(commentObj));

    xhr.onload = function () {

        toggleSpinner(false);

        if (xhr.status >= 200 && xhr.status < 300) {

            const response = JSON.parse(xhr.responseText);

            const newComment = {
                ...commentObj,
                id: response.id || Date.now()
            };

            commentArr.unshift(newComment);

            commentContainer.insertAdjacentHTML(
                'afterbegin',
                createCommentCard(newComment)
            );

            commentForm.reset();

            showAlert('Comment added successfully', 'success');

        } else {

            showAlert('Failed to add comment', 'error');
        }
    };

    xhr.onerror = function () {
        toggleSpinner(false);
        showAlert('Network error occurred', 'error');
    };
}

function onEdit(element) {

    const editId = Number(
        element.closest('[id]').id
    );

    const editObj = commentArr.find(
        comment => comment.id === editId
    );

    if (!editObj) return;

    localStorage.setItem('EDIT_ID', editId);

    nameControl.value = editObj.name;
    emailControl.value = editObj.email;
    commentControl.value = editObj.body;
    userIdControl.value = editObj.postId || 1;

    addCommentBtn.classList.add('d-none');
    updateCommentBtn.classList.remove('d-none');

    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

function onCommentUpdate() {

    const updateId = Number(
        localStorage.getItem('EDIT_ID')
    );

    if (!updateId) return;

    const updatedObj = {
        id: updateId,
        name: nameControl.value.trim(),
        email: emailControl.value.trim(),
        body: commentControl.value.trim(),
        postId: userIdControl.value
    };

    toggleSpinner(true);

    const xhr = new XMLHttpRequest();

    xhr.open('PATCH', `${COMMENT_URL}/${updateId}`);

    xhr.setRequestHeader(
        'Content-Type',
        'application/json; charset=UTF-8'
    );

    xhr.send(JSON.stringify(updatedObj));

    xhr.onload = function () {

        toggleSpinner(false);

        if (xhr.status >= 200 && xhr.status < 300) {

            const card = document.getElementById(updateId);

            card.querySelector('.card-header h6').innerHTML = `
                <i class="fa-solid fa-envelope mr-2"></i>
                ${updatedObj.email}
            `;

            card.querySelector('.card-body h5').innerText =
                updatedObj.name;

            card.querySelector('.card-body p').innerText =
                updatedObj.body;

            const index = commentArr.findIndex(
                comment => comment.id === updateId
            );

            if (index !== -1) {
                commentArr[index] = updatedObj;
            }

            commentForm.reset();

            addCommentBtn.classList.remove('d-none');
            updateCommentBtn.classList.add('d-none');

            localStorage.removeItem('EDIT_ID');

            showAlert('Comment updated successfully', 'success');

        } else {

            showAlert('Failed to update comment', 'error');
        }
    };

    xhr.onerror = function () {
        toggleSpinner(false);
        showAlert('Network error occurred', 'error');
    };
}

function onRemove(element) {

    const removeId = Number(
        element.closest('[id]').id
    );

    Swal.fire({
        title: 'Are you sure,you want to delete this comment',
        text: 'This action cannot be undone.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Yes, delete it'
    }).then(result => {

        if (!result.isConfirmed) return;

        toggleSpinner(true);

        const xhr = new XMLHttpRequest();

        xhr.open('DELETE', `${COMMENT_URL}/${removeId}`);

        xhr.send();

        xhr.onload = function () {

            toggleSpinner(false);

            if (xhr.status >= 200 && xhr.status < 300) {

                element.closest('.col-lg-3, .col-md-4, .col-sm-6, .mb-4').remove();

                commentArr = commentArr.filter(
                    comment => comment.id !== removeId
                );

                showAlert('Comment deleted successfully', 'success');

            } else {

                showAlert('Failed to delete comment', 'error');
            }
        };

        xhr.onerror = function () {
            toggleSpinner(false);
            showAlert('Network error occurred', 'error');
        };
    });
}

commentForm.addEventListener('submit',onCommentSubmit);

updateCommentBtn.addEventListener('click',onCommentUpdate);