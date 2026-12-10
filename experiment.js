// Q370 final project: can people tell real photos from AI images, and does a 3 s limit matter?
// 2x2 within-subjects: imageType (real / ai) x viewingTime (3 s / unlimited)

// ---------- IMAGE LISTS (edit these if your files have different names) ----------
// The file names are neutral (img_01 ... img_48), so the name does not say if an image is real or AI.
// The code knows the type from which list the file is in.
// The lists are in slot order (slot 01 ... slot 24), so the first 12 of each list are the list 1 set
// and the last 12 are the list 2 set. Which slot each file is, is in stimulus_log.csv.
var realImages = [
  "images/img_37.jpg", "images/img_27.jpg", "images/img_17.jpg", "images/img_02.jpg",
  "images/img_18.jpg", "images/img_31.jpg", "images/img_25.jpg", "images/img_12.jpg",
  "images/img_04.jpg", "images/img_46.jpg", "images/img_34.jpg", "images/img_15.jpg",
  "images/img_09.jpg", "images/img_28.jpg", "images/img_05.jpg", "images/img_36.jpg",
  "images/img_10.jpg", "images/img_19.jpg", "images/img_08.jpg", "images/img_39.jpg",
  "images/img_47.jpg", "images/img_23.jpg", "images/img_24.jpg", "images/img_33.jpg"
];
var aiImages = [
  "images/img_01.jpg", "images/img_35.jpg", "images/img_42.jpg", "images/img_48.jpg",
  "images/img_38.jpg", "images/img_30.jpg", "images/img_06.jpg", "images/img_32.jpg",
  "images/img_43.jpg", "images/img_03.jpg", "images/img_22.jpg", "images/img_29.jpg",
  "images/img_07.jpg", "images/img_13.jpg", "images/img_16.jpg", "images/img_26.jpg",
  "images/img_44.jpg", "images/img_11.jpg", "images/img_45.jpg", "images/img_40.jpg",
  "images/img_14.jpg", "images/img_21.jpg", "images/img_41.jpg", "images/img_20.jpg"
];
// practice images (separate from the test images): p_04 and p_02 are practice slot P1, p_03 and p_01 are P2
var practiceImages = [
  { filename: "images/p_04.jpg", imageType: "real", viewingTime: "3" },
  { filename: "images/p_03.jpg", imageType: "real", viewingTime: "unlimited" },
  { filename: "images/p_02.jpg", imageType: "ai",   viewingTime: "3" },
  { filename: "images/p_01.jpg", imageType: "ai",   viewingTime: "unlimited" }
];
var maskImage = "images/mask.png";

// Google Sheet that collects the results (Apps Script web app)
var SHEET_URL = "https://script.google.com/macros/s/AKfycbwKmm9KGqs7jze1KKc82NH19NcRzgo-cSLjNF-pfsdGCwOK7jHHlfxV-nSPE96ggC09/exec";

// ---------- TIMING ----------
var fixationTime = 500;   // ms
var shortViewTime = 3000; // ms the image is shown in the 3 s trials
var feedbackTime = 1500;  // ms practice feedback stays on screen
var responseKeys = ["f", "j"]; // F = Real (button 0), J = AI (button 1)
var choices = ["Real", "AI"];

// ---------- COUNTERBALANCING ----------
// Order A: block 1 = 3 s, block 2 = unlimited, list 1 (images 1-12 of each type in the 3 s block)
// Order B: block 1 = unlimited, block 2 = 3 s, list 2 (images 13-24 of each type in the 3 s block)
// Use ?order=A or ?order=B in the link to set it, otherwise it is picked at random.
var urlOrder = (new URLSearchParams(window.location.search).get("order") || "").toUpperCase();
var order = (urlOrder === "A" || urlOrder === "B") ? urlOrder : (Math.random() < 0.5 ? "A" : "B");
var list = (order === "A") ? 1 : 2;
var blockTimings = (order === "A") ? ["3", "unlimited"] : ["unlimited", "3"];

