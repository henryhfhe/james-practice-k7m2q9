/* Module 2 question bank. Steps are the order to touch. Picture order on screen is fixed. */
var JAMES_M2_QUESTIONS = (function () {
  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function names(keys) {
    return keys.map(function (key) { return String(key).replace(/-/g, " "); });
  }

  function item(level, n, stepKeys, optionKeys) {
    var words = names(stepKeys);
    var prompt;
    var yes;
    if (words.length === 1) {
      prompt = "Touch the " + words[0] + ".";
      yes = words[0];
    } else if (words.length === 2) {
      prompt = "Touch the " + words[0] + ", then the " + words[1] + ".";
      yes = words[0] + ", then " + words[1];
    } else {
      prompt = "Touch the " + words[0] + ", then the " + words[1] + ", then the " + words[2] + ".";
      yes = words[0] + ", then " + words[1] + ", then " + words[2];
    }
    return {
      id: "m2-l" + level + "-" + pad(n),
      moduleId: "directions",
      order: level * 100 + n,
      level: level,
      kind: "instruction",
      prompt: prompt,
      speak: prompt,
      answerSpeak: prompt,
      yes: yes,
      holdInstruction: level === 1,
      steps: stepKeys.slice(),
      options: optionKeys.map(function (key) {
        return { id: key, image: key };
      })
    };
  }

  return [
    item(1, 1, ["dog"], ["car", "dog", "apple"]),
    item(1, 2, ["apple"], ["apple", "shoe", "bus"]),
    item(1, 3, ["car"], ["book", "fish", "car"]),
    item(1, 4, ["cup"], ["cup", "tree", "hat"]),
    item(1, 5, ["book"], ["duck", "book", "flower"]),
    item(1, 6, ["shoe"], ["bird", "cake", "shoe"]),
    item(1, 7, ["ball"], ["ball", "horse", "bread"]),
    item(1, 8, ["cat"], ["bicycle", "spoon", "cat"]),
    item(1, 9, ["hat"], ["hat", "cow", "banana"]),
    item(1, 10, ["chair"], ["fish", "chair", "cookie"]),
    item(1, 11, ["bird"], ["orange", "bus", "bird"]),
    item(1, 12, ["flower"], ["flower", "clock", "egg"]),

    item(2, 1, ["banana"], ["car", "banana", "shoe"]),
    item(2, 2, ["bus"], ["bus", "apple", "cat"]),
    item(2, 3, ["tree"], ["cup", "book", "tree"]),
    item(2, 4, ["fish"], ["fish", "hat", "cake"]),
    item(2, 5, ["clock"], ["dog", "clock", "bread"]),
    item(2, 6, ["horse"], ["ball", "flower", "horse"]),
    item(2, 7, ["spoon"], ["spoon", "bird", "house"]),
    item(2, 8, ["cake"], ["bicycle", "cake", "duck"]),
    item(2, 9, ["cow"], ["grapes", "chair", "cow"]),
    item(2, 10, ["rabbit"], ["rabbit", "plate", "car"]),
    item(2, 11, ["orange"], ["shoe", "orange", "tree"]),
    item(2, 12, ["bread"], ["bus", "cat", "bread"]),

    item(3, 1, ["dog", "car"], ["apple", "dog", "book", "car"]),
    item(3, 2, ["cat", "ball"], ["cat", "cup", "ball", "tree"]),
    item(3, 3, ["apple", "shoe"], ["bus", "apple", "hat", "shoe"]),
    item(3, 4, ["cup", "book"], ["book", "fish", "cup", "flower"]),
    item(3, 5, ["bird", "chair"], ["chair", "car", "bread", "bird"]),
    item(3, 6, ["horse", "hat"], ["cake", "horse", "spoon", "hat"]),
    item(3, 7, ["banana", "clock"], ["clock", "shoe", "banana", "dog"]),
    item(3, 8, ["bus", "flower"], ["flower", "bus", "egg", "cat"]),
    item(3, 9, ["fish", "bicycle"], ["apple", "bicycle", "fish", "chair"]),
    item(3, 10, ["duck", "plate"], ["plate", "ball", "duck", "tree"]),
    item(3, 11, ["cow", "spoon"], ["spoon", "orange", "book", "cow"]),
    item(3, 12, ["rabbit", "bread"], ["bus", "rabbit", "cup", "bread"]),
    item(3, 13, ["waving", "cooking"], ["clapping", "waving", "cooking", "writing"]),
    item(3, 14, ["brushing", "washing"], ["brushing", "eating", "drinking", "washing"]),
    item(3, 15, ["kicking", "climbing"], ["running", "kicking", "jumping", "climbing"]),
    item(3, 16, ["open-door", "closed-door"], ["open-book", "open-door", "closed-book", "closed-door"]),
    item(3, 17, ["white-cat", "black-dog"], ["black-cat", "white-cat", "white-dog", "black-dog"]),
    item(3, 18, ["hugging", "clapping"], ["waving", "hugging", "sitting", "clapping"]),

    item(4, 1, ["red-ball", "blue-cup"], ["blue-ball", "red-ball", "red-cup", "blue-cup"]),
    item(4, 2, ["blue-car", "red-car"], ["red-car", "blue-cup", "blue-car", "red-bus"]),
    item(4, 3, ["red-hat", "blue-shoe"], ["blue-hat", "red-shoe", "red-hat", "blue-shoe"]),
    item(4, 4, ["green-apple", "red-apple"], ["red-apple", "green-ball", "green-apple", "red-ball"]),
    item(4, 5, ["big-dog", "small-dog"], ["small-ball", "big-dog", "big-ball", "small-dog"]),
    item(4, 6, ["big-ball", "small-cup"], ["small-cup", "small-ball", "big-cup", "big-ball"]),
    item(4, 7, ["yellow-ball", "red-ball"], ["red-cup", "yellow-ball", "blue-ball", "red-ball"]),
    item(4, 8, ["red-shoe", "blue-hat"], ["blue-shoe", "red-hat", "red-shoe", "blue-hat"]),
    item(4, 9, ["blue-cup", "yellow-ball"], ["yellow-ball", "red-cup", "blue-ball", "blue-cup"]),
    item(4, 10, ["small-dog", "big-ball"], ["big-dog", "small-ball", "small-dog", "big-ball"]),
    item(4, 11, ["red-bus", "blue-car"], ["blue-car", "red-car", "red-bus", "blue-cup"]),
    item(4, 12, ["green-ball", "red-hat"], ["red-hat", "green-ball", "blue-hat", "red-ball"]),
    item(4, 13, ["hot-cup", "cold-cup"], ["cold-cup", "red-cup", "hot-cup", "blue-cup"]),
    item(4, 14, ["open-door", "open-book"], ["closed-door", "open-door", "closed-book", "open-book"]),
    item(4, 15, ["blue-cup", "red-hat"], ["red-cup", "blue-cup", "blue-hat", "red-hat"]),
    item(4, 16, ["white-cat", "white-dog"], ["black-cat", "white-cat", "black-dog", "white-dog"]),
    item(4, 17, ["big-cup", "small-ball"], ["small-cup", "big-cup", "big-ball", "small-ball"]),
    item(4, 18, ["closed-book", "closed-door"], ["open-book", "closed-book", "open-door", "closed-door"]),

    item(5, 1, ["dog", "cat", "bird"], ["cat", "car", "dog", "bird"]),
    item(5, 2, ["apple", "banana", "orange"], ["shoe", "apple", "orange", "banana"]),
    item(5, 3, ["cup", "plate", "spoon"], ["plate", "ball", "spoon", "cup"]),
    item(5, 4, ["car", "bus", "bicycle"], ["bicycle", "cake", "car", "bus"]),
    item(5, 5, ["hat", "shirt", "shoe"], ["shirt", "fish", "shoe", "hat"]),
    item(5, 6, ["book", "pencil", "chair"], ["duck", "book", "chair", "pencil"]),
    item(5, 7, ["cow", "horse", "sheep"], ["horse", "clock", "sheep", "cow"]),
    item(5, 8, ["bread", "cookie", "cake"], ["cake", "tree", "bread", "cookie"]),
    item(5, 9, ["flower", "tree", "house"], ["house", "frog", "flower", "tree"]),
    item(5, 10, ["fish", "duck", "frog"], ["hat", "frog", "fish", "duck"]),
    item(5, 11, ["red-ball", "blue-ball", "yellow-ball"], ["yellow-ball", "green-ball", "red-ball", "blue-ball"]),
    item(5, 12, ["egg", "milk", "bread"], ["bread", "car", "egg", "milk"]),
    item(5, 13, ["waving", "cooking", "writing"], ["cooking", "clapping", "waving", "writing"]),
    item(5, 14, ["open-door", "closed-door", "open-book"], ["closed-book", "open-door", "closed-door", "open-book"]),
    item(5, 15, ["hot-cup", "cold-cup", "open-door"], ["closed-door", "hot-cup", "cold-cup", "open-door"]),
    item(5, 16, ["white-cat", "black-cat", "white-dog"], ["black-dog", "white-cat", "black-cat", "white-dog"]),
    item(5, 17, ["kicking", "running", "jumping"], ["climbing", "kicking", "running", "jumping"]),
    item(5, 18, ["brushing", "washing", "drinking"], ["eating", "brushing", "washing", "drinking"])
  ];
})();
