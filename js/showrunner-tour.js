const tour = document.querySelector(".showrunner-tour");
const playTour = document.querySelector(".tour-play");

tour.controls = false;
playTour.hidden = false;

playTour.addEventListener("click", () => {
  playTour.hidden = true;
  tour.controls = true;
  tour.focus({ preventScroll: true });
  tour.play().catch(() => {
    if (tour.error) window.location.href = tour.src;
  });
});

tour.addEventListener("ended", () => {
  tour.controls = false;
  playTour.hidden = false;
  tour.load();
});
