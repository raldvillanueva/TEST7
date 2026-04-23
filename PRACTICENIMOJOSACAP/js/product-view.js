let qty = 1;

//LOADING PRODUCT
function loadProduct(){
  const data = JSON.parse(localStorage.getItem("selectedProduct"));

  document.getElementById("product-name").innerText = data.name;
  document.getElementById("product-price").innerText = "₱" + data.price;
  document.getElementById("product-img").src = data.img;

  updateCart();
}

function changeQty(num){
  qty += num;
  if(qty < 1) qty = 1;
  document.getElementById("qty").innerText = qty;
}

// FUNCTION OF THE ADD CART
function addToCart(){
  let cart = JSON.parse(localStorage.getItem("cart")) || [];

  const data = JSON.parse(localStorage.getItem("selectedProduct"));

  let existing = cart.find(i => i.name === data.name);

  if(existing){
    existing.qty += qty;
  } else {
    cart.push({
      name: data.name,
      price: data.price,
      img: data.img,
      qty: qty
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));

  updateCart();

  // 🔥 THIS WAS MISSING
  showToast("Added to cart 🎉");
}

//UPDATING THE CART
function updateCart(){
  let cart = JSON.parse(localStorage.getItem("cart")) || [];
  document.getElementById("cart").innerText = cart.reduce((s, i) => s + (i.qty || 1), 0);
}

//GO BACK 
function goBack(){
  window.history.back();
}

//GO TO CART
function goToCart(){
  localStorage.setItem("prevPage", "product");
  window.location.href = "../pages/cart.html";
}

//REHEATING GUIDE AND DELIVERY 
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".acc-header").forEach(header => {
    header.addEventListener("click", () => {
      const item = header.parentElement;
      item.classList.toggle("active"); 
    });
  });
});

//ADD TO CART MESSAGE 
function showToast(text){
  const toast = document.getElementById("toast");
  toast.innerText = text;
  toast.classList.add("show");

  setTimeout(()=>{
    toast.classList.remove("show");
  }, 2000);
}
document.addEventListener("DOMContentLoaded", loadProduct);

// ── REVIEWS ──────────────────────────────────────────────

let selectedStars = 0;

function reviewKey() {
  const data = JSON.parse(localStorage.getItem("selectedProduct"));
  return "reviews_" + (data ? data.name : "product");
}

function getReviews() {
  return JSON.parse(localStorage.getItem(reviewKey())) || [];
}

function saveReviews(reviews) {
  localStorage.setItem(reviewKey(), JSON.stringify(reviews));
}

function renderReviews() {
  const reviews = getReviews();
  const list = document.getElementById("review-list");
  const avgEl = document.getElementById("avg-score");
  const avgStarsEl = document.getElementById("avg-stars");
  const countEl = document.getElementById("review-count");

  if (reviews.length === 0) {
    list.innerHTML = '<p class="no-reviews">Be the first to leave a review!</p>';
    avgEl.textContent = "—";
    avgStarsEl.textContent = "";
    countEl.textContent = "No reviews yet";
    return;
  }

  const avg = reviews.reduce((s, r) => s + r.stars, 0) / reviews.length;
  avgEl.textContent = avg.toFixed(1);
  avgStarsEl.textContent = starsHTML(Math.round(avg), true);
  countEl.textContent = reviews.length + (reviews.length === 1 ? " review" : " reviews");

  list.innerHTML = reviews.slice().reverse().map(r => `
    <div class="review-card">
      <div class="review-card-top">
        <div>
          <div class="reviewer-name">${escapeHTML(r.name)}</div>
          <div class="review-date">${r.date}</div>
        </div>
        <div class="review-stars">${starsHTML(r.stars, true)}</div>
      </div>
      <div class="review-body">${escapeHTML(r.text)}</div>
    </div>
  `).join("");
}

function starsHTML(count, filled) {
  return "★".repeat(count) + (filled ? "☆".repeat(5 - count) : "");
}

function escapeHTML(str) {
  return str.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
}

function submitReview() {
  const name = document.getElementById("reviewer-name").value.trim();
  const text = document.getElementById("review-text").value.trim();

  if (!name) { showToast("Please enter your name"); return; }
  if (!selectedStars) { showToast("Please select a star rating"); return; }
  if (!text) { showToast("Please write a review"); return; }

  const reviews = getReviews();
  reviews.push({
    name,
    stars: selectedStars,
    text,
    date: new Date().toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" })
  });
  saveReviews(reviews);

  document.getElementById("reviewer-name").value = "";
  document.getElementById("review-text").value = "";
  setStars(0);
  renderReviews();
  showToast("Review posted! Thank you 🍪");
}

function setStars(n) {
  selectedStars = n;
  document.querySelectorAll("#star-picker span").forEach(s => {
    s.classList.toggle("active", parseInt(s.dataset.v) <= n);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("#star-picker span").forEach(s => {
    s.addEventListener("mouseenter", () => {
      document.querySelectorAll("#star-picker span").forEach(x =>
        x.classList.toggle("active", parseInt(x.dataset.v) <= parseInt(s.dataset.v))
      );
    });
    s.addEventListener("mouseleave", () => setStars(selectedStars));
    s.addEventListener("click", () => setStars(parseInt(s.dataset.v)));
  });
  renderReviews();
});