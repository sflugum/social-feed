const url = "https://68f56a366b852b1d6f141162.mockapi.io/posts"; // JSON Server endpoint

// Get and display all posts
function loadPosts() {
    $.get(url, function(posts) {
        $("#feed").empty();
        posts.sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp)); // newest first
        posts.forEach(post => {
            const postCard = $(`
                <div class="card">
                    <div class="card-body">
                        <h5 class="card-title">${post.user}</h5>
                        <h6 class="card-subtitle mb-2 text-muted">${new Date(post.timestamp).toLocaleString()}</h6>
                        <p class="card-text">${post.content}</p>
                        <div class="btn-group">
                            <button class="btn btn-sm btn-warning edit-btn" id="rethinkButton" data-id="${post.id}">rethink</button>
                            <button class="btn btn-sm btn-danger delete-btn" id="scratchButton" data-id="${post.id}">scratch that</button>
                        </div>
                    </div>
                </div>
            `);
            $("#feed").append(postCard);
        });
    });
}

// Create new post
$("#postForm").on('submit', function(e){
    e.preventDefault();
    const newPost = {
        user: $("#userInput").val(),
        content: $("#contentInput").val(),
        timestamp: new Date().toISOString(),
        likes: 0
    };
    $.post(url, newPost, function(){
        $("#userInput").val('');
        $("#contentInput").val('');
        loadPosts();
    });
});

// Open update popup
$(document).on("click", ".edit-btn", function(){
    const id = $(this).data("id");
    $.get(`${url}/${id}`, function(post){
        $("#editPostId").val(post.id);
        $("#editContent").val(post.content);
        const editModal = new bootstrap.Modal(document.getElementById('editModal'));
        editModal.show();
    });
});

// Save updates
$("#saveRethinkBtn").on('click', function(){
    const id = $("#editPostId").val();
    const updatedContent = $("#editContent").val();
    $.ajax({
        url: `${url}/${id}`,
        type: 'PUT',
        contentType: 'application/json',
        data: JSON.stringify({ content: updatedContent }),
        success: function(){
            const editModalBox = document.getElementById('editModal');
            const modal = bootstrap.Modal.getInstance(editModalBox);
            modal.hide();
            loadPosts();
            console.log("Editing post:", id, "with content:", updatedContent);
        },
        error: function(err) {
            console.error("update failed", err);
        }
    });
});

// Delete post
$(document).on("click", ".delete-btn", function(){
    if(confirm("You want to scratch that for real?")){
        const id = $(this).data("id");
        $.ajax({
            url: `${url}/${id}`,
            type: 'DELETE',
            success: function(){
                loadPosts();
            }
        });
    }
});

// Initial load
$(() => {
    loadPosts();
});