// which images go in the 3 s block and which in the unlimited block
var threeSecFiles, unlimitedFiles;
if (list === 1) {
  threeSecFiles  = realImages.slice(0, 12).concat(aiImages.slice(0, 12));
  unlimitedFiles = realImages.slice(12, 24).concat(aiImages.slice(12, 24));
} else {
  threeSecFiles  = realImages.slice(12, 24).concat(aiImages.slice(12, 24));
  unlimitedFiles = realImages.slice(0, 12).concat(aiImages.slice(0, 12));
}

function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
  }
  return a;
}

function imageTypeOf(filename) {
  return realImages.indexOf(filename) !== -1 ? "real" : "ai";
}

// build the 24 trials for one block, in random order
function makeBlockTrials(blockNumber) {
  var timing = blockTimings[blockNumber - 1];
  var files = (timing === "3") ? threeSecFiles : unlimitedFiles;
  var trials = [];
  shuffle(files).forEach(function (f) {
    trials.push(makeFixation());
    trials.push(makeImageTrial(f, imageTypeOf(f), timing, blockNumber, false));
  });
  return trials;
}

var subject = "";

// ---------- TRIAL PIECES ----------
function makeFixation() {
  return {
    type: jsPsychHtmlButtonResponse,
    stimulus: '<div class="fixation">+</div>',
    choices: [],
    trial_duration: fixationTime,
    data: { task: "fixation" }
  };
}

var hideTimer = null; // timer that hides the image after 3 s

function makeImageTrial(filename, imageType, viewingTime, blockNumber, isPractice) {
  return {
    type: jsPsychHtmlButtonResponse,
    stimulus: '<div class="stim-box">' +
                '<img class="stim-img" src="' + filename + '" draggable="false">' +
                '<img class="stim-mask" src="' + maskImage + '" draggable="false">' +
              '</div>',
    choices: choices,
    button_html: '<button class="jspsych-btn choice-btn">%choice%</button>',
    response_ends_trial: true,
    data: {
      task: isPractice ? "practice" : "test",
      imageType: imageType,
      viewingTime: viewingTime,
      block: blockNumber,
      filename: filename
    },
    on_load: function () {
      if (viewingTime === "3") {
        // after 3 s swap the image for the mask, buttons stay
        hideTimer = setTimeout(function () {
          var img = document.querySelector(".stim-img");
          var mask = document.querySelector(".stim-mask");
          if (img) img.style.visibility = "hidden";
          if (mask) mask.style.visibility = "visible";
        }, shortViewTime);
      }
      document.addEventListener("keydown", keyHandler);
    },
    on_finish: function (data) {
      clearTimeout(hideTimer);
      document.removeEventListener("keydown", keyHandler);
      data.response_label = (data.response === 0) ? "real" : (data.response === 1) ? "ai" : "";
      data.correct = (data.response_label === data.imageType) ? 1 : 0;
      data.RT = data.rt;
      data.subject = subject;
      data.order = order;
      data.list = list;
    }
  };
}

// F / J keys click the Real / AI button (laptop users)
function keyHandler(e) {
  if (e.repeat) return;
  var k = e.key.toLowerCase();
  var idx = responseKeys.indexOf(k);
  if (idx === -1) return;
  var btn = document.querySelector("#jspsych-html-button-response-button-" + idx + " button");
  if (btn) btn.click();
}

// practice feedback: correct / incorrect
var practiceFeedback = {
  type: jsPsychHtmlButtonResponse,
  stimulus: function () {
    var last = jsPsych.data.get().last(1).values()[0];
    if (last.correct === 1) {
      return '<p class="feedback good" style="display:flex; align-items:center; justify-content:center; height:55vh; margin:0; line-height:1.3; font-size:32px;">Correct!</p>';
    } else {
      return '<p class="feedback bad" style="display:flex; align-items:center; justify-content:center; height:55vh; margin:0; line-height:1.3; font-size:32px;">Incorrect. That image was ' + (last.imageType === "real" ? "Real" : "AI") + '.</p>';
    }
  },
  choices: [],
  trial_duration: feedbackTime,
  data: { task: "feedback" }
};

