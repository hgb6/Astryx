const ADMIN_USERNAME = "Hgb6"; 
const ADMIN_PASSWORD = "473223hb";

if (!localStorage.getItem("users")) {

    localStorage.setItem(
        "users",
        JSON.stringify([
            {
                username: ADMIN_USERNAME,
                password: ADMIN_PASSWORD,
                role: "admin",
                channelName: "",
                channelPic: ""
            }
        ])
    );
}

let currentUser =
JSON.parse(
    localStorage.getItem("currentUser")
);

function getUsers() {
    return JSON.parse(
        localStorage.getItem("users") || "[]"
    );
}

function saveUsers(users) {
    localStorage.setItem(
        "users",
        JSON.stringify(users)
    );
}

function getVideos() {
    return JSON.parse(
        localStorage.getItem("videos") || "[]"
    );
}

function saveVideos(videos) {
    localStorage.setItem(
        "videos",
        JSON.stringify(videos)
    );
}

function signup() {

    const username =
    document.getElementById(
        "signupUser"
    ).value.trim();

    const password =
    document.getElementById(
        "signupPass"
    ).value;

    if (!username || !password) {
        alert("Fill all fields");
        return;
    }

    const users = getUsers();

    if (
        users.find(
            u => u.username === username
        )
    ) {
        alert("Username already exists");
        return;
    }

    users.push({
        username,
        password,
        role: "user",
        channelName: "",
        channelPic: ""
    });

    saveUsers(users);

    alert("Account created successfully.");
}

function login() {

    const username =
    document.getElementById(
        "loginUser"
    ).value;

    const password =
    document.getElementById(
        "loginPass"
    ).value;

    const user =
    getUsers().find(
        u =>
        u.username === username &&
        u.password === password
    );

    if (!user) {
        alert("Incorrect username or password.");
        return;
    }

    currentUser = user;

    localStorage.setItem(
        "currentUser",
        JSON.stringify(user)
    );

    updateUI();
}

function logout() {

    currentUser = null;

    localStorage.removeItem(
        "currentUser"
    );

    updateUI();
}

function saveChannel() {

    if (!currentUser) return;

    const users = getUsers();

    const user = users.find(
        u =>
        u.username === currentUser.username
    );

    user.channelName =
    document.getElementById(
        "channelName"
    ).value.trim();

    user.channelPic =
    document.getElementById(
        "channelPic"
    ).value.trim();

    saveUsers(users);

    currentUser = user;

    localStorage.setItem(
        "currentUser",
        JSON.stringify(user)
    );

    updateUI();

    alert("Channel saved.");
}

function uploadVideo() {

    if (!currentUser) {
        alert("You must sign in first.");
        return;
    }

    if (
        !currentUser.channelName ||
        currentUser.channelName.trim() === ""
    ) {
        alert(
            "You must create a channel before uploading videos."
        );
        return;
    }

    const title =
    document.getElementById(
        "videoTitle"
    ).value;

    const file =
    document.getElementById(
        "videoFile"
    ).files[0];

    if (!file) {
        alert("Choose a video.");
        return;
    }

    const reader =
    new FileReader();

    reader.onload = function() {

        const videos =
        getVideos();

        videos.push({
            id: Date.now(),
            title:
                title || "Untitled Video",
            src: reader.result,
            owner:
                currentUser.username,
            channelName:
                currentUser.channelName,
            channelPic:
                currentUser.channelPic || ""
        });

        saveVideos(videos);

        document.getElementById(
            "videoTitle"
        ).value = "";

        document.getElementById(
            "videoFile"
        ).value = "";

        renderVideos();

        alert(
            "Video uploaded successfully."
        );
    };

    reader.readAsDataURL(file);
}

function deleteVideo(id) {

    if (
        !currentUser ||
        currentUser.role !== "admin"
    ) {
        return;
    }

    const videos =
    getVideos().filter(
        v => v.id !== id
    );

    saveVideos(videos);

    renderVideos();
}

function setTheme(theme) {

    if (
        !currentUser ||
        currentUser.role !== "admin"
    ) {
        return;
    }

    document.body.className =
    theme;
}

function renderVideos() {

    const box =
    document.getElementById(
        "videos"
    );

    box.innerHTML = "";

    const videos =
    getVideos();

    videos.forEach(video => {

        const div =
        document.createElement("div");

        div.className =
        "video-card";

        div.innerHTML = `
            <h3>${video.title}</h3>

            <div class="channel">
                ${
                    video.channelPic
                    ?
                    `<img src="${video.channelPic}" alt="Channel">`
                    :
                    ""
                }

                <strong>
                    ${video.channelName}
                </strong>
            </div>

            <video controls
            src="${video.src}">
            </video>

            ${
                currentUser &&
                currentUser.role === "admin"
                ?
                `
                <br><br>
                <button
                onclick="deleteVideo(${video.id})">
                    Delete Video
                </button>
                `
                :
                ""
            }
        `;

        box.appendChild(div);
    });
}

function updateUI() {

    document.getElementById(
        "userLabel"
    ).innerText =
    currentUser
    ? currentUser.username
    : "Guest";

    document.getElementById(
        "authBox"
    ).classList.toggle(
        "hidden",
        !!currentUser
    );

    document.getElementById(
        "channelBox"
    ).classList.toggle(
        "hidden",
        !currentUser
    );

    const hasChannel =
        currentUser &&
        currentUser.channelName &&
        currentUser.channelName.trim() !== "";

    document.getElementById(
        "uploadBox"
    ).classList.toggle(
        "hidden",
        !hasChannel
    );

    document.getElementById(
        "adminPanel"
    ).classList.toggle(
        "hidden",
        !(
            currentUser &&
            currentUser.role === "admin"
        )
    );

    renderVideos();
}

updateUI();
