/* Module 1 question bank. Option order is fixed and the right picture is not always first. */
var JAMES_M1_QUESTIONS = (function () {
  function pad(n) {
    return (n < 10 ? "0" : "") + n;
  }

  function pic(level, n, prompt, correct, optionKeys) {
    return {
      id: "m1-l" + level + "-" + pad(n),
      moduleId: "words",
      order: level * 100 + n,
      level: level,
      kind: "word-to-picture",
      prompt: prompt,
      speak: prompt,
      answerSpeak: prompt,
      yes: prompt,
      correct: correct,
      options: optionKeys.map(function (key) {
        return { id: key, image: key };
      })
    };
  }

  function named(n, imageKey, correctWord, words) {
    return {
      id: "m1-l5-" + pad(n),
      moduleId: "words",
      order: 500 + n,
      level: 5,
      kind: "picture-to-word",
      prompt: "What is this?",
      speak: "What is this?",
      answerSpeak: correctWord,
      yes: correctWord,
      image: imageKey,
      correct: correctWord,
      options: words.map(function (word) {
        return { id: word, label: word };
      })
    };
  }

  return [
    pic(1, 1, "dog", "dog", ["car", "dog"]),
    pic(1, 2, "apple", "apple", ["apple", "shoe"]),
    pic(1, 3, "cat", "cat", ["bus", "cat"]),
    pic(1, 4, "book", "book", ["book", "banana"]),
    pic(1, 5, "cup", "cup", ["tree", "cup"]),
    pic(1, 6, "ball", "ball", ["ball", "house"]),
    pic(1, 7, "hat", "hat", ["fish", "hat"]),
    pic(1, 8, "flower", "flower", ["flower", "clock"]),
    pic(1, 9, "bird", "bird", ["bread", "bird"]),
    pic(1, 10, "chair", "chair", ["chair", "duck"]),
    pic(1, 11, "spoon", "spoon", ["horse", "spoon"]),
    pic(1, 12, "bicycle", "bicycle", ["bicycle", "cake"]),

    pic(2, 1, "dog", "dog", ["cat", "dog", "horse"]),
    pic(2, 2, "cat", "cat", ["cat", "rabbit", "dog"]),
    pic(2, 3, "horse", "horse", ["cow", "sheep", "horse"]),
    pic(2, 4, "bird", "bird", ["bird", "duck", "frog"]),
    pic(2, 5, "fish", "fish", ["bird", "fish", "duck"]),
    pic(2, 6, "apple", "apple", ["banana", "orange", "apple"]),
    pic(2, 7, "banana", "banana", ["banana", "grapes", "orange"]),
    pic(2, 8, "bread", "bread", ["cake", "bread", "cookie"]),
    pic(2, 9, "car", "car", ["bus", "bicycle", "car"]),
    pic(2, 10, "cup", "cup", ["cup", "spoon", "plate"]),
    pic(2, 11, "shoe", "shoe", ["hat", "shoe", "shirt"]),
    pic(2, 12, "rabbit", "rabbit", ["cat", "sheep", "rabbit"]),

    pic(3, 1, "running", "running", ["sitting", "running", "sleeping"]),
    pic(3, 2, "eating", "eating", ["eating", "drinking", "reading"]),
    pic(3, 3, "sleeping", "sleeping", ["running", "jumping", "sleeping"]),
    pic(3, 4, "jumping", "jumping", ["walking", "jumping", "sitting"]),
    pic(3, 5, "drinking", "drinking", ["eating", "washing", "drinking"]),
    pic(3, 6, "reading", "reading", ["reading", "swimming", "walking"]),
    pic(3, 7, "red", "red-ball", ["blue-ball", "red-ball", "green-ball"]),
    pic(3, 8, "blue", "blue-cup", ["blue-cup", "red-cup", "yellow-ball"]),
    pic(3, 9, "yellow", "yellow-ball", ["red-ball", "blue-ball", "yellow-ball"]),
    pic(3, 10, "green", "green-apple", ["green-apple", "red-apple", "yellow-ball"]),
    pic(3, 11, "big", "big-dog", ["small-dog", "big-dog", "small-ball"]),
    pic(3, 12, "small", "small-dog", ["big-dog", "big-ball", "small-dog"]),
    pic(3, 13, "waving", "waving", ["clapping", "waving", "cooking"]),
    pic(3, 14, "clapping", "clapping", ["clapping", "writing", "hugging"]),
    pic(3, 15, "cooking", "cooking", ["eating", "cooking", "washing"]),
    pic(3, 16, "brushing", "brushing", ["drinking", "brushing", "washing"]),
    pic(3, 17, "kicking", "kicking", ["running", "jumping", "kicking"]),
    pic(3, 18, "climbing", "climbing", ["climbing", "walking", "sitting"]),
    pic(3, 19, "writing", "writing", ["reading", "writing", "clapping"]),
    pic(3, 20, "hugging", "hugging", ["waving", "sleeping", "hugging"]),
    pic(3, 21, "hot", "hot-cup", ["cold-cup", "hot-cup", "red-cup"]),
    pic(3, 22, "cold", "cold-cup", ["hot-cup", "red-cup", "cold-cup"]),
    pic(3, 23, "open", "open-door", ["closed-door", "open-door", "closed-book"]),
    pic(3, 24, "closed", "closed-door", ["open-door", "open-book", "closed-door"]),
    pic(3, 25, "white", "white-cat", ["black-cat", "white-cat", "black-dog"]),
    pic(3, 26, "black", "black-dog", ["white-dog", "white-cat", "black-dog"]),

    pic(4, 1, "red car", "red-car", ["blue-car", "red-car", "red-bus"]),
    pic(4, 2, "blue car", "blue-car", ["blue-car", "red-car", "blue-cup"]),
    pic(4, 3, "red ball", "red-ball", ["red-cup", "red-ball", "blue-ball"]),
    pic(4, 4, "blue ball", "blue-ball", ["yellow-ball", "blue-hat", "blue-ball"]),
    pic(4, 5, "red cup", "red-cup", ["blue-cup", "red-hat", "red-cup"]),
    pic(4, 6, "green apple", "green-apple", ["green-apple", "red-apple", "green-ball"]),
    pic(4, 7, "red apple", "red-apple", ["red-ball", "green-apple", "red-apple"]),
    pic(4, 8, "red hat", "red-hat", ["blue-hat", "red-hat", "red-shoe"]),
    pic(4, 9, "blue shoe", "blue-shoe", ["red-shoe", "blue-hat", "blue-shoe"]),
    pic(4, 10, "big dog", "big-dog", ["small-dog", "big-ball", "big-dog"]),
    pic(4, 11, "small dog", "small-dog", ["big-dog", "small-dog", "small-ball"]),
    pic(4, 12, "big ball", "big-ball", ["big-cup", "small-ball", "big-ball"]),
    pic(4, 13, "hot cup", "hot-cup", ["cold-cup", "hot-cup", "red-cup"]),
    pic(4, 14, "cold cup", "cold-cup", ["hot-cup", "blue-cup", "cold-cup"]),
    pic(4, 15, "open door", "open-door", ["closed-door", "open-door", "open-book"]),
    pic(4, 16, "closed door", "closed-door", ["open-door", "closed-book", "closed-door"]),
    pic(4, 17, "open book", "open-book", ["closed-book", "open-door", "open-book"]),
    pic(4, 18, "closed book", "closed-book", ["open-book", "closed-door", "closed-book"]),
    pic(4, 19, "white cat", "white-cat", ["black-cat", "white-cat", "white-dog"]),
    pic(4, 20, "black dog", "black-dog", ["white-dog", "black-cat", "black-dog"]),
    pic(4, 21, "big cup", "big-cup", ["small-cup", "big-ball", "big-cup"]),
    pic(4, 22, "small cup", "small-cup", ["big-cup", "small-cup", "small-ball"]),

    named(1, "dog", "dog", ["car", "dog", "book"]),
    named(2, "cat", "cat", ["cat", "cup", "hat"]),
    named(3, "apple", "apple", ["shoe", "apple", "bus"]),
    named(4, "car", "car", ["bird", "cake", "car"]),
    named(5, "book", "book", ["book", "fish", "chair"]),
    named(6, "cup", "cup", ["tree", "cup", "banana"]),
    named(7, "shoe", "shoe", ["flower", "horse", "shoe"]),
    named(8, "bird", "bird", ["bird", "bread", "clock"]),
    named(9, "bus", "bus", ["spoon", "bus", "duck"]),
    named(10, "flower", "flower", ["bicycle", "flower", "orange"]),
    named(11, "chair", "chair", ["cookie", "frog", "chair"]),
    named(12, "horse", "horse", ["horse", "plate", "grapes"]),
    named(13, "waving", "waving", ["clapping", "waving", "cooking"]),
    named(14, "cooking", "cooking", ["eating", "cooking", "writing"]),
    named(15, "brushing", "brushing", ["washing", "drinking", "brushing"]),
    named(16, "kicking", "kicking", ["running", "kicking", "jumping"]),
    named(17, "climbing", "climbing", ["walking", "sitting", "climbing"]),
    named(18, "writing", "writing", ["reading", "writing", "clapping"]),
    named(19, "hugging", "hugging", ["waving", "hugging", "sleeping"]),
    named(20, "clapping", "clapping", ["clapping", "cooking", "jumping"]),
    named(21, "open-door", "open door", ["closed door", "open door", "open book"]),
    named(22, "hot-cup", "hot cup", ["cold cup", "hot cup", "full cup"]),
    named(23, "white-cat", "white cat", ["black cat", "white cat", "white dog"]),
    named(24, "black-dog", "black dog", ["white dog", "black dog", "black cat"])
  ];
})();
