// MAEVRO frontend prototype. Posts are stored in this browser only.
// Connect this UI to a secure backend/database before public launch.

const starterPosts = [
  { id: 1, name: "Lebo M", handle: "@lebomakes", avatar: "LM", time: "18 min", text: "A little reminder to make room for the things that make you curious. The best ideas usually start with a question.", image: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=1200&q=85", likes: 248, comments: 32, tag: "Photography" },
  { id: 2, name: "Studio North", handle: "@studionorth", avatar: "SN", time: "1 hr", text: "Less noise. More intention. Working on a new visual identity and loving the process.", image: "https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=1200&q=85", likes: 91, comments: 14, tag: "Design" },
  { id: 3, name: "Thato", handle: "@thatocreates", avatar: "T", time: "3 hr", text: "What is one skill you wish you had started learning earlier? I'm collecting ideas.", likes: 67, comments: 19, tag: "Conversation" }
];

let posts = JSON.parse(localStorage.getItem("maevro_posts") || "null") || starterPosts;
let liked = JSON.parse(localStorage.getItem("maevro_liked") || "[]");
let saved = JSON.parse(localStorage.getItem("maevro_saved") || "[]");
let currentPage = "Home";

const postsContainer = document.getElementById("posts");
const composerModal = document.getElementById("composerModal");
const postText = document.getElementById("postText");
const publishButton = document.getElementById("publishPost");

function persist() {
  localStorage.setItem("maevro_posts", JSON.stringify(posts));
  localStorage.setItem("maevro_liked", JSON.stringify(liked));
  localStorage.setItem("maevro_saved", JSON.stringify(saved));
}
function safeText(value) {
  return String(value).replace(/[&<>"']/g, char => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[char]);
}
function renderPosts() {
  const search = document.getElementById("searchInput").value.trim().toLowerCase();
  let list = currentPage === "Saved" ? posts.filter(post => saved.includes(post.id)) : posts;
  if (search) list = list.filter(post => `${post.name} ${post.handle} ${post.text} ${post.tag}`.toLowerCase().includes(search));
  postsContainer.innerHTML = "";
  if (!list.length) {
    postsContainer.innerHTML = `<div class="empty-state">Nothing here just yet.<br><br>Try another search or save a post to build your collection.</div>`;
    return;
  }
  list.forEach(post => {
    const isLiked = liked.includes(post.id);
    const isSaved = saved.includes(post.id);
    const article = document.createElement("article");
    article.className = "post-card";
    article.innerHTML = `
      <div class="post-top"><span class="avatar small">${safeText(post.avatar)}</span><div class="post-author"><b>${safeText(post.name)}</b><span>${safeText(post.handle)} · ${safeText(post.time)}</span></div><button class="post-more" aria-label="More options">•••</button></div>
      <p class="post-text">${safeText(post.text)}</p>
      ${post.image ? `<img class="post-image" src="${safeText(post.image)}" alt="Post image" loading="lazy">` : ""}
      <span class="post-tag">${safeText(post.tag)}</span>
      <div class="post-actions">
        <button data-action="like" data-id="${post.id}" class="${isLiked ? "liked" : ""}">${isLiked ? "♥" : "♡"} ${post.likes + (isLiked ? 1 : 0)}</button>
        <button data-action="comment" data-id="${post.id}">◯ ${post.comments}</button>
        <button data-action="share" data-id="${post.id}">↗ Share</button>
        <button class="save" data-action="save" data-id="${post.id}">${isSaved ? "▣ Saved" : "▧ Save"}</button>
      </div>`;
    postsContainer.appendChild(article);
  });
}
function setPage(page) {
  currentPage = page;
  document.querySelectorAll("[data-page]").forEach(button => button.classList.toggle("active", button.dataset.page === page));
  const heading = document.querySelector(".page-heading h1");
  const eyebrow = document.querySelector(".page-heading .eyebrow");
  const subheading = document.querySelector(".page-heading .subheading");
  const prompt = document.querySelector(".prompt-card");
  const toolbar = document.querySelector(".feed-toolbar");
  if (page === "Home") {
    heading.textContent = "Good to see you."; eyebrow.textContent = "YOUR COMMUNITY";
    subheading.textContent = "A fresh perspective starts here."; prompt.hidden = false; toolbar.hidden = false;
  } else {
    heading.textContent = page; eyebrow.textContent = "YOUR MAEVRO";
    subheading.textContent = page === "Discover" ? "Find people, ideas and things worth exploring." : `Explore your ${page.toLowerCase()} space.`;
    prompt.hidden = true; toolbar.hidden = page === "Messages" || page === "Profile" || page === "Settings";
  }
  if (page === "Messages" || page === "Profile" || page === "Settings" || page === "Mastercommerce AI" || page === "Discover") {
    postsContainer.innerHTML = `<div class="empty-state">${page === "Mastercommerce AI" ? "Mastercommerce AI will live here. Connect a secure server-side AI endpoint to enable conversations." : page === "Messages" ? "Your private messages and group conversations will appear here once messaging is connected." : page === "Profile" ? "Your profile, posts, followers and following will appear here." : page === "Settings" ? "Account, privacy and notification settings will appear here." : "Discovery collections, popular topics and recommended creators will appear here."}</div>`;
  } else renderPosts();
  document.getElementById("sidebar").classList.remove("open");
}
function openComposer() { composerModal.classList.remove("hidden"); postText.focus(); }
function closeComposer() { composerModal.classList.add("hidden"); postText.value = ""; publishButton.disabled = true; }

document.querySelectorAll("[data-page]").forEach(button => button.addEventListener("click", () => setPage(button.dataset.page)));
["openComposer","openComposer2","promptComposer","promptMedia","mobileCreate"].forEach(id => document.getElementById(id)?.addEventListener("click", openComposer));
document.getElementById("closeComposer").addEventListener("click", closeComposer);
composerModal.addEventListener("click", event => { if (event.target === composerModal) closeComposer(); });
document.getElementById("menuToggle").addEventListener("click", () => document.getElementById("sidebar").classList.toggle("open"));
postText.addEventListener("input", () => { publishButton.disabled = !postText.value.trim(); });
publishButton.addEventListener("click", () => {
  const text = postText.value.trim();
  if (!text) return;
  posts.unshift({ id: Date.now(), name: "You", handle: "@yourprofile", avatar: "Y", time: "now", text, likes: 0, comments: 0, tag: "Your post" });
  persist(); setPage("Home"); closeComposer();
});
postsContainer.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = Number(button.dataset.id);
  if (button.dataset.action === "like") liked = liked.includes(id) ? liked.filter(value => value !== id) : [...liked, id];
  if (button.dataset.action === "save") saved = saved.includes(id) ? saved.filter(value => value !== id) : [...saved, id];
  if (button.dataset.action === "comment") alert("Comments will be available when the comments feature is connected.");
  if (button.dataset.action === "share") {
    const post = posts.find(item => item.id === id);
    if (navigator.share && post) navigator.share({ title: "MAEVRO post", text: post.text }).catch(() => {});
    else if (post) navigator.clipboard?.writeText(post.text).then(() => alert("Post text copied."));
  }
  persist(); renderPosts();
});
document.getElementById("searchInput").addEventListener("input", renderPosts);
renderPosts();
