const vendor = new URLSearchParams(location.search).get("from");
if (vendor && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(vendor)) {
  const back = document.querySelector(".back");
  back.href = "../" + vendor + "/";
  back.textContent = "Back to the preview";
}
