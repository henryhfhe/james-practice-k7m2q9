/* Password-protected parent page. James does not see this during practice. */
(function () {
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function dayKey(date) {
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  function lastDays(count) {
    var days = [];
    var today = new Date();
    for (var i = count - 1; i >= 0; i--) {
      days.push(new Date(today.getFullYear(), today.getMonth(), today.getDate() - i));
    }
    return days;
  }

  function shortDay(date) {
    return ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][date.getDay()] + " " + (date.getMonth() + 1) + "/" + date.getDate();
  }

  function stillJpeg(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var maxEdge = 1000;
        var scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
        var canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        var ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(function (blob) {
          URL.revokeObjectURL(url);
          if (!blob) reject(new Error("photo"));
          else resolve(blob);
        }, "image/jpeg", 0.86);
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error("photo"));
      };
      img.src = url;
    });
  }

  function cleanName(file) {
    var base = file.name.replace(/\.[^.]+$/, "").replace(/[_]+/g, " ").trim();
    if (!base) base = "family photo";
    return base.slice(0, 40);
  }

  function fieldLabel(text, node) {
    var label = el("label", "field");
    label.appendChild(el("span", "field-name", text));
    label.appendChild(node);
    return label;
  }

  function showLogin(message) {
    var app = document.getElementById("app");
    app.innerHTML = "";
    var screen = el("main", "screen narrow");
    screen.appendChild(el("h1", "parent-title", "Parent"));
    var form = document.createElement("form");
    form.className = "stack";
    var input = document.createElement("input");
    input.type = "password";
    input.autocomplete = "off";
    input.autocapitalize = "off";
    input.spellcheck = false;
    input.className = "text-input";
    input.setAttribute("aria-label", "Parent password");
    form.appendChild(fieldLabel("Password", input));
    if (message) form.appendChild(el("p", "form-note", message));
    var row = el("div", "row");
    var back = el("button", "secondary-btn", "Back");
    back.type = "button";
    var go = el("button", "primary-btn", "Continue");
    go.type = "submit";
    row.appendChild(back);
    row.appendChild(go);
    form.appendChild(row);
    back.addEventListener("click", function () { JamesApp.showStart(); });
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      JamesDB.getSettings().then(function (settings) {
        if ((input.value || "").trim() === settings.password) openPanel();
        else showLogin("That password is not right.");
      });
    });
    screen.appendChild(form);
    app.appendChild(screen);
    input.focus();
  }

  function openPanel() {
    Promise.all([
      JamesDB.getSettings(),
      JamesDB.getTrials(),
      JamesDB.getFlags(),
      JamesDB.getQuestions(),
      JamesDB.getRewards(),
      JamesImages.load(),
      JamesDB.listProfiles()
    ]).then(function (parts) {
      var moduleStates = {};
      var modules = JamesRegistry.all();
      return Promise.all(modules.map(function (mod) {
        return JamesDB.getModuleState(mod.id).then(function (state) {
          moduleStates[mod.id] = state;
        });
      })).then(function () {
        draw({
          settings: parts[0],
          trials: parts[1],
          flags: parts[2],
          custom: parts[3],
          rewards: parts[4],
          modules: modules,
          moduleStates: moduleStates,
          profiles: parts[6],
          note: ""
        });
      });
    });
  }

  function rerender(note) {
    var y = window.scrollY;
    openPanel();
    window.setTimeout(function () { window.scrollTo(0, y); }, 30);
    if (note) window.__parentNote = note;
  }

  function draw(data) {
    var app = document.getElementById("app");
    app.innerHTML = "";
    var page = el("main", "parent");
    var head = el("div", "parent-head");
    var back = el("button", "secondary-btn", "Back");
    back.type = "button";
    back.addEventListener("click", function () { JamesApp.showStart(); });
    head.appendChild(back);
    var titles = el("div", null);
    titles.appendChild(el("h1", "parent-title", "Parent"));
    titles.appendChild(el("p", "sub", "James does not see this page."));
    head.appendChild(titles);
    page.appendChild(head);
    if (window.__parentNote) {
      page.appendChild(el("p", "form-note", window.__parentNote));
      window.__parentNote = "";
    }

    page.appendChild(progressSection(data));
    page.appendChild(filesSection(data));
    page.appendChild(levelSection(data));
    page.appendChild(chartSection(data));
    page.appendChild(dailySection(data));
    page.appendChild(hardItemsSection(data));
    page.appendChild(soundSection(data));
    page.appendChild(lengthSection(data));
    page.appendChild(photoSection(data));
    page.appendChild(rewardSection(data));
    page.appendChild(questionSection(data));
    page.appendChild(exportSection(data));
    page.appendChild(passwordSection(data));
    app.appendChild(page);
  }

  function card(title) {
    var section = el("section", "card");
    section.appendChild(el("h2", null, title));
    return section;
  }

  function progressSection(data) {
    var section = card("Progresses");
    section.appendChild(el("p", "form-note", "Each progress keeps its own levels, photos, questions, and practice records. The next practice uses the one marked in use."));
    (data.profiles || []).forEach(function (profile) {
      var row = el("div", "question-line");
      var name = document.createElement("input");
      name.type = "text";
      name.className = "text-input";
      name.value = profile.name;
      name.setAttribute("aria-label", "Progress name");
      name.addEventListener("change", function () {
        JamesDB.renameProfile(profile.id, name.value).then(function () {
          window.__parentNote = "Name saved.";
          openPanel();
        }).catch(function () {
          window.__parentNote = "Type a name.";
          openPanel();
        });
      });
      row.appendChild(name);
      if (profile.active) {
        row.appendChild(el("span", "form-note", "In use"));
      } else {
        var use = el("button", "text-btn", "Use");
        use.type = "button";
        use.addEventListener("click", function () {
          JamesDB.switchProfile(profile.id).then(function () {
            return JamesImages.load();
          }).then(function () {
            window.__parentNote = "The next practice uses " + profile.name + ".";
            openPanel();
          });
        });
        row.appendChild(use);
      }
      var remove = el("button", "text-btn", "Delete");
      remove.type = "button";
      if ((data.profiles || []).length < 2) remove.disabled = true;
      remove.addEventListener("click", function () {
        if (remove.textContent === "Delete") {
          remove.textContent = "Delete now";
          return;
        }
        JamesDB.deleteProfile(profile.id).then(function () {
          return JamesImages.load();
        }).then(function () {
          window.__parentNote = "Progress deleted.";
          openPanel();
        }).catch(function () {
          window.__parentNote = "Keep at least one progress.";
          openPanel();
        });
      });
      row.appendChild(remove);
      section.appendChild(row);
    });
    var form = document.createElement("form");
    form.className = "row";
    var input = document.createElement("input");
    input.type = "text";
    input.className = "text-input";
    input.placeholder = "Name";
    input.setAttribute("aria-label", "New progress name");
    var add = el("button", "primary-btn", "Add progress");
    add.type = "submit";
    form.appendChild(input);
    form.appendChild(add);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      JamesDB.createProfile(input.value).then(function () {
        return JamesImages.load();
      }).then(function () {
        window.__parentNote = "Progress added. The next practice uses it.";
        openPanel();
      }).catch(function () {
        window.__parentNote = "Type a name for the new progress.";
        openPanel();
      });
    });
    section.appendChild(form);
    return section;
  }

  function fileStamp() {
    var date = new Date();
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate());
  }

  function safeFileName(name) {
    var clean = String(name || "progress").trim().replace(/[\\/:*?"<>|]+/g, "-").replace(/\s+/g, " ");
    if (!clean) clean = "progress";
    return clean.slice(0, 40);
  }

  function deliverFile(blob, filename) {
    var file = new File([blob], filename, { type: "application/json" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({ files: [file], title: filename }).then(function () {
        return "share";
      }).catch(function (err) {
        if (err && err.name === "AbortError") return "cancelled";
        anchorDownload(blob, filename);
        return "download";
      });
    }
    anchorDownload(blob, filename);
    return Promise.resolve("download");
  }

  function anchorDownload(blob, filename) {
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function progressListFrom(payload) {
    if (payload && payload.format === "james-learning-progress") return [payload];
    if (payload && payload.format === "james-learning-all" && payload.progresses) return payload.progresses;
    return null;
  }

  function finishLoad() {
    JamesImages.load().then(function () {
      if (!window.__parentNote) window.__parentNote = "Progress file loaded.";
      openPanel();
    });
  }

  function askConflicts(conflicts, index) {
    var box = document.getElementById("load-choices");
    if (!box) return;
    box.innerHTML = "";
    if (index >= conflicts.length) {
      finishLoad();
      return;
    }
    var file = conflicts[index];
    box.appendChild(el("p", "form-note", file.name + " is already on this device."));
    var row = el("div", "row");
    var replace = el("button", "primary-btn", "Replace");
    replace.type = "button";
    var both = el("button", "secondary-btn", "Keep both");
    both.type = "button";
    replace.addEventListener("click", function () {
      JamesDB.replaceWithBackup(file).then(function (result) {
        window.__parentNote = "Replaced " + file.name + ". The old one was kept as " + result.backupName + ".";
        askConflicts(conflicts, index + 1);
      });
    });
    both.addEventListener("click", function () {
      JamesDB.importCopy(file, false).then(function (result) {
        window.__parentNote = "Kept both. The file was added as " + result.name + ".";
        askConflicts(conflicts, index + 1);
      });
    });
    row.appendChild(replace);
    row.appendChild(both);
    box.appendChild(row);
  }

  function loadPayload(payload) {
    var list = progressListFrom(payload);
    if (!list) {
      window.__parentNote = "That file is not a progress file.";
      openPanel();
      return;
    }
    JamesDB.listProfiles().then(function (profiles) {
      var ids = {};
      profiles.forEach(function (profile) { ids[profile.id] = true; });
      var fresh = [];
      var conflicts = [];
      list.forEach(function (item) {
        if (item && item.id && ids[item.id]) conflicts.push(item);
        else fresh.push(item);
      });
      var jobs = fresh.map(function (item) { return JamesDB.importNew(item, false); });
      return Promise.all(jobs).then(function () {
        if (!conflicts.length) {
          if (list.length === 1 && fresh.length === 1) return JamesDB.switchProfile(fresh[0].id);
          return null;
        }
        return null;
      }).then(function () {
        if (!conflicts.length) {
          finishLoad();
          return;
        }
        askConflicts(conflicts, 0);
      });
    }).catch(function () {
      window.__parentNote = "That file is not a progress file.";
      openPanel();
    });
  }

  function filesSection(data) {
    var section = card("Save and load");
    section.id = "progress-files";
    section.appendChild(el("p", "form-note", "Save a file, then put it in Google Drive yourself. On another device, download that file and load it here. There is no Google sign-in."));
    var select = document.createElement("select");
    select.className = "text-input";
    select.id = "save-progress";
    (data.profiles || []).forEach(function (profile) {
      var option = el("option", null, profile.name + (profile.active ? " (in use)" : ""));
      option.value = profile.id;
      if (profile.active) option.selected = true;
      select.appendChild(option);
    });
    section.appendChild(fieldLabel("Which progress", select));
    var row = el("div", "row");
    var one = el("button", "primary-btn", "Save progress to a file");
    one.type = "button";
    one.addEventListener("click", function () {
      JamesDB.exportById(select.value).then(function (payload) {
        if (!payload) return;
        var blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
        return deliverFile(blob, safeFileName(payload.name) + "-" + fileStamp() + ".json");
      });
    });
    var all = el("button", "secondary-btn", "Save all progress files");
    all.type = "button";
    all.addEventListener("click", function () {
      JamesDB.exportAll().then(function (payload) {
        var blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
        return deliverFile(blob, "james-learning-all-" + fileStamp() + ".json");
      });
    });
    row.appendChild(one);
    row.appendChild(all);
    section.appendChild(row);
    var upload = document.createElement("input");
    upload.type = "file";
    upload.id = "load-progress";
    upload.accept = ".json,application/json";
    upload.addEventListener("change", function () {
      var file = upload.files && upload.files[0];
      upload.value = "";
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          loadPayload(JSON.parse(String(reader.result || "")));
        } catch (err) {
          window.__parentNote = "That file is not a progress file.";
          openPanel();
        }
      };
      reader.readAsText(file);
    });
    section.appendChild(fieldLabel("Load progress from a file", upload));
    var choices = el("div", "stack");
    choices.id = "load-choices";
    section.appendChild(choices);
    return section;
  }

  function levelSection(data) {
    var section = card("Levels");
    data.modules.forEach(function (mod) {
      var state = data.moduleStates[mod.id];
      var block = el("div", "level-block");
      block.appendChild(el("h3", null, "Module " + mod.number + " — " + mod.title));
      var select = document.createElement("select");
      select.className = "text-input";
      for (var level = 1; level <= 5; level++) {
        var option = el("option", null, "Level " + level);
        option.value = String(level);
        if (level === state.level) option.selected = true;
        select.appendChild(option);
      }
      var lock = document.createElement("input");
      lock.type = "checkbox";
      lock.checked = !!state.locked;
      var lockLabel = el("label", "check-line");
      lockLabel.appendChild(lock);
      lockLabel.appendChild(document.createTextNode(" Keep this level. Do not change it automatically."));
      block.appendChild(fieldLabel("Level", select));
      block.appendChild(lockLabel);
      var help = el("p", "form-note", mod.levelHelp[state.level] || "");
      block.appendChild(help);
      function save() {
        var nextLevel = Number(select.value);
        help.textContent = mod.levelHelp[nextLevel] || "";
        JamesDB.saveModuleState({
          id: mod.id,
          level: nextLevel,
          locked: lock.checked,
          levelChosen: true,
          cursorByLevel: state.cursorByLevel || {},
          prompts: state.prompts || {}
        });
      }
      select.addEventListener("change", save);
      lock.addEventListener("change", save);
      section.appendChild(block);
    });
    return section;
  }

  function chartSection(data) {
    var section = card("Last 7 days");
    section.appendChild(el("p", "form-note", "Independent means he answered with no prompt. Days with no practice are left blank."));
    var days = lastDays(7);
    data.modules.forEach(function (mod) {
      section.appendChild(el("h3", null, mod.title));
      var values = days.map(function (day) {
        var key = dayKey(day);
        var rows = data.trials.filter(function (trial) {
          return trial.moduleId === mod.id && String(trial.timestamp).slice(0, 10) === key;
        });
        if (!rows.length) return null;
        var ok = rows.filter(function (trial) { return trial.independent; }).length;
        return ok / rows.length;
      });
      section.appendChild(barChart(days, values));
      var summary = values.map(function (value, index) {
        var label = shortDay(days[index]);
        if (value == null) return label + " —";
        return label + " " + Math.round(value * 100) + "%";
      }).join("   ");
      section.appendChild(el("p", "chart-summary", summary));
    });
    return section;
  }

  function barChart(days, values) {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 700 220");
    svg.setAttribute("class", "chart");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Independent accuracy for 7 days");
    var width = 80;
    for (var i = 0; i < days.length; i++) {
      var x = 30 + i * 95;
      var track = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      track.setAttribute("x", x);
      track.setAttribute("y", 20);
      track.setAttribute("width", width);
      track.setAttribute("height", 140);
      track.setAttribute("rx", 8);
      track.setAttribute("fill", "#f3f1ec");
      track.setAttribute("stroke", "#e3e0d8");
      svg.appendChild(track);
      if (values[i] != null) {
        var h = Math.max(4, Math.round(values[i] * 140));
        var bar = document.createElementNS("http://www.w3.org/2000/svg", "rect");
        bar.setAttribute("x", x);
        bar.setAttribute("y", 20 + (140 - h));
        bar.setAttribute("width", width);
        bar.setAttribute("height", h);
        bar.setAttribute("rx", 8);
        bar.setAttribute("fill", "#7aa08c");
        svg.appendChild(bar);
        var pct = document.createElementNS("http://www.w3.org/2000/svg", "text");
        pct.setAttribute("x", x + width / 2);
        pct.setAttribute("y", 14);
        pct.setAttribute("text-anchor", "middle");
        pct.setAttribute("fill", "#1c1c1c");
        pct.setAttribute("font-size", "14");
        pct.textContent = Math.round(values[i] * 100) + "%";
        svg.appendChild(pct);
      }
      var label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("x", x + width / 2);
      label.setAttribute("y", 190);
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("fill", "#5c5c5c");
      label.setAttribute("font-size", "14");
      label.textContent = shortDay(days[i]);
      svg.appendChild(label);
    }
    return svg;
  }

  function dailySection(data) {
    var section = card("Each day");
    var table = el("table", "plain");
    var head = document.createElement("tr");
    ["Day", "Questions", "Minutes"].forEach(function (name) {
      head.appendChild(el("th", null, name));
    });
    table.appendChild(head);
    var any = false;
    lastDays(14).slice().reverse().forEach(function (day) {
      var key = dayKey(day);
      var rows = data.trials.filter(function (trial) {
        return String(trial.timestamp).slice(0, 10) === key;
      });
      if (!rows.length) return;
      any = true;
      var minutes = rows.reduce(function (sum, trial) {
        return sum + (Number(trial.durationSec) || 0);
      }, 0) / 60;
      var tr = document.createElement("tr");
      tr.appendChild(el("td", null, key));
      tr.appendChild(el("td", null, String(rows.length)));
      tr.appendChild(el("td", null, (Math.round(minutes * 10) / 10).toFixed(1)));
      table.appendChild(tr);
    });
    if (!any) section.appendChild(el("p", "form-note", "No practice yet."));
    else section.appendChild(table);
    return section;
  }

  function hardItemsSection(data) {
    var section = card("Items that often need a prompt");
    var groups = {};
    data.trials.forEach(function (trial) {
      var id = trial.questionId;
      if (!groups[id]) {
        groups[id] = {
          id: id,
          prompt: trial.prompt,
          answer: trial.correctAnswer,
          n: 0,
          helped: 0
        };
      }
      groups[id].n += 1;
      groups[id].prompt = trial.prompt;
      groups[id].answer = trial.correctAnswer;
      if (!trial.independent) groups[id].helped += 1;
    });
    var rows = Object.keys(groups).map(function (id) { return groups[id]; }).filter(function (row) {
      return row.n >= 2 && row.helped / row.n >= 0.5;
    });
    rows.sort(function (a, b) { return (b.helped / b.n) - (a.helped / a.n); });
    if (!rows.length) {
      section.appendChild(el("p", "form-note", "None yet."));
      return section;
    }
    rows.slice(0, 20).forEach(function (row) {
      var line = el("p", "item-line");
      line.textContent = row.prompt + "  —  needed a prompt " + row.helped + " of " + row.n + " times";
      section.appendChild(line);
    });
    return section;
  }

  function soundSection(data) {
    var section = card("Sound");
    section.appendChild(el("p", "form-note", "Both are off at the start. There is no music and no cheering."));
    var cue = document.createElement("input");
    cue.type = "checkbox";
    cue.checked = data.settings.cue;
    var cueLabel = el("label", "check-line");
    cueLabel.appendChild(cue);
    cueLabel.appendChild(document.createTextNode(" Gentle cue after a correct answer"));
    var tts = document.createElement("input");
    tts.type = "checkbox";
    tts.checked = data.settings.tts;
    var ttsLabel = el("label", "check-line");
    ttsLabel.appendChild(tts);
    ttsLabel.appendChild(document.createTextNode(" Read the question aloud, slowly"));
    var rate = document.createElement("input");
    rate.type = "range";
    rate.min = "0.5";
    rate.max = "1";
    rate.step = "0.1";
    rate.value = String(data.settings.ttsRate);
    var rateLabel = fieldLabel("Reading speed (slower is left)", rate);
    var play = el("button", "secondary-btn", "Play the cue");
    play.type = "button";
    play.addEventListener("click", function () {
      JamesAudio.unlock();
      JamesAudio.cue();
    });
    var sample = el("button", "secondary-btn", "Hear a sample");
    sample.type = "button";
    sample.addEventListener("click", function () {
      JamesAudio.speak("Touch the dog.", Number(rate.value));
    });
    function save() {
      JamesDB.saveSettings({
        cue: cue.checked,
        tts: tts.checked,
        ttsRate: Number(rate.value)
      });
    }
    cue.addEventListener("change", save);
    tts.addEventListener("change", save);
    rate.addEventListener("change", save);
    section.appendChild(cueLabel);
    section.appendChild(ttsLabel);
    section.appendChild(rateLabel);
    var row = el("div", "row");
    row.appendChild(play);
    row.appendChild(sample);
    section.appendChild(row);
    return section;
  }

  function lengthSection(data) {
    var section = card("How many questions");
    var select = document.createElement("select");
    select.className = "text-input";
    [5, 10, 15, 20].forEach(function (count) {
      var option = el("option", null, String(count));
      option.value = String(count);
      if (count === data.settings.sessionLength) option.selected = true;
      select.appendChild(option);
    });
    select.addEventListener("change", function () {
      JamesDB.saveSettings({ sessionLength: Number(select.value) });
    });
    section.appendChild(fieldLabel("Questions each time", select));
    section.appendChild(el("p", "form-note", "The usual length is 10. The next practice uses this number. It does not start a new round by itself."));
    return section;
  }

  function photoSection() {
    var section = card("Photos");
    section.appendChild(el("p", "form-note", "Upload a family photo, or replace a built-in photo. Replacing a photo changes it in every question that uses it."));
    var upload = document.createElement("input");
    upload.type = "file";
    upload.accept = "image/*";
    upload.multiple = true;
    upload.addEventListener("change", function () {
      var files = Array.prototype.slice.call(upload.files || []);
      Promise.all(files.map(function (file) {
        return stillJpeg(file).then(function (blob) {
          var key = "family-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
          var record = { key: key, blob: blob, name: cleanName(file), kind: "upload" };
          return JamesDB.putImage(record).then(function () { JamesImages.remember(record); });
        });
      })).then(function () {
        window.__parentNote = "Photo added.";
        openPanel();
      }).catch(function () {
        window.__parentNote = "That photo could not be used. Try a JPG or PNG.";
        openPanel();
      });
    });
    section.appendChild(fieldLabel("Add a photo", upload));
    var grid = el("div", "photo-grid");
    JamesImages.list().forEach(function (item) {
      grid.appendChild(photoCell(item));
    });
    section.appendChild(grid);
    return section;
  }

  function photoCell(item) {
    var cell = el("div", "photo-cell");
    var img = document.createElement("img");
    img.src = item.src;
    img.alt = "";
    cell.appendChild(img);
    cell.appendChild(el("p", "photo-name", item.name));
    var replace = document.createElement("input");
    replace.type = "file";
    replace.accept = "image/*";
    replace.addEventListener("change", function () {
      var file = replace.files && replace.files[0];
      if (!file) return;
      stillJpeg(file).then(function (blob) {
        var record = {
          key: item.key,
          blob: blob,
          name: item.builtin ? item.name : cleanName(file),
          kind: item.builtin ? "override" : "upload"
        };
        return JamesDB.putImage(record).then(function () { JamesImages.remember(record); });
      }).then(function () {
        window.__parentNote = "Photo updated.";
        openPanel();
      }).catch(function () {
        window.__parentNote = "That photo could not be used. Try a JPG or PNG.";
        openPanel();
      });
    });
    cell.appendChild(replace);
    if (item.builtin && item.replaced) {
      var restore = el("button", "text-btn", "Use the original");
      restore.type = "button";
      restore.addEventListener("click", function () {
        JamesDB.deleteImage(item.key).then(function () {
          JamesImages.forget(item.key);
          window.__parentNote = "Original photo restored.";
          openPanel();
        });
      });
      cell.appendChild(restore);
    }
    if (!item.builtin) {
      var remove = el("button", "text-btn", "Remove");
      remove.type = "button";
      remove.addEventListener("click", function () {
        JamesDB.getQuestions().then(function (questions) {
          var used = questions.some(function (question) { return questionUses(question, item.key); });
          if (used) {
            window.__parentNote = "This photo is used in a question. Remove that question first.";
            openPanel();
            return;
          }
          return JamesDB.deleteImage(item.key).then(function () {
            JamesImages.forget(item.key);
            window.__parentNote = "Photo removed.";
            openPanel();
          });
        });
      });
      cell.appendChild(remove);
    }
    return cell;
  }

  function questionUses(question, key) {
    if (question.image === key) return true;
    if (question.correct === key) return true;
    var options = question.options || [];
    for (var i = 0; i < options.length; i++) {
      if (options[i].image === key || options[i].id === key) return true;
    }
    var steps = question.steps || [];
    return steps.indexOf(key) !== -1;
  }

  function rewardSection(data) {
    var section = card("Reward pictures");
    section.appendChild(el("p", "form-note", "All done shows one reward picture. Until you add your own, it shows a dog, a flower, and a cake, in that order."));
    var upload = document.createElement("input");
    upload.type = "file";
    upload.accept = "image/*";
    upload.addEventListener("change", function () {
      var file = upload.files && upload.files[0];
      if (!file) return;
      stillJpeg(file).then(function (blob) {
        return JamesDB.addReward({ blob: blob, name: cleanName(file) });
      }).then(function () {
        window.__parentNote = "Reward picture added. It will be used at the end of practice.";
        openPanel();
      }).catch(function () {
        window.__parentNote = "That photo could not be used. Try a JPG or PNG.";
        openPanel();
      });
    });
    section.appendChild(fieldLabel("Add a reward picture", upload));
    if (!data.rewards.length) {
      section.appendChild(el("p", "form-note", "No family reward pictures yet."));
    }
    data.rewards.forEach(function (reward) {
      var row = el("div", "reward-row");
      var img = document.createElement("img");
      img.src = URL.createObjectURL(reward.blob);
      img.alt = "";
      row.appendChild(img);
      row.appendChild(el("span", null, reward.name || "Reward"));
      var remove = el("button", "text-btn", "Remove");
      remove.type = "button";
      remove.addEventListener("click", function () {
        JamesDB.deleteReward(reward.id).then(function () {
          window.__parentNote = "Reward picture removed.";
          openPanel();
        });
      });
      row.appendChild(remove);
      section.appendChild(row);
    });
    return section;
  }

  function allQuestions(data) {
    var flags = {};
    data.flags.forEach(function (flag) { flags[flag.id] = flag; });
    var list = [];
    data.modules.forEach(function (mod) {
      mod.questions.forEach(function (question) {
        list.push({
          question: question,
          module: mod,
          custom: false,
          hidden: !!(flags[question.id] && flags[question.id].hidden)
        });
      });
    });
    data.custom.forEach(function (question) {
      var mod = null;
      data.modules.forEach(function (item) {
        if (item.id === question.moduleId) mod = item;
      });
      if (!mod) return;
      list.push({ question: question, module: mod, custom: true, hidden: false });
    });
    return list;
  }

  function questionSection(data) {
    var section = card("Questions");
    section.appendChild(addForm(data));
    var grouped = {};
    allQuestions(data).forEach(function (row) {
      var key = row.module.id + "-" + row.question.level;
      if (!grouped[key]) grouped[key] = { module: row.module, level: row.question.level, rows: [] };
      grouped[key].rows.push(row);
    });
    Object.keys(grouped).sort().forEach(function (key) {
      var group = grouped[key];
      var details = document.createElement("details");
      var summary = document.createElement("summary");
      summary.textContent = group.module.title + " — level " + group.level + " (" + group.rows.length + ")";
      details.appendChild(summary);
      group.rows.forEach(function (row) {
        var line = el("div", "question-line" + (row.hidden ? " is-removed" : ""));
        var text = el("span", null, row.question.prompt + (row.question.yes && row.question.kind === "picture-to-word" ? " (" + row.question.yes + ")" : ""));
        line.appendChild(text);
        if (row.custom) {
          var del = el("button", "text-btn", "Delete");
          del.type = "button";
          del.addEventListener("click", function () {
            JamesDB.deleteQuestion(row.question.id).then(function () {
              window.__parentNote = "Question deleted.";
              openPanel();
            });
          });
          line.appendChild(del);
        } else if (row.hidden) {
          var restore = el("button", "text-btn", "Put back");
          restore.type = "button";
          restore.addEventListener("click", function () {
            JamesDB.setFlag({ id: row.question.id, hidden: false }).then(function () {
              window.__parentNote = "Question put back.";
              openPanel();
            });
          });
          line.appendChild(restore);
        } else {
          var hide = el("button", "text-btn", "Remove");
          hide.type = "button";
          hide.addEventListener("click", function () {
            if (hide.textContent === "Remove") {
              hide.textContent = "Remove now";
              return;
            }
            JamesDB.setFlag({ id: row.question.id, hidden: true }).then(function () {
              window.__parentNote = "Question removed from practice.";
              openPanel();
            });
          });
          line.appendChild(hide);
        }
        details.appendChild(line);
      });
      section.appendChild(details);
    });
    return section;
  }

  function addForm(data) {
    var form = document.createElement("form");
    form.className = "stack add-form";
    form.appendChild(el("h3", null, "Add a question"));
    var moduleSelect = document.createElement("select");
    moduleSelect.className = "text-input";
    data.modules.forEach(function (mod) {
      var option = el("option", null, "Module " + mod.number + " — " + mod.title);
      option.value = mod.id;
      moduleSelect.appendChild(option);
    });
    var levelSelect = document.createElement("select");
    levelSelect.className = "text-input";
    for (var level = 1; level <= 5; level++) {
      var option = el("option", null, "Level " + level);
      option.value = String(level);
      levelSelect.appendChild(option);
    }
    var promptInput = document.createElement("input");
    promptInput.type = "text";
    promptInput.className = "text-input";
    var yesInput = document.createElement("input");
    yesInput.type = "text";
    yesInput.className = "text-input";
    var wordsInput = document.createElement("input");
    wordsInput.type = "text";
    wordsInput.className = "text-input";
    wordsInput.placeholder = "car, book";
    var note = el("p", "form-note", "");
    var slots = el("div", "stack");

    function selectedModule() {
      var found = data.modules[0];
      data.modules.forEach(function (mod) {
        if (mod.id === moduleSelect.value) found = mod;
      });
      return found;
    }

    function makeSelect() {
      var select = document.createElement("select");
      select.className = "text-input";
      var empty = el("option", null, "Choose");
      empty.value = "";
      select.appendChild(empty);
      JamesImages.list().forEach(function (item) {
        var option = el("option", null, item.name);
        option.value = item.key;
        select.appendChild(option);
      });
      return select;
    }

    function rebuild() {
      slots.innerHTML = "";
      var mod = selectedModule();
      var level = Number(levelSelect.value);
      note.textContent = mod.levelHelp[level] || "";
      if (mod.id === "words" && level === 5) {
        slots.appendChild(fieldLabel("Picture", makeSelect()));
        slots.appendChild(fieldLabel("Correct word", promptInput));
        slots.appendChild(fieldLabel("Other words, separated by commas", wordsInput));
        yesInput.value = "";
      } else if (mod.id === "words") {
        var others = level === 1 ? 1 : 2;
        slots.appendChild(fieldLabel("Word or phrase", promptInput));
        slots.appendChild(fieldLabel("Correct picture", makeSelect()));
        for (var i = 0; i < others; i++) slots.appendChild(fieldLabel("Other picture", makeSelect()));
      } else {
        var steps = level <= 2 ? 1 : (level === 5 ? 3 : 2);
        for (var s = 0; s < steps; s++) slots.appendChild(fieldLabel("Step " + (s + 1), makeSelect()));
        slots.appendChild(fieldLabel("Other picture", makeSelect()));
        if (level >= 3) slots.appendChild(fieldLabel("Another picture", makeSelect()));
        slots.appendChild(fieldLabel("Words on the screen", promptInput));
        slots.appendChild(fieldLabel("Short correct phrase", yesInput));
      }
    }

    function fillInstruction() {
      if (selectedModule().id !== "directions") return;
      var selects = slots.querySelectorAll("select");
      var stepCount = Number(levelSelect.value) <= 2 ? 1 : (Number(levelSelect.value) === 5 ? 3 : 2);
      var keys = [];
      for (var i = 0; i < stepCount; i++) {
        if (selects[i] && selects[i].value) keys.push(selects[i].value);
      }
      if (keys.length !== stepCount) return;
      var words = keys.map(function (key) { return JamesImages.name(key); });
      if (!promptInput.dataset.touched) {
        if (words.length === 1) promptInput.value = "Touch the " + words[0] + ".";
        else if (words.length === 2) promptInput.value = "Touch the " + words[0] + ", then the " + words[1] + ".";
        else promptInput.value = "Touch the " + words[0] + ", then the " + words[1] + ", then the " + words[2] + ".";
      }
      if (!yesInput.dataset.touched) {
        if (words.length === 1) yesInput.value = words[0];
        else if (words.length === 2) yesInput.value = words[0] + ", then " + words[1];
        else yesInput.value = words[0] + ", then " + words[1] + ", then " + words[2];
      }
    }

    moduleSelect.addEventListener("change", function () {
      promptInput.dataset.touched = "";
      yesInput.dataset.touched = "";
      rebuild();
    });
    levelSelect.addEventListener("change", function () {
      promptInput.dataset.touched = "";
      yesInput.dataset.touched = "";
      rebuild();
    });
    promptInput.addEventListener("input", function () { promptInput.dataset.touched = "yes"; });
    yesInput.addEventListener("input", function () { yesInput.dataset.touched = "yes"; });
    slots.addEventListener("change", fillInstruction);

    var save = el("button", "primary-btn", "Add question");
    save.type = "submit";
    form.appendChild(fieldLabel("Module", moduleSelect));
    form.appendChild(fieldLabel("Level", levelSelect));
    form.appendChild(note);
    form.appendChild(slots);
    form.appendChild(save);
    rebuild();

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var mod = selectedModule();
      var level = Number(levelSelect.value);
      var selects = Array.prototype.slice.call(slots.querySelectorAll("select"));
      var question = null;
      if (mod.id === "words" && level === 5) {
        var image = selects[0] ? selects[0].value : "";
        var word = promptInput.value.trim().toLowerCase();
        var others = wordsInput.value.split(",").map(function (part) { return part.trim().toLowerCase(); }).filter(Boolean);
        if (!image || !word || others.length < 1) {
          note.textContent = "Choose a picture, the correct word, and at least one other word.";
          return;
        }
        var labels = [word].concat(others);
        if (!uniqueList(labels)) {
          note.textContent = "Use each word only once.";
          return;
        }
        question = {
          kind: "picture-to-word",
          prompt: "What is this?",
          speak: "What is this?",
          answerSpeak: word,
          yes: word,
          image: image,
          correct: word,
          options: labels.map(function (label) { return { id: label, label: label }; })
        };
      } else if (mod.id === "words") {
        var prompt = promptInput.value.trim().toLowerCase();
        var keys = selects.map(function (select) { return select.value; }).filter(Boolean);
        if (!prompt || keys.length < (level === 1 ? 2 : 3)) {
          note.textContent = "Write the word and choose every picture.";
          return;
        }
        if (!uniqueList(keys)) {
          note.textContent = "Choose a different picture in each spot.";
          return;
        }
        question = {
          kind: "word-to-picture",
          prompt: prompt,
          speak: prompt,
          answerSpeak: prompt,
          yes: prompt,
          correct: keys[0],
          options: keys.map(function (key) { return { id: key, image: key }; })
        };
      } else {
        var stepCount = level <= 2 ? 1 : (level === 5 ? 3 : 2);
        var stepKeys = selects.slice(0, stepCount).map(function (select) { return select.value; });
        var extra = selects.slice(stepCount).map(function (select) { return select.value; });
        if (stepKeys.some(function (key) { return !key; }) || extra.some(function (key) { return !key; })) {
          note.textContent = "Choose a picture for every step and every other picture.";
          return;
        }
        var promptText = promptInput.value.trim();
        var yesText = yesInput.value.trim();
        if (!promptText || !yesText) {
          note.textContent = "Write the words he will see, and a short phrase for the correct answer.";
          return;
        }
        var optionKeys = stepKeys.concat(extra);
        if (!uniqueList(optionKeys)) {
          note.textContent = "Use each picture only once.";
          return;
        }
        question = {
          kind: "instruction",
          prompt: promptText,
          speak: promptText,
          answerSpeak: promptText,
          yes: yesText,
          holdInstruction: level === 1,
          steps: stepKeys,
          options: optionKeys.map(function (key) { return { id: key, image: key }; })
        };
      }
      question.id = "custom-" + mod.id + "-" + Date.now();
      question.moduleId = mod.id;
      question.level = level;
      question.order = Date.now();
      JamesDB.addQuestion(question).then(function () {
        window.__parentNote = "Question added.";
        openPanel();
      });
    });
    return form;
  }

  function uniqueList(list) {
    var seen = {};
    for (var i = 0; i < list.length; i++) {
      if (seen[list[i]]) return false;
      seen[list[i]] = true;
    }
    return true;
  }

  function csvCell(value) {
    var text = value == null ? "" : String(value);
    if (/^[=+\-@]/.test(text)) text = "'" + text;
    if (/[",\n]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
    return text;
  }

  function exportSection(data) {
    var section = card("Save a copy");
    section.appendChild(el("p", "form-note", "One file for a doctor or therapist. It stays on this computer until you choose where to save it."));
    var button = el("button", "primary-btn", "Download practice record (CSV)");
    button.type = "button";
    button.addEventListener("click", function () {
      var header = [
        "datetime", "module", "level", "prompt", "correct_answer",
        "highest_prompt_level", "independent", "reaction_time_seconds",
        "timeout_3s_count", "timeout_10s_count"
      ];
      var lines = [header.join(",")];
      data.trials.forEach(function (trial) {
        lines.push([
          trial.timestamp,
          trial.moduleLabel,
          trial.level,
          trial.prompt,
          trial.correctAnswer,
          trial.highestPrompt,
          trial.independent ? "yes" : "no",
          trial.reactionSec,
          trial.timeout3s,
          trial.timeout10s
        ].map(csvCell).join(","));
      });
      var blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      var today = dayKey(new Date());
      link.href = url;
      link.download = "james-learning-" + today + ".csv";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    });
    section.appendChild(button);
    section.appendChild(el("p", "form-note", data.trials.length + " answers saved on this computer."));
    return section;
  }

  function passwordSection(data) {
    var section = card("Change the password");
    var current = document.createElement("input");
    current.type = "password";
    current.autocomplete = "off";
    current.className = "text-input";
    var next = document.createElement("input");
    next.type = "password";
    next.autocomplete = "new-password";
    next.className = "text-input";
    var again = document.createElement("input");
    again.type = "password";
    again.autocomplete = "new-password";
    again.className = "text-input";
    var note = el("p", "form-note", "");
    var button = el("button", "primary-btn", "Save password");
    button.type = "button";
    button.addEventListener("click", function () {
      if (current.value.trim() !== data.settings.password) {
        note.textContent = "The current password is not right.";
        return;
      }
      if (next.value.trim().length < 4) {
        note.textContent = "Use at least 4 characters.";
        return;
      }
      if (next.value.trim() !== again.value.trim()) {
        note.textContent = "The new passwords do not match.";
        return;
      }
      JamesDB.saveSettings({ password: next.value.trim() }).then(function () {
        window.__parentNote = "Password saved.";
        openPanel();
      });
    });
    section.appendChild(fieldLabel("Current password", current));
    section.appendChild(fieldLabel("New password", next));
    section.appendChild(fieldLabel("New password again", again));
    section.appendChild(note);
    section.appendChild(button);
    return section;
  }

  window.JamesParent = {
    showLogin: function () { showLogin(""); }
  };
})();
