const face = document.querySelector("#face");
const eyes = document.querySelectorAll(".eye span");
const mouth = document.querySelector("#mouth");
const faceCaption = document.querySelector("#faceCaption");
const subtext = document.querySelector("#subtext");
const tinyNote = document.querySelector("#tinyNote");
const yesButton = document.querySelector("#yesButton");
const noButton = document.querySelector("#noButton");
const actions = document.querySelector("#actions");
const pageShell = document.querySelector("#pageShell");
const timeLabel = document.querySelector("#timeLabel");
const loveForm = document.querySelector("#loveForm");
const loveCount = document.querySelector("#loveCount");
const formMessage = document.querySelector("#formMessage");
const restButton = document.querySelector("#restButton");
const reactionMark = document.querySelector("#reactionMark");

function updateTimeMode() {
  const isNight = new Date().getHours() >= 20 || new Date().getHours() < 7;
  pageShell.classList.toggle("night-mode", isNight);
  timeLabel.textContent = isNight ? "A sleepy question" : "A tiny question";
  restButton.hidden = !pageShell.classList.contains("sleeping");
  if (!face.classList.contains("celebrate") && !face.classList.contains("tease")) {
    faceCaption.textContent = isNight ? "I am sleepy but still watching..." : "I am watching you...";
  }
}

updateTimeMode();
setInterval(updateTimeMode, 60 * 1000);

function moveEyes(clientX, clientY) {
  eyes.forEach((pupil) => {
    const eye = pupil.parentElement.getBoundingClientRect();
    const angle = Math.atan2(
      clientY - (eye.top + eye.height / 2),
      clientX - (eye.left + eye.width / 2),
    );
    const distance = Math.min(
      6,
      Math.hypot(
        clientX - eye.left - eye.width / 2,
        clientY - eye.top - eye.height / 2,
      ) / 28,
    );
    pupil.style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px)`;
  });
}

document.addEventListener("pointermove", (event) =>
  moveEyes(event.clientX, event.clientY),
);

yesButton.addEventListener("click", () => {
  face.classList.remove("tease", "tease-one", "tease-two", "tease-three", "tease-four", "tease-five");
  face.classList.add("celebrate");
  faceCaption.textContent = "I knew it! My heart is doing flips!";
  subtext.textContent = "Correct answer. You are officially wonderful.";
  tinyNote.textContent = "That was the easiest question ever.";
  yesButton.innerHTML = 'I LOVE YOU TOO! <span aria-hidden="true">💞</span>';
  reactionMark.textContent = "💃";
  noButton.hidden = true;
  loveForm.hidden = false;
  loveCount.focus();
});

loveForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const count = Number(loveCount.value);
  if (!Number.isInteger(count) || count < 1) return;
  formMessage.textContent = "Sending your love...";
  try {
    const response = await fetch("/api/loves", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ count }),
    });
    if (!response.ok) throw new Error("Could not save love count");
    formMessage.textContent = `${count.toLocaleString()} loves delivered! 💖`;
    loveCount.disabled = true;
    loveForm.querySelector("button").disabled = true;
    face.classList.add("celebrate");
    faceCaption.textContent = "WOOHOO! Love received!";
    reactionMark.textContent = "🎉";
    subtext.textContent = "The emoji is doing a tiny happy dance!";
    tinyNote.textContent = "Celebrating your love...";
    setTimeout(() => {
      face.classList.remove("celebrate");
      pageShell.classList.add("sleeping");
      restButton.hidden = false;
      faceCaption.textContent = "That was lovely... now I am sleepy.";
      subtext.textContent = "The emoji is ready for a little rest.";
      tinyNote.textContent = "Sweet dreams, lovebirds.";
    }, 2800);
  } catch (error) {
    formMessage.textContent = "The love envelope got lost. Is the server running?";
  }
});

restButton.addEventListener("click", () => {
  pageShell.classList.add("sleeping");
  faceCaption.textContent = "Shhh... tiny dreams incoming.";
  subtext.textContent = "Come back tomorrow for another very important question.";
  actions.hidden = true;
  loveForm.hidden = true;
  restButton.textContent = "Good night 💜";
});

let noClicks = 0;
const noReactions = [
  ["Hmm... try again?", "That button seems confused.", "No", "😳"],
  ["Are you sure?", "The face is now judging us both.", "Still no?", "🤨"],
  ["You cannot escape love!", "The button is getting nervous.", "Really?", "🏃"],
  ["Okay... maybe?", "That was a very suspicious no.", "Maybe?", "🥺"],
  ["My lawyer says you love me.", "The button has relocated for legal reasons.", "Nope", "⚖️"],
  ["Plot twist: I am adorable.", "You cannot press away the feelings.", "Fine...", "😏"],
];

noButton.addEventListener("click", () => {
  noClicks += 1;
  const reaction = noReactions[Math.min(noClicks - 1, noReactions.length - 1)];
  face.classList.remove("celebrate");
  face.classList.add("tease");
  faceCaption.textContent = reaction[0];
  subtext.textContent = reaction[1];
  noButton.innerHTML = `${reaction[2]} <span aria-hidden="true">😳</span>`;
  reactionMark.textContent = reaction[3];
  face.classList.remove("tease-one", "tease-two", "tease-three", "tease-four", "tease-five");
  face.classList.add(`tease-${["one", "two", "three", "four", "five"][Math.min(noClicks, 5) - 1]}`);
  noButton.classList.remove("move-one", "move-two", "move-three");
  noButton.classList.add(`move-${["one", "two", "three"][noClicks % 3]}`);

  if (noClicks === 1) noButton.classList.add("shrinking");
  if (noClicks === 2) noButton.classList.add("tiny");
  if (noClicks % 3 === 0) {
    noButton.hidden = true;
    tinyNote.textContent = "The No button has gone into hiding. Suspicious.";
    setTimeout(() => {
      noButton.hidden = false;
      noButton.classList.remove("shrinking", "tiny");
      noButton.innerHTML = `${noReactions[Math.min(noClicks, noReactions.length - 1)][2]} <span aria-hidden="true">🥺</span>`;
      tinyNote.textContent = "It came back with a new opinion.";
    }, 900);
  }
});

actions.addEventListener("pointermove", (event) =>
  moveEyes(event.clientX, event.clientY),
);