function makePracticeTrials() {
  var trials = [];
  shuffle(practiceImages).forEach(function (p) {
    trials.push(makeFixation());
    trials.push(makeImageTrial(p.filename, p.imageType, p.viewingTime, 0, true));
    trials.push(practiceFeedback);
  });
  return trials;
}

// instruction screen with a Continue button
function makeInstructions(html, buttonLabel) {
  return {
    type: jsPsychHtmlButtonResponse,
    stimulus: '<div class="instructions">' + html + '</div>',
    choices: [buttonLabel || "Continue"],
    data: { task: "instructions" }
  };
}

function blockInstructions(blockNumber) {
  var timing = blockTimings[blockNumber - 1];
  var text;
  if (timing === "3") {
    text = "<p>In this part, each image will only be shown for <b>3 seconds</b> and then it will disappear.</p>" +
           "<p>You can still answer after it disappears. The buttons stay on the screen.</p>";
  } else {
    text = "<p>In this part, each image will <b>stay on the screen</b> until you answer.</p>";
  }
  return makeInstructions("<h2>Part " + blockNumber + " of 2</h2>" + text + "<p>24 images.</p>", "Start");
}

// ---------- DATA ----------
// Goldstone's format: subject imageType viewingTime RT correct block, plus extra columns
function makeCSV() {
  var rows = jsPsych.data.get().filter({ task: "test" }).values();
  var lines = ["subject,imageType,viewingTime,RT,correct,block,filename,response,order,list"];
  rows.forEach(function (r) {
    var name = r.filename.split("/").pop();
    lines.push([r.subject, r.imageType, r.viewingTime, r.RT, r.correct, r.block, name, r.response_label, r.order, r.list].join(","));
  });
  return lines.join("\n") + "\n";
}

function csvFileName() {
  var id = subject.replace(/[^A-Za-z0-9_-]/g, "");
  if (id === "") id = "unknown";
  return "q370_" + id + ".csv";
}

// send the 48 test rows (same as the CSV) to the Google Sheet, only once
var sentToSheet = false;
function sendToSheet() {
  if (sentToSheet) return;
  sentToSheet = true;
  var rows = jsPsych.data.get().filter({ task: "test" }).values().map(function (r) {
    return {
      subject: r.subject,
      imageType: r.imageType,
      viewingTime: r.viewingTime,
      RT: r.RT,
      correct: r.correct,
      block: r.block,
      filename: r.filename.split("/").pop(),
      response: r.response_label,
      order: r.order,
      list: r.list
    };
  });
  fetch(SHEET_URL, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify({ rows: rows }) });
}

// score shown at the end, just for curious participants
function scoreText() {
  var rows = jsPsych.data.get().filter({ task: "test" }).values();
  function pct(f) {
    var g = rows.filter(f);
    var c = g.filter(function (r) { return r.correct == 1; }).length;
    return c + " out of " + g.length + " (" + Math.round(100 * c / g.length) + "%)";
  }
  return "<h3>Your results</h3>" +
    "<p>Overall: " + pct(function (r) { return true; }) + "</p>" +
    "<p>Real photos: " + pct(function (r) { return r.imageType === "real"; }) + "</p>" +
    "<p>AI images: " + pct(function (r) { return r.imageType === "ai"; }) + "</p>" +
    "<p>3 seconds: " + pct(function (r) { return r.viewingTime === "3"; }) + "</p>" +
    "<p>Unlimited time: " + pct(function (r) { return r.viewingTime === "unlimited"; }) + "</p>" +
    "<p>Please don't tell other people which images were AI until they have done it.</p>";
}

function downloadCSV() {
  var blob = new Blob([makeCSV()], { type: "text/csv" });
  var link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = csvFileName();
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// ---------- TIMELINE ----------
var jsPsych = initJsPsych();

var consent = {
  type: jsPsychHtmlButtonResponse,
  stimulus: '<div class="instructions">' +
    "<h2>Real vs. AI Images</h2>" +
    "<p>This is a class project for COGS-Q370 at IU. You will look at images and decide if each one is a real photo or AI-generated.</p>" +
    "<p>It takes about 10 minutes. Participation is voluntary and anonymous, and you can quit at any time.</p>" +
    "</div>",
  choices: ["I agree"],
  data: { task: "consent" }
};

var subjectId = {
  type: jsPsychSurveyText,
  preamble: "<p>Enter a participant ID or your initials:</p>",
  questions: [{ prompt: "", name: "subject", required: true, columns: 20 }],
  button_label: "Continue",
  data: { task: "subject_id" },
  on_finish: function (data) {
    subject = data.response.subject.trim().replace(/,/g, ""); // commas would break the CSV
  },
  on_load: function () { // don't continue if the box only had spaces
    document.getElementById("jspsych-survey-text-form").addEventListener("submit", function (e) {
      if (document.getElementById("input-0").value.trim() === "") {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);
  }
};

// part order depends on the counterbalancing order
var partText = (order === "A") ? "In part 1, each image is shown for 3 seconds. In part 2, each image stays until you answer." : "In part 1, each image stays until you answer. In part 2, each image is shown for 3 seconds.";

var instructions = makeInstructions(
  "<h2>Instructions</h2>" +
  "<p>You will see images one at a time. Some are <b>real photos</b> and some are <b>AI-generated</b>.</p>" +
  "<p>For each image, tap <b>Real</b> or <b>AI</b>.</p>" +
  "<p>There are 2 parts. " + partText + "</p>" +
  "<p>Take your time and look closely at the details in each image so you can decide as accurately as possible.</p>" +
  "<p>First you will do 4 practice trials, and you will get feedback on those.</p>"
);

var preload = {
  type: jsPsychPreload,
  images: realImages.concat(aiImages).concat(practiceImages.map(function (p) { return p.filename; })).concat([maskImage]),
  message: "<p>Loading images...</p>"
};

var practiceStart = makeInstructions("<h2>Practice</h2><p>4 practice trials. You will see if you were right or wrong after each one.</p>", "Start practice");

var breakScreen = makeInstructions("<h2>Break</h2><p>You finished part 1. Take a short break.</p><p>Press Continue when you are ready for part 2.</p>");

var endScreen = {
  type: jsPsychHtmlButtonResponse,
  stimulus: function () {
    return '<div class="instructions">' +
      "<h2>Thank you!</h2>" +
      "<p>You are done. Thanks for participating.</p>" +
      "<p>Your results were sent automatically, so you can close this page.</p>" +
      scoreText() +
      '<p>The download is optional: <button class="jspsych-btn" id="download-btn" onclick="downloadCSV()">Download data</button></p>' +
      "<p>Or copy the data below:</p>" +
      '<textarea id="csv-box" readonly rows="12">' + makeCSV() + "</textarea>" +
      "</div>";
  },
  choices: [],
  data: { task: "end" },
  on_load: sendToSheet
};

var timeline = [];
timeline.push(consent);
timeline.push(subjectId);
timeline.push(instructions);
timeline.push(preload);
timeline.push(practiceStart);
timeline = timeline.concat(makePracticeTrials());
timeline.push(blockInstructions(1));
timeline = timeline.concat(makeBlockTrials(1));
timeline.push(breakScreen);
timeline.push(blockInstructions(2));
timeline = timeline.concat(makeBlockTrials(2));
timeline.push(endScreen);

jsPsych.run(timeline);
